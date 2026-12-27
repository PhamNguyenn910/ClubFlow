// F8 (C8, R5, R6) on the PA6 demonstration dataset: the parameters of a generation, First-Fit,
// the status of every row with its reason or its overlaps, a check that stores nothing, Save
// Changes, and the export. Every state is reached through the API; see testing/pa6-flow.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dump, refusedFields } from '../testing/pa6.js';
import { GENERATION, issues, lines, published, shortlisted } from '../testing/pa6-flow.js';

const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const row = (rows, id) => rows.find((r) => r.applicationId === id);
/** The body of an answer as bytes, whatever its type. */
const asBytes = (res, done) => {
  const parts = [];
  res.on('data', (chunk) => parts.push(chunk));
  res.on('end', () => done(null, Buffer.concat(parts)));
};
/** RFC 4180: fields in quotes, a quote inside a field written twice. A leading byte-order mark is dropped. */
function parseCsv(text) {
  const rows = [];
  let fields = [];
  let field = '';
  let quoted = false;
  const body = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < body.length; i += 1) {
    const c = body[i];
    if (quoted) {
      if (c === '"' && body[i + 1] === '"') { field += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { fields.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && body[i + 1] === '\n') i += 1;
      fields.push(field); rows.push(fields); fields = []; field = '';
    } else field += c;
  }
  if (field !== '' || fields.length) { fields.push(field); rows.push(fields); }
  return rows;
}

test('F8 a generation with a wrong date, an end before the start, a duration outside 15, 20 and 30 or a window without a slot is refused field by field and stores nothing', async (t) => {
  const { call, pool } = await shortlisted(t);
  const before = await dump(pool);
  const refused = async (change) => refusedFields(await call('post', 'schedule/generate', { ...GENERATION, ...change }).expect(400));
  assert.deepEqual(await refused({ date: '2026-11-25' }), ['date'], 'another date than the interview date');
  assert.deepEqual(await refused({ date: '24/11/2026' }), ['date'], 'a date in another format');
  assert.deepEqual(await refused({ windowStart: '10:00', windowEnd: '09:00' }), ['windowEnd'], 'an end before the start');
  assert.deepEqual(await refused({ windowStart: '09:00', windowEnd: '09:00' }), ['windowEnd'], 'an empty window');
  assert.deepEqual(await refused({ windowStart: '9h', windowEnd: '25:00' }), ['windowStart', 'windowEnd'], 'times that are no times');
  for (const slotMinutes of [10, 25, 45, '20', null]) assert.deepEqual(await refused({ slotMinutes }), ['slotMinutes'], `slotMinutes ${JSON.stringify(slotMinutes)}`);
  // 09:05–09:35 holds no whole slot of 20 minutes: the slots are counted from 09:00
  const none = await call('post', 'schedule/generate', { ...GENERATION, windowStart: '09:05', windowEnd: '09:35' }).expect(400);
  assert.deepEqual(none.body.error.fields, [{ field: 'windowEnd', message: 'No interview slot of 20 minutes lies between 09:05 and 09:35.' }]);
  assert.deepEqual(refusedFields(await call('post', 'schedule/generate', {}).expect(400)), ['date', 'windowStart', 'windowEnd', 'slotMinutes'], 'an empty body');
  assert.deepEqual(await dump(pool), before, 'the database after the refusals');
  assert.equal((await call('get', 'schedule').expect(200)).body.state, 'none');
});

