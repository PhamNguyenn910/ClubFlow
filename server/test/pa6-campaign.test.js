// F1 and F3 on Express and PostgreSQL, from where the PA6 main flow starts: a prepared draft that
// has never been published (server/testing/pa6.js). The default dataset starts published, so the
// first publication, the rules of a campaign that is not public yet and the closing of a campaign
// created during the run are reached here and nowhere else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { login } from '../testing/login.js';
import { apply, executive, pa6Fixture, refusedFields } from '../testing/pa6.js';

const window = (startTime, endTime) => ({ id: null, startTime, endTime });
const PUBLIC_KEYS = ['applicationState', 'availabilityWindows', 'closedEarly', 'closesAt', 'closesOn', 'club', 'description',
  'id', 'instructions', 'interviewDate', 'name', 'opensAt', 'opensOn', 'positions', 'publishedAt', 'resultsPublishedAt',
  'scheduleConfirmedAt', 'serverTime'];

test('R1 a prepared draft stays private until its first publication; Save as Draft never changes what is public', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const prepared = await draft();

  // nothing public; an unfinished draft is stored and still nothing is public
  await fx.http.get('/api/campaign').expect(404);
  const unfinished = { ...prepared, name: '', closesOn: null,
    positions: prepared.positions.map((p, i) => (i ? p : { ...p, quota: null, requirements: '' })) };
  const saved = await call('put', 'campaign/draft', unfinished).expect(200);
  assert.deepEqual([saved.body.status, saved.body.name, saved.body.closesOn, saved.body.positions[0].quota], ['draft', '', null, null]);
  await fx.http.get('/api/campaign').expect(404);

  // the draft is in PostgreSQL: a server started again on the same database reads it back
  const again = fx.restart();
  const reread = await executive(again.http);
  assert.deepEqual(await reread.draft(), unfinished);

  // the first publication makes exactly the sent configuration public, for a visitor without a token
  const changed = { ...prepared, description: prepared.description + ' Edited before publication.' };
  const published = await call('post', 'campaign/publish', changed).expect(200);
  assert.deepEqual([published.body.status, published.body.applicationState, published.body.closesAt, published.body.hasUnpublishedChanges],
    ['published', 'open', '2026-11-21T00:00:00+07:00', false]);
  const { body: seen } = await fx.http.get('/api/campaign').expect(200);
  assert.deepEqual(Object.keys(seen).sort(), PUBLIC_KEYS);
  assert.deepEqual([seen.name, seen.description, seen.instructions, seen.opensOn, seen.closesOn, seen.interviewDate],
    [changed.name, changed.description, changed.instructions, changed.opensOn, changed.closesOn, changed.interviewDate]);
  assert.deepEqual(seen.positions, changed.positions); // department, title, quota, description, requirements: nothing more
  assert.deepEqual(seen.availabilityWindows, changed.availabilityWindows);
  assert.equal((await fx.pool.query('SELECT count(*)::int AS n FROM positions')).rows[0].n, 4);

  // a later draft is the Executive's only, until it is published
  const later = { ...changed, name: 'Changed in the working copy only', positions: changed.positions.map((p, i) => (i ? p : { ...p, quota: 9 })) };
  const kept = await call('put', 'campaign/draft', later).expect(200);
  assert.equal(kept.body.hasUnpublishedChanges, true);
  assert.deepEqual((await fx.http.get('/api/campaign').expect(200)).body, seen);
  assert.deepEqual((await again.http.get('/api/campaign').expect(200)).body, seen); // and after a restart
  await call('post', 'campaign/publish', later).expect(200);
  const { body: now } = await fx.http.get('/api/campaign').expect(200);
  assert.deepEqual([now.name, now.positions[0].quota], ['Changed in the working copy only', 9]);
});

