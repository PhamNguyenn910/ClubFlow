// The PA6 main flow on Express and PostgreSQL, request by request, from the PA6 demonstration
// dataset: nothing of the two applications exists before the flow creates it. The screens are
// walked by client/tests/pa6/main-flow.mjs; this test keeps the same story in the server gate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { login } from '../testing/login.js';
import { apply, executive, pa6Fixture, setupBodyOf } from '../testing/pa6.js';

const code = async (request, status) => {
  const answer = await request;
  assert.equal(answer.status, status, JSON.stringify(answer.body).slice(0, 300));
  return answer.body.error.code;
};
const placed = rows => rows.map(r => [r.applicationId, r.status, r.startTime, r.interviewerId, r.roomId]);

test('PA6 main flow from the demonstration dataset: publish, two applications of one student, review, closing, a same-applicant conflict found and resolved, confirmation, assessments, results and notifications', async t => {
  const fx = await pa6Fixture(t);
  const { call, draft } = await executive(fx.http);
  const student = await login(fx.http, 'studenta');
  const other = await login(fx.http, 'studentb');
  const interviewer = { content: await login(fx.http, 'int-content'), comms: await login(fx.http, 'int-comms'), design: await login(fx.http, 'int-design') };
  const as = (token, method, path, body) => fx.http[method]('/api/' + path).set('Authorization', token).send(body);

  // F3, F4: the Executive publishes the prepared campaign and assigns an interviewer to each of the two positions
  await call('post', 'campaign/publish', await draft()).expect(200);
  const setup = setupBodyOf((await call('get', 'interview-setup').expect(200)).body);
  const positionsOf = { 'u-int-content': ['pos-content'], 'u-int-comms': ['pos-comms'] };
  await call('put', 'interview-setup', { ...setup, interviewers: setup.interviewers.map(i => ({ ...i, positionIds: positionsOf[i.id] ?? [] })) }).expect(200);

  // F5, F6: one student, two positions, two applications created now; the same position again names the first
  assert.equal((await apply(fx.http, student, 'pos-content').expect(201)).body.id, 'A01');
  assert.equal((await apply(fx.http, student, 'pos-comms').expect(201)).body.id, 'A02');
  const twice = await apply(fx.http, student, 'pos-content').expect(409);
  assert.deepEqual([twice.body.error.code, twice.body.error.details[0].ids], ['DUPLICATE_APPLICATION', ['A01']]);
  const mine = async token => (await as(token, 'get', 'my/applications').expect(200)).body.items;
  assert.deepEqual((await mine(student)).map(a => [a.id, a.positionId, a.screening.status]), [['A01', 'pos-content', 'submitted'], ['A02', 'pos-comms', 'submitted']]);
  assert.deepEqual(await mine(other), []);

  // F7: a decision on A01 is not a decision on A02
  await call('patch', 'applications/A01', { screeningStatus: 'shortlisted' }).expect(200);
  assert.deepEqual((await mine(student)).map(a => a.screening.status), ['shortlisted', 'submitted']);
  await call('patch', 'applications/A02', { screeningStatus: 'shortlisted' }).expect(200);

  // F8: First-Fit keeps the two interviews of one student apart
  const generation = { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 };
  const { body: generated } = await call('post', 'schedule/generate', generation).expect(200);
  assert.deepEqual(placed(generated.rows), [['A01', 'proposed', '09:00', 'u-int-content', 'room-a101'], ['A02', 'proposed', '09:20', 'u-int-comms', 'room-a101']]);
  // F9: refused while applications are open; then the Executive closes them
  const open = await call('post', 'schedule/confirm').expect(409);
  assert.deepEqual([open.body.error.code, open.body.error.details.map(d => d.code)], ['CONFIRMATION_BLOCKED', ['APPLICATIONS_OPEN']]);
  await call('post', 'campaign/close-applications').expect(200);
  assert.equal(await code(apply(fx.http, other, 'pos-design'), 409), 'CAMPAIGN_CLOSED');

  // F8: both interviews at 09:00 with different interviewers in different rooms: the applicant is the one conflict
  const clash = [{ applicationId: 'A02', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }];
  const { body: checked } = await call('post', 'schedule/draft/check', { rows: clash }).expect(200);
  assert.deepEqual(checked.rows.map(r => [r.applicationId, r.status, r.conflicts.map(c => [c.type, c.withApplicationId])]),
    [['A01', 'conflict', [['applicant', 'A02']]], ['A02', 'conflict', [['applicant', 'A01']]]]);
  assert.deepEqual(placed((await call('get', 'schedule').expect(200)).body.rows), placed(generated.rows)); // a check stores nothing
  const { body: saved } = await call('put', 'schedule/draft', { rows: clash }).expect(200);
  assert.deepEqual(saved.blockers.map(b => [b.code, b.ids]), [['SCHEDULE_CONFLICTS', ['A01', 'A02']]]);
  // F9: refused while they are in conflict, naming both; nothing is confirmed
  const blocked = await call('post', 'schedule/confirm').expect(409);
  assert.deepEqual([blocked.body.error.code, blocked.body.error.details.map(d => [d.code, d.ids])], ['CONFIRMATION_BLOCKED', [['SCHEDULE_CONFLICTS', ['A01', 'A02']]]]);
  assert.deepEqual((await mine(student)).map(a => a.interview.startTime), [null, null]);
  assert.deepEqual((await as(interviewer.content, 'get', 'interviews').expect(200)).body.items, []);

  // the Executive resolves the conflict and confirms once
  const { body: resolved } = await call('put', 'schedule/draft', { rows: [{ ...clash[0], startTime: '09:20' }] }).expect(200);
  assert.deepEqual([placed(resolved.rows).map(r => r[1]), resolved.blockers], [['proposed', 'proposed'], []]);
  const { body: confirmed } = await call('post', 'schedule/confirm').expect(200);
  assert.deepEqual([confirmed.state, confirmed.rows.map(r => r.status)], ['confirmed', ['confirmed', 'confirmed']]);
  assert.equal(await code(call('post', 'schedule/confirm'), 409), 'SCHEDULE_CONFIRMED');

  // F9: the campaign, the setup, the applications and the schedule are read-only for the API
  const current = await draft();
  for (const [method, path, body] of [['put', 'campaign/draft', current], ['post', 'campaign/publish', current], ['put', 'interview-setup', setup],
    ['patch', 'applications/A01', { screeningStatus: 'rejected' }], ['post', 'schedule/generate', generation], ['put', 'schedule/draft', { rows: clash }]])
    assert.equal(await code(call(method, path, body), 409), 'SCHEDULE_CONFIRMED', `${method} ${path}`);
  assert.deepEqual(placed((await call('get', 'schedule').expect(200)).body.rows).map(r => [r[0], r[2], r[4]]), [['A01', '09:00', 'room-a101'], ['A02', '09:20', 'room-b203']]);

  // F6, F10: the student sees both interviews; each interviewer sees their own interview and its CV only
  assert.deepEqual((await mine(student)).map(a => [a.id, a.interview.date, a.interview.startTime, a.interview.roomName, a.interview.interviewerName]),
    [['A01', '2026-11-24', '09:00', 'A101', 'Phạm Quang Huy'], ['A02', '2026-11-24', '09:20', 'B203', 'Trương Mỹ Duyên']]);
  const assigned = async token => (await as(token, 'get', 'interviews').expect(200)).body.items.map(i => i.applicationId);
  assert.deepEqual([await assigned(interviewer.content), await assigned(interviewer.comms), await assigned(interviewer.design)], [['A01'], ['A02'], []]);
  assert.equal(await code(as(interviewer.comms, 'get', 'interviews/A01'), 403), 'FORBIDDEN');
  assert.equal((await as(interviewer.content, 'get', 'applications/A01/cv').expect(200)).headers['content-type'], 'application/pdf');
  assert.equal(await code(as(interviewer.content, 'get', 'applications/A02/cv'), 403), 'FORBIDDEN');
  assert.equal(await code(as(other, 'get', 'my/applications/A01'), 403), 'FORBIDDEN');

  // F10: one assessment for each interview, by its interviewer
  assert.equal(await code(as(interviewer.comms, 'post', 'interviews/A01/assessment', { comments: 'Not my interview.' }), 403), 'FORBIDDEN');
  await as(interviewer.content, 'post', 'interviews/A01/assessment', { comments: 'Clear writing samples.', recommendation: 'pass' }).expect(201);
  assert.equal(await code(as(interviewer.content, 'post', 'interviews/A01/assessment', { comments: 'A second one.' }), 409), 'ASSESSMENT_EXISTS');
  await as(interviewer.comms, 'post', 'interviews/A02/assessment', { comments: 'Friendly, but unclear about dates.', recommendation: 'fail' }).expect(201);

  // F11: Pass and Fail are recorded per application and shown to the student only after the publication
  assert.equal(await code(call('post', 'results/publish'), 409), 'PUBLICATION_BLOCKED');
  await call('put', 'results/A01', { decision: 'pass' }).expect(200);
  await call('put', 'results/A02', { decision: 'fail' }).expect(200);
  assert.deepEqual((await mine(student)).map(a => a.finalResult.decision), [null, null]);
  assert.deepEqual((await as(student, 'get', 'notifications').expect(200)).body.items, []);
  await call('post', 'results/publish').expect(200);
  assert.equal(await code(call('post', 'results/publish'), 409), 'RESULTS_PUBLISHED');
  assert.deepEqual((await mine(student)).map(a => [a.id, a.finalResult.decision]), [['A01', 'pass'], ['A02', 'fail']]);
  const notices = (await as(student, 'get', 'notifications').expect(200)).body.items;
  assert.deepEqual(notices.map(n => [n.type, n.applicationId]), [['final_result', 'A01'], ['final_result', 'A02']]);
  assert.deepEqual((await as(other, 'get', 'notifications').expect(200)).body.items, []);
  const text = JSON.stringify([await mine(student), notices]);
  for (const hidden of ['Clear writing samples.', 'unclear about dates', 'recommendation']) assert.ok(!text.includes(hidden), `the student reads "${hidden}"`);

  // everything above is in PostgreSQL: a server started again on the same database answers the same
  const again = fx.restart();
  assert.deepEqual((await as(student, 'get', 'my/applications').expect(200)).body, (await again.http.get('/api/my/applications').set('Authorization', student).expect(200)).body);
  assert.equal((await again.http.get('/api/campaign').expect(200)).body.resultsPublishedAt, '2026-11-25T09:00:00+07:00');
});

