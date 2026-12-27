// F9 (C9, R7) on the PA6 demonstration dataset: what blocks the confirmation and which
// applications it names, the one confirmation, and the read-only state afterwards as the API
// enforces it. Every refusal is followed by a comparison of the whole database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, configurationOf, dump, setupBodyOf } from '../testing/pa6.js';
import { GENERATION, confirmedSchedule, draftReady, issues, lines, shortlisted } from '../testing/pa6-flow.js';

const NONE = { startTime: null, interviewerId: null, roomId: null };
const onto0900 = { applicationId: 'A02', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' };

test('F9 the confirmation is refused while applications are open, an application is unreviewed, an interview is unassigned or in conflict: alone and together, naming the applications, with nothing stored', async (t) => {
  const fx = await shortlisted(t);
  const unreviewed = await fx.applyAs('studentb', 'pos-comms'); // A04, still submitted
  const noDraft = await fx.call('post', 'schedule/confirm').expect(409);
  assert.equal(noDraft.body.error.code, 'CONFIRMATION_BLOCKED', 'before any draft');
  await fx.call('post', 'schedule/generate', GENERATION).expect(200);

  /** The blockers the schedule lists, and the same refusal by POST /api/schedule/confirm with the database untouched. */
  async function refusedWith(expected, what) {
    const before = await dump(fx.pool);
    const schedule = (await fx.call('get', 'schedule').expect(200)).body;
    assert.deepEqual(issues(schedule.blockers), expected, `${what}: the blockers of the schedule`);
    const answer = await fx.call('post', 'schedule/confirm').expect(409);
    assert.deepEqual([answer.body.error.code, issues(answer.body.error.details)], ['CONFIRMATION_BLOCKED', expected], `${what}: the refusal`);
    assert.deepEqual(await dump(fx.pool), before, `${what}: the database after the refusal`);
    assert.equal(before.interviews.length, 0, `${what}: no interview exists`);
    return answer.body.error.details;
  }
  await refusedWith([['APPLICATIONS_OPEN', []], ['UNREVIEWED_APPLICATIONS', [unreviewed.id]]], 'open and unreviewed');
  await fx.call('post', 'campaign/close-applications').expect(200);
  const details = await refusedWith([['UNREVIEWED_APPLICATIONS', [unreviewed.id]]], 'an unreviewed application alone');
  assert.equal(details[0].message, '1 application has not been reviewed.');
  await fx.screen(unreviewed.id, 'rejected');
  assert.deepEqual((await fx.call('get', 'schedule').expect(200)).body.blockers, [], 'nothing blocks now');

  await fx.call('put', 'schedule/draft', { rows: [{ applicationId: 'A03', ...NONE }] }).expect(200);
  const unassigned = await refusedWith([['UNASSIGNED_INTERVIEWS', ['A03']]], 'Unassigned alone');
  assert.equal(unassigned[0].message, '1 shortlisted application has no interview slot.');

  await fx.call('put', 'schedule/draft', { rows: [{ applicationId: 'A03', startTime: '09:40', interviewerId: 'u-int-content', roomId: 'room-a101' }, onto0900] }).expect(200);
  const conflict = await refusedWith([['SCHEDULE_CONFLICTS', ['A01', 'A02']]], 'Conflict alone');
  assert.equal(conflict[0].message, '2 interviews overlap with another interview.');

  await fx.call('put', 'schedule/draft', { rows: [{ applicationId: 'A03', ...NONE }] }).expect(200);
  await refusedWith([['UNASSIGNED_INTERVIEWS', ['A03']], ['SCHEDULE_CONFLICTS', ['A01', 'A02']]], 'Unassigned and Conflict together');

  // resolved: the same request is accepted, once
  await fx.call('put', 'schedule/draft', { rows: [{ applicationId: 'A03', startTime: '09:40', interviewerId: 'u-int-content', roomId: 'room-a101' }, { ...onto0900, startTime: '09:20' }] }).expect(200);
  const confirmed = (await fx.call('post', 'schedule/confirm').expect(200)).body;
  assert.deepEqual([confirmed.state, confirmed.blockers, lines(confirmed.rows)],
    ['confirmed', [], ['A01 confirmed 09:00 u-int-content room-a101', 'A02 confirmed 09:20 u-int-comms room-b203', 'A03 confirmed 09:40 u-int-content room-a101']]);
  assert.equal((await dump(fx.pool)).interviews.length, 3, 'one interview per row, none for the rejected application');
});

test('F9 a campaign change that is saved but not published blocks the confirmation until it is published or dropped', async (t) => {
  const fx = await draftReady(t);
  const stored = configurationOf((await fx.call('get', 'campaign/draft').expect(200)).body);
  await fx.call('put', 'campaign/draft', { ...stored, description: stored.description + ' One more sentence.' }).expect(200);
  const answer = await fx.call('post', 'schedule/confirm').expect(409);
  assert.deepEqual(issues(answer.body.error.details), [['UNPUBLISHED_CAMPAIGN_CHANGES', []]]);
  assert.equal((await fx.call('get', 'schedule').expect(200)).body.state, 'draft');
  await fx.call('put', 'campaign/draft', stored).expect(200); // dropped: the published configuration again
  assert.equal((await fx.call('post', 'schedule/confirm').expect(200)).body.state, 'confirmed');
});

test('F9 after the confirmation every writing request for the campaign, the setup, the screening and the schedule is refused with 409 and the database stays as it was', async (t) => {
  const fx = await confirmedSchedule(t);
  const campaign = configurationOf((await fx.call('get', 'campaign/draft').expect(200)).body);
  const setup = setupBodyOf((await fx.call('get', 'interview-setup').expect(200)).body);
  const before = await dump(fx.pool);
  const code = async (method, path, json) => {
    const answer = await fx.call(method, path, json);
    return `${answer.status} ${answer.body.error ? answer.body.error.code : 'no error'}`;
  };
  const refusals = {
    'save the campaign draft': await code('put', 'campaign/draft', { ...campaign, name: 'Another name' }),
    'publish the campaign': await code('post', 'campaign/publish', { ...campaign, name: 'Another name' }),
    'save the interview setup': await code('put', 'interview-setup', { ...setup, slotMinutes: 30 }),
    'generate again': await code('post', 'schedule/generate', GENERATION),
    'check a change': await code('post', 'schedule/draft/check', { rows: [onto0900] }),
    'save a change': await code('put', 'schedule/draft', { rows: [onto0900] }),
    'take an interview away': await code('put', 'schedule/draft', { rows: [{ applicationId: 'A01', ...NONE }] }),
    'confirm again': await code('post', 'schedule/confirm'),
    'reject a shortlisted application': await code('patch', 'applications/A01', { screeningStatus: 'rejected' }),
    'change an internal note': await code('patch', 'applications/A01', { internalNote: 'written after the confirmation' }),
  };
  for (const [what, answer] of Object.entries(refusals)) assert.equal(answer, '409 SCHEDULE_CONFIRMED', what);
  const closedAgain = await fx.call('post', 'campaign/close-applications');
  assert.equal(closedAgain.status, 409, 'closing applications again');
  const late = await apply(fx.http, await fx.as('studentempty'), 'pos-design');
  assert.deepEqual([late.status, late.body.error.code], [409, 'CAMPAIGN_CLOSED'], 'a new application');
  assert.deepEqual(await dump(fx.pool), before, 'the database after the refusals');
  const schedule = (await fx.call('get', 'schedule').expect(200)).body;
  assert.deepEqual([schedule.state, schedule.rows.map((r) => r.status), schedule.blockers], ['confirmed', ['confirmed', 'confirmed', 'confirmed'], []]);
});

test('F9 six confirmations at once: one is accepted, five are refused, and one interview exists per row', async (t) => {
  const fx = await draftReady(t);
  const answers = await Promise.all(Array.from({ length: 6 }, () => fx.call('post', 'schedule/confirm')));
  assert.deepEqual(answers.map((a) => a.status).sort(), [200, 409, 409, 409, 409, 409]);
  assert.deepEqual([...new Set(answers.filter((a) => a.status === 409).map((a) => a.body.error.code))], ['SCHEDULE_CONFIRMED']);
  const data = await dump(fx.pool);
  assert.deepEqual(data.interviews.map((i) => i.application_id), ['A01', 'A02', 'A03']);
  const confirmed = answers.find((a) => a.status === 200).body;
  assert.equal(confirmed.confirmedAt, '2026-11-12T09:00:00+07:00', 'written before the demo clock steps');
  assert.equal(new Date(data.campaigns[0].demo_now).toISOString(), '2026-11-25T02:00:00.000Z', 'the demo clock stepped once, to 25 Nov 2026 09:00 Vietnam time');
});

test('F9 a change that makes a conflict and a confirmation sent at the same time never leave a confirmed schedule with a conflict', async (t) => {
  for (let round = 0; round < 4; round += 1) {
    const fx = await draftReady(t);
    const [save, confirm] = await Promise.all([fx.call('put', 'schedule/draft', { rows: [onto0900] }), fx.call('post', 'schedule/confirm')]);
    const schedule = (await fx.call('get', 'schedule').expect(200)).body;
    const statuses = schedule.rows.map((r) => r.status);
    if (confirm.status === 200) {
      assert.deepEqual([save.status, save.body.error.code, schedule.state, statuses], [409, 'SCHEDULE_CONFIRMED', 'confirmed', ['confirmed', 'confirmed', 'confirmed']], `round ${round}: confirmed first`);
      assert.equal(schedule.rows[1].startTime, '09:20', 'the interview of A02 as it was confirmed');
    } else {
      assert.deepEqual([save.status, confirm.status, confirm.body.error.code, schedule.state, statuses], [200, 409, 'CONFIRMATION_BLOCKED', 'draft', ['conflict', 'conflict', 'proposed']], `round ${round}: saved first`);
      assert.equal((await dump(fx.pool)).interviews.length, 0, 'no interview was created');
    }
  }
});

test('F9 the draft is shown to nobody but the Executive; after the confirmation each applicant and each interviewer sees their own interviews only', async (t) => {
  const fx = await draftReady(t);
  const mine = async (account) => (await fx.send(account, 'get', 'my/applications')).body.items;
  const interviews = async (account) => (await fx.send(account, 'get', 'interviews')).body;
  for (const account of ['studenta', 'studentb', 'int-content', 'int-comms', null]) {
    const answer = await fx.send(account, 'get', 'schedule');
    assert.equal(answer.status, account ? 403 : 401, `GET /api/schedule as ${account}`);
    assert.ok(!answer.text.includes('09:00') && !answer.text.includes('A101'), `nothing of the draft for ${account}`);
  }
  assert.deepEqual((await mine('studenta')).map((a) => [a.id, a.interview.startTime, a.interview.roomName]), [['A01', null, null], ['A02', null, null]], 'Student A before the confirmation');
  assert.deepEqual(await interviews('int-content'), { scheduleConfirmedAt: null, items: [] }, 'an interviewer before the confirmation');
  assert.equal((await fx.send('int-content', 'get', 'interviews/A01')).status, 404, 'no interview exists yet');
  assert.equal((await fx.send('int-content', 'get', 'applications/A01/cv')).status, 403, 'no CV for an interviewer yet');

  await fx.call('post', 'schedule/confirm').expect(200);
  const view = (list) => list.map((a) => [a.id, a.interview.date, a.interview.startTime, a.interview.endTime, a.interview.roomName, a.interview.interviewerName]);
  assert.deepEqual(view(await mine('studenta')), [
    ['A01', '2026-11-24', '09:00', '09:20', 'A101', 'Phạm Quang Huy'],
    ['A02', '2026-11-24', '09:20', '09:40', 'A101', 'Trương Mỹ Duyên'],
  ]);
  assert.deepEqual(view(await mine('studentb')), [['A03', '2026-11-24', '09:20', '09:40', 'B203', 'Phạm Quang Huy']]);
  assert.deepEqual((await mine('studentempty')), [], 'a student without an application');
  assert.deepEqual((await interviews('int-content')).items.map((i) => [i.applicationId, i.startTime]), [['A01', '09:00'], ['A03', '09:20']]);
  assert.deepEqual((await interviews('int-comms')).items.map((i) => [i.applicationId, i.startTime]), [['A02', '09:20']]);
  assert.deepEqual((await interviews('int-design')).items, [], 'an interviewer without an interview');
  assert.equal((await fx.send('studenta', 'get', 'schedule')).status, 403, 'the schedule itself stays the Executive\'s');
});