test('F8 slots of 15, 20 and 30 minutes are counted from 09:00; a slot that would cross the end of the window is not used, and the duration becomes the campaign duration', async (t) => {
  // one interviewer for the three applications of three students, so each needs a slot of its own
  const fx = await published(t, { positions: { 'u-int-content': ['pos-content'] } });
  for (const account of ['studenta', 'studentb', 'studentempty']) await fx.screen((await fx.applyAs(account, 'pos-content')).id, 'shortlisted');
  const expected = {
    15: ['A01 proposed 09:00', 'A02 proposed 09:15', 'A03 proposed 09:30'], // 09:45–10:00 would end after 09:50
    20: ['A01 proposed 09:00', 'A02 proposed 09:20', 'A03 unassigned null'], // 09:40–10:00 would end after 09:50
    30: ['A01 proposed 09:00', 'A02 unassigned null', 'A03 unassigned null'], // 09:30–10:00 would end after 09:50
  };
  for (const slotMinutes of [15, 20, 30]) {
    const { body } = await fx.call('post', 'schedule/generate', { ...GENERATION, windowEnd: '09:50', slotMinutes }).expect(200);
    assert.deepEqual(body.rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime}`), expected[slotMinutes], `${slotMinutes} minutes`);
    for (const r of body.rows.filter((x) => x.startTime)) assert.equal(minutes(r.endTime) - minutes(r.startTime), slotMinutes, `${r.applicationId} lasts ${slotMinutes} minutes`);
    for (const r of body.rows.filter((x) => !x.startTime)) assert.equal(r.reasonCode, 'NO_FREE_SLOT', `${r.applicationId} has its reason`);
    assert.deepEqual([body.state, body.parameters], ['draft', { date: '2026-11-24', windowStart: '09:00', windowEnd: '09:50', slotMinutes }]);
    assert.equal((await fx.call('get', 'interview-setup').expect(200)).body.slotMinutes, slotMinutes, 'the interview setup shows the same duration');
    // every slot of the day, in Vietnam time of day: 09:00 first, 12:00 and 16:00 the ends of the two spans
    const slots = body.slots.map((s) => `${s.startTime}-${s.endTime}`);
    assert.equal(slots[0], `09:00-${String(9).padStart(2, '0')}:${String(slotMinutes).padStart(2, '0')}`);
    assert.equal(slots.length, (180 + 120) / slotMinutes, 'slots between 09:00–12:00 and 14:00–16:00');
    assert.ok(!slots.some((s) => s.startsWith('12:') || s.startsWith('13:')), 'no slot in the gap between the windows');
  }
  assert.match((await fx.call('get', 'schedule').expect(200)).body.generatedAt, /^2026-11-12T09:00:00\+07:00$/, 'an instant in Vietnam time');
});

test('F8 First-Fit takes the applications in order of submission and never puts one student, one interviewer or one room into two interviews at the same time; the same request gives the same draft', async (t) => {
  // both interviewers may take both positions, so the order of the interviewer ids decides
  const fx = await published(t, { positions: { 'u-int-comms': ['pos-comms', 'pos-content'], 'u-int-content': ['pos-comms', 'pos-content'] } });
  const made = [];
  for (const [account, positionId] of [['studenta', 'pos-content'], ['studenta', 'pos-comms'], ['studentb', 'pos-comms'], ['studentb', 'pos-content'], ['studentempty', 'pos-content']]) {
    made.push((await fx.applyAs(account, positionId)).id);
  }
  for (const id of made) await fx.screen(id, 'shortlisted');
  const first = (await fx.call('post', 'schedule/generate', GENERATION).expect(200)).body;
  assert.deepEqual(lines(first.rows), [
    'A01 proposed 09:00 u-int-comms room-a101', // the first interviewer by id, the first room by id
    'A02 proposed 09:20 u-int-comms room-a101', // the same student: not at 09:00
    'A03 proposed 09:00 u-int-content room-b203', // u-int-comms and A101 are taken at 09:00
    'A04 proposed 09:20 u-int-content room-b203', // Student B is taken at 09:00
    'A05 proposed 09:40 u-int-comms room-a101', // both rooms are taken at 09:00 and at 09:20
  ]);
  assert.deepEqual(first.rows.map((r) => r.applicationId), made, 'one row per shortlisted application, in order of submission');
  const applications = (await fx.call('get', 'applications').expect(200)).body.items;
  const studentOf = (id) => applications.find((a) => a.id === id).studentId;
  for (const a of first.rows) {
    for (const b of first.rows) {
      if (a.applicationId >= b.applicationId || a.startTime !== b.startTime) continue;
      assert.notEqual(studentOf(a.applicationId), studentOf(b.applicationId), `${a.applicationId} and ${b.applicationId}: one student`);
      assert.notEqual(a.interviewerId, b.interviewerId, `${a.applicationId} and ${b.applicationId}: one interviewer`);
      assert.notEqual(a.roomId, b.roomId, `${a.applicationId} and ${b.applicationId}: one room`);
    }
  }
  assert.ok(first.rows.every((r) => r.status === 'proposed' && r.conflicts.length === 0), 'a generated draft holds no conflict');
  const second = (await fx.call('post', 'schedule/generate', GENERATION).expect(200)).body;
  assert.deepEqual(second.rows, first.rows, 'generated again');
});

test('F8 only shortlisted applications are scheduled; a submitted or a rejected one is no row, and without any shortlisted application nothing is generated', async (t) => {
  const fx = await published(t);
  const a01 = await fx.applyAs('studenta', 'pos-content');
  const a02 = await fx.applyAs('studenta', 'pos-comms');
  const a03 = await fx.applyAs('studentb', 'pos-content');
  const nothing = await fx.call('post', 'schedule/generate', GENERATION).expect(409);
  assert.equal(nothing.body.error.code, 'NO_SHORTLISTED_APPLICATIONS');
  await fx.screen(a02.id, 'rejected');
  await fx.screen(a03.id, 'shortlisted');
  const { body } = await fx.call('post', 'schedule/generate', GENERATION).expect(200);
  assert.deepEqual(lines(body.rows), ['A03 proposed 09:00 u-int-content room-a101']);
  assert.deepEqual(issues(body.blockers), [['APPLICATIONS_OPEN', []], ['UNREVIEWED_APPLICATIONS', [a01.id]]]);
});

test('F8 an unassigned row says why: nobody interviews for the position, no common time, every suitable slot taken, or shortlisted after the generation', async (t) => {
  const fx = await published(t, { roomIds: ['room-a101'] }); // one room; nobody interviews for Visual Designer
  const design = await fx.applyAs('studenta', 'pos-design');
  const late = await fx.applyAs('studenta', 'pos-content', ['win-3', 'win-4', 'win-5']); // free from 11:00; the interviewer until 11:00
  const first = await fx.applyAs('studentb', 'pos-content');
  const second = await fx.applyAs('studentb', 'pos-comms');
  const after = await fx.applyAs('studentempty', 'pos-comms');
  for (const a of [design, late, first, second]) await fx.screen(a.id, 'shortlisted');
  // one slot: 09:00–09:20. Student B's first interview takes it, with the only room.
  const { body } = await fx.call('post', 'schedule/generate', { ...GENERATION, windowEnd: '09:20' }).expect(200);
  const reasons = Object.fromEntries(body.rows.map((r) => [r.applicationId, [r.status, r.reasonCode, r.reason]]));
  assert.deepEqual(reasons[design.id], ['unassigned', 'NO_INTERVIEWER', 'No interviewer is assigned to Visual Designer. Assign one in the interview setup.']);
  assert.deepEqual(reasons[late.id].slice(0, 2), ['unassigned', 'NO_COMMON_TIME']);
  assert.match(reasons[late.id][2], /^No slot between 09:00 and 09:20 suits both the applicant and an interviewer for Content Writer\./);
  assert.deepEqual(reasons[first.id], ['proposed', null, null]);
  assert.deepEqual(reasons[second.id].slice(0, 2), ['unassigned', 'NO_FREE_SLOT']);
  assert.match(reasons[second.id][2], /^Every slot between 09:00 and 09:20 that suits the applicant and an interviewer is already taken by another interview\.$/);
  assert.deepEqual(issues(body.blockers).find(([code]) => code === 'UNASSIGNED_INTERVIEWS'), ['UNASSIGNED_INTERVIEWS', [design.id, late.id, second.id]]);
  // the three statuses add up to the rows, one status each
  const counts = {};
  for (const r of body.rows) counts[r.status] = (counts[r.status] || 0) + 1;
  assert.deepEqual(counts, { unassigned: 3, proposed: 1 });
  // shortlisted after the generation: a row at once, not rejected, with its own reason
  await fx.screen(after.id, 'shortlisted');
  const later = row(await fx.rows(), after.id);
  assert.deepEqual([later.status, later.reasonCode], ['unassigned', 'NO_FREE_SLOT'], 'the one slot is taken');
  await fx.call('put', 'schedule/draft', { rows: [{ applicationId: first.id, startTime: null, interviewerId: null, roomId: null }] }).expect(200);
  const freed = await fx.rows();
  assert.deepEqual([row(freed, first.id).reasonCode, row(freed, after.id).reasonCode], ['NOT_GENERATED', 'NOT_GENERATED'], 'a slot is free again: generate, or assign by hand');
  assert.equal((await fx.call('get', 'applications/' + first.id).expect(200)).body.screening.status, 'shortlisted', 'taking the interview away rejects nobody');
});

test('F8 with a second room selected the application that had no free slot gets the other room at the same time', async (t) => {
  const fx = await published(t); // A101 and B203
  for (const positionId of ['pos-content', 'pos-comms']) await fx.screen((await fx.applyAs('studentb', positionId)).id, 'shortlisted');
  await fx.screen((await fx.applyAs('studenta', 'pos-comms')).id, 'shortlisted');
  const { body } = await fx.call('post', 'schedule/generate', GENERATION).expect(200);
  assert.deepEqual(lines(body.rows), ['A01 proposed 09:00 u-int-content room-a101', 'A02 proposed 09:20 u-int-comms room-a101', 'A03 proposed 09:00 u-int-comms room-b203']);
});

test('F8 a check answers the draft as it would be and stores nothing; Save Changes stores it, and a new server process reads the same rows', async (t) => {
  const fx = await shortlisted(t);
  const generated = (await fx.call('post', 'schedule/generate', GENERATION).expect(200)).body;
  assert.deepEqual(lines(generated.rows), ['A01 proposed 09:00 u-int-content room-a101', 'A02 proposed 09:20 u-int-comms room-a101', 'A03 proposed 09:20 u-int-content room-b203']);
  const before = await dump(fx.pool);
  // A02 onto 09:00, another interviewer than A01's and another room: only the student is in two places
  const change = { rows: [{ applicationId: 'A02', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }] };
  const checked = (await fx.call('post', 'schedule/draft/check', change).expect(200)).body;
  assert.deepEqual(checked.rows.map((r) => [r.applicationId, r.status, r.conflicts.map((c) => `${c.type}:${c.withApplicationId}`)]),
    [['A01', 'conflict', ['applicant:A02']], ['A02', 'conflict', ['applicant:A01']], ['A03', 'proposed', []]]);
  assert.equal(row(checked.rows, 'A02').conflicts[0].message, 'Nguyễn Trần Bảo Anh is also scheduled for A01 at 09:00–09:20.');
  assert.equal(row(checked.rows, 'A01').conflicts[0].message, 'Nguyễn Trần Bảo Anh is also scheduled for A02 at 09:00–09:20.');
  assert.deepEqual(issues(checked.blockers), [['APPLICATIONS_OPEN', []], ['SCHEDULE_CONFLICTS', ['A01', 'A02']]]);
  assert.deepEqual(await dump(fx.pool), before, 'the database after the check');
  assert.deepEqual((await fx.call('get', 'schedule').expect(200)).body.rows, generated.rows, 'the stored draft after the check');

  const saved = (await fx.call('put', 'schedule/draft', change).expect(200)).body;
  assert.deepEqual(saved.rows, checked.rows, 'the saved draft is the checked one');
  const again = fx.restart();
  const token = (await again.http.post('/api/auth/login').send({ email: 'exec@clubflow.test', password: 'exec-demo' }).expect(200)).body.token;
  const reread = (await again.http.get('/api/schedule').set('Authorization', 'Bearer ' + token).expect(200)).body;
  assert.deepEqual(reread.rows, saved.rows, 'read by a new server process');
});

test('F8 interviews that touch do not clash; the same time with the same interviewer or the same room does, and both rows name the other and what they share', async (t) => {
  const fx = await shortlisted(t, { positions: { 'u-int-comms': ['pos-comms', 'pos-content'], 'u-int-content': ['pos-content'] } });
  await fx.call('post', 'schedule/generate', GENERATION).expect(200);
  const put = async (rows) => (await fx.call('put', 'schedule/draft', { rows }).expect(200)).body.rows.map((r) => [r.applicationId, r.status, r.conflicts.map((c) => `${c.type}:${c.withApplicationId}`).sort()]);
  // A01 09:00–09:20 and A02 09:20–09:40 of one student, one interviewer, one room: they only touch
  assert.deepEqual(await put([
    { applicationId: 'A01', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-a101' },
    { applicationId: 'A02', startTime: '09:20', interviewerId: 'u-int-comms', roomId: 'room-a101' },
    { applicationId: 'A03', startTime: '09:40', interviewerId: 'u-int-comms', roomId: 'room-a101' },
  ]), [['A01', 'proposed', []], ['A02', 'proposed', []], ['A03', 'proposed', []]]);
  // A03 (another student) onto A01's time with the same interviewer, another room
  assert.deepEqual(await put([{ applicationId: 'A03', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }]),
    [['A01', 'conflict', ['interviewer:A03']], ['A02', 'proposed', []], ['A03', 'conflict', ['interviewer:A01']]]);
  // ... with another interviewer, the same room
  assert.deepEqual(await put([{ applicationId: 'A03', startTime: '09:00', interviewerId: 'u-int-content', roomId: 'room-a101' }]),
    [['A01', 'conflict', ['room:A03']], ['A02', 'proposed', []], ['A03', 'conflict', ['room:A01']]]);
  const rows = await fx.rows();
  assert.equal(row(rows, 'A03').conflicts[0].message, 'Room A101 is also booked for A01 at 09:00–09:20.');
  // a start between two slots would be a partial overlap: it is not a slot, so it cannot be stored
  const offGrid = await fx.call('put', 'schedule/draft', { rows: [{ applicationId: 'A03', startTime: '09:10', interviewerId: 'u-int-content', roomId: 'room-b203' }] }).expect(400);
  assert.deepEqual(offGrid.body.error.fields, [{ field: 'rows[0].startTime', message: '09:10 is not the start of an interview slot of 20 minutes.' }]);
  assert.deepEqual(await fx.rows(), rows, 'the draft after the refusal');
});

test('F8 an assignment by hand outside the rules is refused with a message per field and changes nothing', async (t) => {
  const fx = await shortlisted(t);
  await fx.screen((await fx.applyAs('studentempty', 'pos-comms', ['win-3', 'win-4', 'win-5'])).id, 'rejected'); // A04
  const submitted = await fx.applyAs('studentempty', 'pos-content'); // A05
  await fx.call('post', 'schedule/generate', GENERATION).expect(200);
  const before = await dump(fx.pool);
  const fields = async (rows) => (await fx.call('put', 'schedule/draft', { rows }).expect(400)).body.error.fields.map((f) => f.field);
  const ok = { applicationId: 'A01', startTime: '09:00', interviewerId: 'u-int-content', roomId: 'room-a101' };
  assert.deepEqual(await fields([{ ...ok, interviewerId: 'u-int-comms' }]), ['rows[0].interviewerId'], 'an interviewer who is not assigned to the position');
  assert.deepEqual(await fields([{ ...ok, interviewerId: 'u-exec' }]), ['rows[0].interviewerId'], 'an account that is no interviewer');
  assert.deepEqual(await fields([{ ...ok, startTime: '11:00' }]), ['rows[0].interviewerId'], 'the interviewer is free until 11:00 only');
  assert.deepEqual(await fields([{ ...ok, startTime: '14:00' }]), ['rows[0].startTime', 'rows[0].interviewerId'], 'outside the windows the applicant chose');
  assert.deepEqual(await fields([{ ...ok, startTime: '12:00' }]), ['rows[0].startTime'], 'no slot of the day');
  assert.deepEqual(await fields([{ ...ok, roomId: 'room-a103' }]), ['rows[0].roomId'], 'a room that is not selected');
  assert.deepEqual(await fields([{ ...ok, roomId: 'room-none' }]), ['rows[0].roomId'], 'a room that does not exist');
  assert.deepEqual(await fields([{ ...ok, roomId: null }]), ['rows[0].roomId'], 'two values and a null');
  assert.deepEqual(await fields([{ applicationId: 'A01', startTime: '09:00' }]), ['rows[0].interviewerId', 'rows[0].roomId'], 'keys left out');
  assert.deepEqual(await fields([{ ...ok, applicationId: 'A04' }]), ['rows[0].applicationId'], 'a rejected application');
  assert.deepEqual(await fields([{ ...ok, applicationId: submitted.id }]), ['rows[0].applicationId'], 'an application that is not reviewed');
  assert.deepEqual(await fields([{ ...ok, applicationId: 'A99' }]), ['rows[0].applicationId'], 'an application that does not exist');
  assert.deepEqual(await fields([ok, ok]), ['rows[1].applicationId'], 'one application twice');
  assert.deepEqual(await fields([]), ['rows'], 'no row');
  assert.deepEqual(await dump(fx.pool), before, 'the database after the refusals');
});

test('F8 the export is the saved draft as CSV, for the Executive only: Vietnamese names, a title with a comma and quotes, date and times, no internal note and nothing of an unsaved check', async (t) => {
  const title = 'Writer, "Senior" level';
  const fx = await shortlisted(t, { configure: (c) => { c.positions.find((p) => p.id === 'pos-content').title = title; } });
  await fx.call('patch', 'applications/A01', { internalNote: 'private: strong portfolio, ask about deadlines' }).expect(200);
  await fx.call('post', 'schedule/generate', GENERATION).expect(200);
  await fx.call('post', 'schedule/draft/check', { rows: [{ applicationId: 'A02', startTime: '10:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }] }).expect(200);
  await fx.call('put', 'schedule/draft', { rows: [{ applicationId: 'A03', startTime: null, interviewerId: null, roomId: null }] }).expect(200);
  const answer = await fx.call('get', 'exports/schedule').buffer(true).parse(asBytes).expect(200);
  assert.match(answer.headers['content-type'], /^text\/csv; charset=utf-8/);
  assert.equal(answer.headers['content-disposition'], 'attachment; filename="clubflow-schedule.csv"');
  const text = answer.body.toString('utf8');
  assert.deepEqual(parseCsv(text), [
    ['Application ID', 'Applicant', 'Student ID', 'Position', 'Date', 'Start', 'End', 'Interviewer', 'Room', 'Status'],
    ['A01', 'Nguyễn Trần Bảo Anh', 'S241001', title, '2026-11-24', '09:00', '09:20', 'Phạm Quang Huy', 'A101', 'proposed'],
    ['A02', 'Nguyễn Trần Bảo Anh', 'S241001', 'Communications Officer', '2026-11-24', '09:20', '09:40', 'Trương Mỹ Duyên', 'A101', 'proposed'],
    ['A03', 'Huỳnh Lê Minh Quân', 'S241507', title, '2026-11-24', '', '', '', '', 'unassigned'],
  ]);
  assert.ok(text.includes('"Writer, ""Senior"" level"'), 'the comma stays inside one quoted field and the quotes are doubled');
  assert.ok(!text.includes('private') && !text.includes('portfolio') && !text.includes('@') && !text.includes('090'), 'no internal note, e-mail or phone');
  assert.equal((await fx.send(null, 'get', 'exports/schedule')).status, 401, 'without a token');
  for (const account of ['studenta', 'int-content']) {
    const refused = await fx.send(account, 'get', 'exports/schedule');
    assert.deepEqual([refused.status, refused.body.error.code, refused.text.includes('Nguyễn')], [403, 'FORBIDDEN', false], account);
  }
});