test('PA6 main flow with the real clock: an interview cannot be assessed before it has ended, so the demonstration needs the demo clock', async t => {
  // DEMO_CLOCK=fixed keeps business time before the interview, as the real clock would on the day of the demonstration.
  const fx = await pa6Fixture(t, { DEMO_CLOCK: 'fixed' });
  const { call, draft } = await executive(fx.http);
  await call('post', 'campaign/publish', await draft()).expect(200);
  const setup = setupBodyOf((await call('get', 'interview-setup').expect(200)).body);
  await call('put', 'interview-setup', { ...setup, interviewers: setup.interviewers.map(i => ({ ...i, positionIds: i.id === 'u-int-content' ? ['pos-content'] : [] })) }).expect(200);
  await apply(fx.http, await login(fx.http, 'studenta'), 'pos-content').expect(201);
  await call('patch', 'applications/A01', { screeningStatus: 'shortlisted' }).expect(200);
  await call('post', 'schedule/generate', { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }).expect(200);
  await call('post', 'campaign/close-applications').expect(200);
  await call('post', 'schedule/confirm').expect(200);
  assert.equal((await fx.http.get('/api/campaign').expect(200)).body.serverTime, '2026-11-12T09:00:00+07:00');
  const early = await fx.http.post('/api/interviews/A01/assessment').set('Authorization', await login(fx.http, 'int-content')).send({ comments: 'Too early.' });
  assert.deepEqual([early.status, early.body.error.code], [409, 'INTERVIEW_NOT_FINISHED']);
});