test('R1 the first publication is refused with a message on each field that is missing, blank or impossible, and nothing becomes public', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const prepared = await draft();
  const before = (await call('get', 'campaign/draft').expect(200)).body;
  const position = (i, change) => prepared.positions.map((p, k) => (k === i ? { ...p, ...change } : p));
  const cases = [
    ['text that is only spaces', { name: '   ', description: ' \n\t ', instructions: '' }, ['name', 'description', 'instructions'],
      ['Enter the campaign name.', 'Describe the campaign.', 'Enter the application instructions.']],
    ['a name of two characters', { name: 'ab' }, ['name']],
    ['no dates', { opensOn: null, closesOn: null, interviewDate: null }, ['opensOn', 'closesOn', 'interviewDate']],
    ['a date that does not exist', { closesOn: '2026-02-30' }, ['closesOn']],
    ['closing before opening', { opensOn: '2026-11-21' }, ['closesOn'], ['The closing date must be on or after the opening date (2026-11-21).']],
    ['closing before the server\'s date', { opensOn: '2026-11-01', closesOn: '2026-11-11' }, ['closesOn'], ['The closing date cannot be before today (2026-11-12).']],
    ['interview on the closing date', { interviewDate: prepared.closesOn }, ['interviewDate'], ['The interview date must be later than the closing date (2026-11-20).']],
    ['interview before the closing date', { interviewDate: '2026-11-15' }, ['interviewDate']],
    ['no position', { positions: [] }, ['positions'], ['Add at least one position.']],
    ['quotas 0, 51, 2.5 and "3"', { positions: prepared.positions.map((p, i) => ({ ...p, quota: [0, 51, 2.5, '3'][i] })) },
      ['positions[0].quota', 'positions[1].quota', 'positions[2].quota', 'positions[3].quota']],
    ['a position without its texts', { positions: position(1, { department: ' ', title: '', description: '  ', requirements: '' }) },
      ['positions[1].department', 'positions[1].title', 'positions[1].description', 'positions[1].requirements']],
    ['two positions with the same department and title', { positions: [...prepared.positions, { ...prepared.positions[0], id: null, title: 'content writer' }] },
      ['positions[4].title']],
    ['a position id the server never gave', { positions: position(0, { id: 'pos-unknown' }) }, ['positions[0].id']],
    ['two windows', { availabilityWindows: prepared.availabilityWindows.slice(0, 2) }, ['availabilityWindows'], ['Add at least 3 availability windows.']],
    ['a window that ends before it starts, and one that overlaps another',
      { availabilityWindows: [window('09:00', '10:00'), window('09:30', '10:30'), window('12:00', '11:00')] },
      ['availabilityWindows[1].startTime', 'availabilityWindows[2].endTime']],
    ['a window without a time', { availabilityWindows: [window('09:00', '10:00'), window(null, '11:00'), window('11:00', '12:00')] },
      ['availabilityWindows[1].startTime']],
  ];
  for (const [name, change, fields, messages] of cases) {
    const refused = await call('post', 'campaign/publish', { ...prepared, ...change }).expect(400);
    assert.equal(refused.body.error.code, 'VALIDATION_FAILED', name);
    assert.deepEqual(refusedFields(refused), fields, name);
    assert.ok(refused.body.error.fields.every(f => typeof f.message === 'string' && f.message.length > 0), name);
    if (messages) assert.deepEqual(refused.body.error.fields.map(f => f.message), messages, name);
  }
  const { instructions, ...withoutKey } = prepared;
  assert.ok(instructions);
  assert.deepEqual(refusedFields(await call('post', 'campaign/publish', withoutKey).expect(400)), ['instructions']);
  const notJson = await fx.http.post('/api/campaign/publish').set('Authorization', (await executive(fx.http)).token)
    .set('Content-Type', 'application/json').send('{"name":').expect(400);
  assert.deepEqual(refusedFields(notJson), ['body']);

  // none of the refusals stored or published anything
  await fx.http.get('/api/campaign').expect(404);
  assert.deepEqual((await call('get', 'campaign/draft').expect(200)).body, before);
  assert.equal((await fx.pool.query('SELECT count(*)::int AS n FROM positions')).rows[0].n, 0);
  // and the same configuration without a mistake is accepted (the control of this test)
  await call('post', 'campaign/publish', prepared).expect(200);
});

test('R1 a campaign may open and close on the same day; only the interview date has to be later', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const sameDay = { ...(await draft()), opensOn: '2026-11-12', closesOn: '2026-11-12', interviewDate: '2026-11-13' };
  const { body } = await call('post', 'campaign/publish', sameDay).expect(200);
  assert.deepEqual([body.applicationState, body.closesAt], ['open', '2026-11-13T00:00:00+07:00']); // the whole closing day is open (PO-02)
  await apply(fx.http, await login(fx.http, 'studenta'), 'pos-content').expect(201);
});

test('R1 availability windows are published when one slot duration of 15, 20 or 30 minutes gives every window a slot of its own', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const prepared = await draft();
  const withWindows = (...spans) => ({ ...prepared, availabilityWindows: spans.map(s => window(s.slice(0, 5), s.slice(6))) });

  // no duration fits: every window is named, with the durations in the message
  const tooShort = await call('post', 'campaign/publish', withWindows('09:00-09:10', '10:00-10:10', '11:00-11:10')).expect(400);
  assert.deepEqual(refusedFields(tooShort), [0, 1, 2].map(i => `availabilityWindows[${i}].endTime`));
  assert.match(tooShort.body.error.fields[0].message, /^No slot duration of 15, 20 or 30 minutes gives every window an interview slot of its own\./);
  // 15-minute windows of which one lies off the 15-minute grid counted from 09:00: only that one is named
  const offGrid = await call('post', 'campaign/publish', withWindows('09:00-09:15', '09:20-09:35', '11:00-11:15')).expect(400);
  assert.deepEqual(refusedFields(offGrid), ['availabilityWindows[1].endTime']);
  await fx.http.get('/api/campaign').expect(404);

  // 20-minute windows off the 15-minute grid are published: 20 minutes serves all three (HARNESS.md, incident 1)
  const twenty = await call('post', 'campaign/publish', withWindows('09:00-09:20', '10:20-10:40', '11:00-11:20')).expect(200);
  assert.deepEqual(twenty.body.availabilityWindows.map(w => `${w.startTime}-${w.endTime}`), ['09:00-09:20', '10:20-10:40', '11:00-11:20']);
  const slots = async () => (await call('get', 'schedule').expect(200)).body.slots.map(s => s.startTime);
  assert.deepEqual(await slots(), ['09:00', '10:20', '11:00']); // the prepared duration is 20 minutes
});

test('S4 only the Executive prepares, publishes and closes the campaign; everybody else reads the published version only', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const prepared = await draft();
  const others = { applicant: await login(fx.http, 'studenta'), interviewer: await login(fx.http, 'int-content') };
  const writes = [['get', 'campaign/draft'], ['put', 'campaign/draft'], ['post', 'campaign/publish'], ['post', 'campaign/close-applications'],
    ['get', 'interview-setup'], ['put', 'interview-setup']];
  for (const stage of ['unpublished', 'published']) {
    if (stage === 'published') await call('post', 'campaign/publish', prepared).expect(200);
    for (const [method, path] of writes) {
      const anonymous = await fx.http[method]('/api/' + path).send(prepared);
      assert.deepEqual([anonymous.status, anonymous.body.error.code], [401, 'UNAUTHENTICATED'], `${stage} anonymous ${method} ${path}`);
      for (const [role, token] of Object.entries(others)) {
        const refused = await fx.http[method]('/api/' + path).set('Authorization', token).send(prepared);
        assert.deepEqual([refused.status, refused.body.error.code], [403, 'FORBIDDEN'], `${stage} ${role} ${method} ${path}`);
      }
    }
    // the control: the Executive is let through, and nothing above changed the campaign
    const copy = (await call('get', 'campaign/draft').expect(200)).body;
    assert.deepEqual([copy.status, copy.name], [stage === 'published' ? 'published' : 'draft', prepared.name], stage);
    for (const token of [null, ...Object.values(others)]) {
      const request = fx.http.get('/api/campaign');
      const answer = await (token ? request.set('Authorization', token) : request);
      assert.equal(answer.status, stage === 'published' ? 200 : 404, stage);
      const text = JSON.stringify(answer.body);
      for (const internal of ['locks', 'savedAt', 'hasUnpublishedChanges', 'applicationCount', 'int-content@clubflow.test', 'slotMinutes'])
        assert.ok(!text.includes(internal), `${stage}: the public campaign names ${internal}`);
    }
  }
});

test('R1 R2 Close Applications works once, for the Executive, while applications are open; applicants are refused from then on and nothing reopens them', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const prepared = await draft();
  const student = await login(fx.http, 'studenta');
  const refusal = async (request, status, code) => {
    const answer = await request;
    assert.deepEqual([answer.status, answer.body.error?.code], [status, code]);
  };

  // nothing to close before a campaign is published, nor before it opens
  await refusal(call('post', 'campaign/close-applications'), 409, 'CAMPAIGN_NOT_OPEN');
  const upcoming = await call('post', 'campaign/publish', { ...prepared, opensOn: '2026-11-15' }).expect(200);
  assert.equal(upcoming.body.applicationState, 'upcoming');
  await refusal(call('post', 'campaign/close-applications'), 409, 'CAMPAIGN_NOT_OPEN');
  await refusal(apply(fx.http, student, 'pos-content'), 409, 'CAMPAIGN_NOT_OPEN');

  // open: one application arrives, then the Executive closes early
  assert.equal((await call('post', 'campaign/publish', prepared).expect(200)).body.applicationState, 'open');
  assert.equal((await apply(fx.http, student, 'pos-content').expect(201)).body.id, 'A01');
  const closed = await call('post', 'campaign/close-applications').expect(200);
  assert.deepEqual([closed.body.applicationState, closed.body.closedEarly, closed.body.closesAt, closed.body.closesOn],
    ['closed', true, closed.body.serverTime, '2026-11-12']);
  const { body: seen } = await fx.http.get('/api/campaign').expect(200);
  assert.deepEqual([seen.applicationState, seen.closedEarly, seen.closesAt], ['closed', true, closed.body.closesAt]);

  // the applicant is refused by the API, and nothing of the refused application is kept
  await refusal(apply(fx.http, student, 'pos-comms'), 409, 'CAMPAIGN_CLOSED');
  assert.deepEqual((await fx.http.get('/api/my/applications').set('Authorization', student).expect(200)).body.items.map(a => a.id), ['A01']);
  assert.equal((await fx.pool.query('SELECT next_application FROM campaigns')).rows[0].next_application, 2);

  // closed stays closed: a second close, a later deadline and a new publication do not reopen
  await refusal(call('post', 'campaign/close-applications'), 409, 'APPLICATIONS_ALREADY_CLOSED');
  const current = await draft();
  const moved = await call('put', 'campaign/draft', { ...current, closesOn: '2026-11-19' });
  assert.deepEqual([moved.status, moved.body.error.code, refusedFields(moved)], [409, 'CAMPAIGN_FIELD_LOCKED', ['closesOn']]);
  const republished = await call('post', 'campaign/publish', { ...current, description: current.description + ' Edited after closing.' }).expect(200);
  assert.deepEqual([republished.body.applicationState, republished.body.closesAt], ['closed', closed.body.closesAt]);
  const again = fx.restart();
  assert.equal((await again.http.get('/api/campaign').expect(200)).body.applicationState, 'closed');
  await refusal(apply(again.http, student, 'pos-comms'), 409, 'CAMPAIGN_CLOSED');
});

test('R1 PO-03 from the first application on, the opening date, the interview date and the windows are locked and the position stays; the rest can still be edited', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  await call('post', 'campaign/publish', await draft()).expect(200);
  const before = (await call('get', 'campaign/draft').expect(200)).body.locks;
  assert.deepEqual(before, { opensOn: false, closesOn: false, interviewDate: false, availabilityWindows: false, all: false });
  await apply(fx.http, await login(fx.http, 'studenta'), 'pos-comms').expect(201);
  const { body: copy } = await call('get', 'campaign/draft').expect(200);
  assert.deepEqual(copy.locks, { opensOn: true, closesOn: false, interviewDate: true, availabilityWindows: true, all: false });
  assert.deepEqual(copy.positions.map(p => p.applicationCount), [0, 1, 0, 0]);
  const current = await draft();

  for (const [change, field] of [[{ opensOn: '2026-11-03' }, 'opensOn'], [{ interviewDate: '2026-11-25' }, 'interviewDate'],
    [{ availabilityWindows: current.availabilityWindows.slice(0, 4) }, 'availabilityWindows']]) {
    for (const [method, path] of [['put', 'campaign/draft'], ['post', 'campaign/publish']]) {
      const locked = await call(method, path, { ...current, ...change });
      assert.deepEqual([locked.status, locked.body.error.code, refusedFields(locked)], [409, 'CAMPAIGN_FIELD_LOCKED', [field]], `${method} ${field}`);
    }
  }
  const removed = await call('post', 'campaign/publish', { ...current, positions: current.positions.filter(p => p.id !== 'pos-comms') });
  assert.deepEqual([removed.status, removed.body.error.code, removed.body.error.details[0].ids], [409, 'POSITION_HAS_APPLICATIONS', ['pos-comms']]);

  // what PO-03 leaves open: a later deadline, another quota, a new position, a position without applications removed
  const edited = { ...current, closesOn: '2026-11-22',
    positions: [...current.positions.filter(p => p.id !== 'pos-events').map(p => (p.id === 'pos-comms' ? { ...p, quota: 4 } : p)),
      { id: null, department: 'Design & Media', title: 'Photographer', quota: 1, description: 'Photograph club events.', requirements: 'A camera and two sample photos.' }] };
  const { body: after } = await call('post', 'campaign/publish', edited).expect(200);
  assert.deepEqual([after.closesAt, after.positions.map(p => [p.id, p.quota])],
    ['2026-11-23T00:00:00+07:00', [['pos-content', 3], ['pos-comms', 4], ['pos-design', 2], ['pos-5', 1]]]);
  const mine = (await fx.http.get('/api/my/applications').set('Authorization', await login(fx.http, 'studenta')).expect(200)).body.items;
  assert.deepEqual(mine.map(a => [a.id, a.positionTitle, a.availabilityWindowIds]), [['A01', 'Communications Officer', ['win-1', 'win-2', 'win-3']]]);
});
