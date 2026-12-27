// F11 (C11, R8) on the PA6 demonstration dataset: Pass or Fail for each application on its own,
// what an applicant can see before the publication (nothing), the one publication and its
// notifications. Student A has two applications with different results; Student B is the other
// applicant, to show that nobody reads another person's result.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dump } from '../testing/pa6.js';
import { confirmedSchedule, draftReady, issues } from '../testing/pa6-flow.js';

const results = async (fx) => (await fx.call('get', 'results').expect(200)).body;
const mine = async (fx, account) => (await fx.send(account, 'get', 'my/applications')).body.items.map((a) => [a.id, a.finalResult.decision]);
const notes = async (fx, account) => (await fx.send(account, 'get', 'notifications')).body.items;
/** Every interview dealt with and every decision recorded: A01 pass, A02 fail, A03 pass. */
async function decided(t) {
  const fx = await confirmedSchedule(t);
  await fx.send('int-content', 'post', 'interviews/A01/assessment', { comments: 'Prepared and clear.', recommendation: 'pass' });
  await fx.send('int-comms', 'post', 'interviews/A02/assessment', { comments: 'Hesitant about the weekly work.', recommendation: 'fail' });
  await fx.call('put', 'interviews/A03/outcome', { outcome: 'no_show', note: 'Did not come.' }).expect(200);
  for (const [id, decision] of [['A01', 'pass'], ['A02', 'fail'], ['A03', 'fail']]) await fx.call('put', 'results/' + id, { decision }).expect(200);
  return fx;
}

test('F11 Pass or Fail is recorded for each application on its own, by the Executive only, and can be changed until the publication', async (t) => {
  const early = await draftReady(t);
  const tooSoon = await early.call('put', 'results/A01', { decision: 'pass' }).expect(409);
  assert.equal(tooSoon.body.error.code, 'SCHEDULE_NOT_CONFIRMED');
  assert.deepEqual((await results(early)).items, [], 'no result item before the confirmation');

  const fx = await confirmedSchedule(t);
  const decisions = async () => (await results(fx)).items.map((i) => [i.applicationId, i.decision]);
  assert.deepEqual(await decisions(), [['A01', null], ['A02', null], ['A03', null]]);
  const pass = (await fx.call('put', 'results/A01', { decision: 'pass' }).expect(200)).body;
  assert.deepEqual([pass.applicationId, pass.decision, pass.decidedAt], ['A01', 'pass', '2026-11-25T09:00:00+07:00']);
  assert.deepEqual(await decisions(), [['A01', 'pass'], ['A02', null], ['A03', null]], 'only A01 changed');
  await fx.call('put', 'results/A02', { decision: 'fail' }).expect(200);
  assert.deepEqual(await decisions(), [['A01', 'pass'], ['A02', 'fail'], ['A03', null]], 'two applications of one student, two decisions');
  await fx.call('put', 'results/A01', { decision: 'fail' }).expect(200);
  await fx.call('put', 'results/A01', { decision: 'pass' }).expect(200);
  assert.deepEqual(await decisions(), [['A01', 'pass'], ['A02', 'fail'], ['A03', null]], 'changed and changed back');

  const before = await dump(fx.pool);
  for (const body of [{}, { decision: 'maybe' }, { decision: null }, { decision: 'PASS' }]) {
    const answer = await fx.call('put', 'results/A03', body).expect(400);
    assert.deepEqual(answer.body.error.fields.map((f) => f.field), ['decision'], JSON.stringify(body));
  }
  assert.equal((await fx.call('put', 'results/A99', { decision: 'pass' })).status, 404, 'an application that does not exist');
  for (const [account, status] of [['studenta', 403], ['int-content', 403], [null, 401]]) {
    assert.equal((await fx.send(account, 'put', 'results/A03', { decision: 'pass' })).status, status, `PUT as ${account}`);
    assert.equal((await fx.send(account, 'get', 'results')).status, status, `GET /api/results as ${account}`);
    assert.equal((await fx.send(account, 'post', 'results/publish')).status, status, `publish as ${account}`);
  }
  assert.deepEqual(await dump(fx.pool), before, 'the database after the refusals');
});

test('F11 an application rejected at CV screening takes no final decision and is no result item', async (t) => {
  const fx = await draftReady(t);
  const all = (await fx.call('get', 'applications').expect(200)).body.items.map((a) => `${a.id} ${a.screeningStatus}`);
  assert.deepEqual(all, ['A01 shortlisted', 'A02 shortlisted', 'A03 shortlisted']);
  // reject A03 while the draft is still a draft, then confirm
  await fx.call('patch', 'applications/A03', { screeningStatus: 'rejected' }).expect(200);
  await fx.call('post', 'schedule/confirm').expect(200);
  const answer = await fx.call('put', 'results/A03', { decision: 'pass' }).expect(409);
  assert.equal(answer.body.error.code, 'NOT_SHORTLISTED');
  assert.deepEqual((await results(fx)).items.map((i) => i.applicationId), ['A01', 'A02']);
});

test('F11 before the publication an applicant sees no decision and no notification, whatever is recorded', async (t) => {
  const fx = await decided(t);
  assert.deepEqual(await mine(fx, 'studenta'), [['A01', null], ['A02', null]]);
  assert.deepEqual(await mine(fx, 'studentb'), [['A03', null]]);
  for (const account of ['studenta', 'studentb']) {
    assert.deepEqual(await notes(fx, account), [], `notifications of ${account}`);
    for (const path of ['my/applications', 'my/applications/' + (account === 'studenta' ? 'A01' : 'A03'), 'notifications', 'campaign']) {
      const { text } = await fx.send(account, 'get', path);
      for (const leaked of ['"pass"', '"fail"', 'successful', 'Prepared and clear', 'Hesitant', 'no_show', 'Did not come', 'recommendation']) assert.ok(!text.includes(leaked), `${account} GET ${path} holds ${leaked}`);
    }
  }
  assert.equal((await fx.send('studenta', 'get', 'my/applications/A03')).status, 403, 'another student\'s application');
  assert.equal((await results(fx)).publishedAt, null);
});

test('F11 the publication is refused while a decision is missing or an interview has no outcome, naming the applications, and stores nothing', async (t) => {
  const fx = await confirmedSchedule(t);
  await fx.call('put', 'results/A01', { decision: 'pass' }).expect(200);
  await fx.send('int-content', 'post', 'interviews/A01/assessment', { comments: 'Prepared and clear.' });
  const before = await dump(fx.pool);
  const answer = await fx.call('post', 'results/publish').expect(409);
  const expected = [['MISSING_DECISIONS', ['A02', 'A03']], ['UNPROCESSED_INTERVIEWS', ['A02', 'A03']]];
  assert.deepEqual([answer.body.error.code, issues(answer.body.error.details)], ['PUBLICATION_BLOCKED', expected]);
  assert.deepEqual(issues((await results(fx)).blockers), expected, 'the same blockers on the results');
  assert.deepEqual(await dump(fx.pool), before, 'the database after the refusal');
  assert.deepEqual([await notes(fx, 'studenta'), await mine(fx, 'studenta')], [[], [['A01', null], ['A02', null]]], 'nothing reached the applicant');
  // decisions alone are not enough: the two interviews still have no outcome
  await fx.call('put', 'results/A02', { decision: 'fail' }).expect(200);
  await fx.call('put', 'results/A03', { decision: 'fail' }).expect(200);
  assert.deepEqual(issues((await fx.call('post', 'results/publish').expect(409)).body.error.details), [['UNPROCESSED_INTERVIEWS', ['A02', 'A03']]]);
  // a completed interview without an assessment is a warning, not a blocker
  await fx.call('put', 'interviews/A02/outcome', { outcome: 'completed' }).expect(200);
  await fx.call('put', 'interviews/A03/outcome', { outcome: 'no_show' }).expect(200);
  const ready = await results(fx);
  assert.deepEqual([ready.blockers, issues(ready.warnings)], [[], [['MISSING_ASSESSMENTS', ['A02']]]]);
});

test('F11 the publication shows each applicant the result of each of their applications and one notification per application that leads to it; nobody reads another person\'s', async (t) => {
  const fx = await decided(t);
  const published = (await fx.call('post', 'results/publish').expect(200)).body;
  assert.deepEqual([published.publishedAt, published.blockers], ['2026-11-25T09:00:00+07:00', []]);
  assert.deepEqual(await mine(fx, 'studenta'), [['A01', 'pass'], ['A02', 'fail']], 'one student, two applications, two results');
  assert.deepEqual(await mine(fx, 'studentb'), [['A03', 'fail']]);
  const a = await notes(fx, 'studenta');
  assert.deepEqual(a.map((n) => [n.type, n.applicationId, n.title, n.createdAt]).sort((x, y) => (x[1] < y[1] ? -1 : 1)), [
    ['final_result', 'A01', 'Final result for Content Writer', '2026-11-25T09:00:00+07:00'],
    ['final_result', 'A02', 'Final result for Communications Officer', '2026-11-25T09:00:00+07:00'],
  ]);
  const byApplication = Object.fromEntries(a.map((n) => [n.applicationId, n.message]));
  assert.match(byApplication.A01, /^Your application A01 for Content Writer was successful\./);
  assert.match(byApplication.A02, /^Your application A02 for Communications Officer was not successful this time\./);
  const b = await notes(fx, 'studentb');
  assert.deepEqual(b.map((n) => n.applicationId), ['A03']);
  assert.ok(a.every((n) => !('userId' in n)) && new Set([...a, ...b].map((n) => n.id)).size === 3, 'three notifications, each with its own id');
  for (const account of ['exec', 'int-content', 'studentempty']) assert.deepEqual(await notes(fx, account), [], `no notification for ${account}`);
  // every notification leads to an application its reader may open, and to no other
  for (const n of a) assert.equal((await fx.send('studenta', 'get', 'my/applications/' + n.applicationId)).body.finalResult.decision, n.applicationId === 'A01' ? 'pass' : 'fail');
  const foreign = await fx.send('studentb', 'get', 'my/applications/A01');
  assert.deepEqual([foreign.status, foreign.text.includes('pass')], [403, false], 'Student B asks for A01');
  assert.ok(!(await fx.send('studentb', 'get', 'notifications')).text.includes('A01'), 'Student B is told nothing about A01');
});

test('F11 the results are published once: a second request and six at once create no second notification, and afterwards assessments, outcomes and decisions are read-only', async (t) => {
  const fx = await decided(t);
  const six = await Promise.all(Array.from({ length: 6 }, () => fx.call('post', 'results/publish')));
  assert.deepEqual(six.map((x) => x.status).sort(), [200, 409, 409, 409, 409, 409]);
  assert.deepEqual([...new Set(six.filter((x) => x.status === 409).map((x) => x.body.error.code))], ['RESULTS_PUBLISHED']);
  const after = await dump(fx.pool);
  assert.deepEqual(after.notifications.map((n) => n.application_id).sort(), ['A01', 'A02', 'A03'], 'one notification per decided application');
  const again = await fx.call('post', 'results/publish').expect(409);
  assert.equal(again.body.error.code, 'RESULTS_PUBLISHED');
  const refused = {
    'change a decision': await fx.call('put', 'results/A02', { decision: 'pass' }),
    'change an outcome': await fx.call('put', 'interviews/A03/outcome', { outcome: 'completed' }),
    'a late assessment': await fx.send('int-content', 'post', 'interviews/A03/assessment', { comments: 'Came after all.' }),
  };
  for (const [what, answer] of Object.entries(refused)) assert.deepEqual([answer.status, answer.body.error.code], [409, 'RESULTS_PUBLISHED'], what);
  assert.deepEqual(await dump(fx.pool), after, 'the database after the refusals');
  const { http } = fx.restart();
  const reread = (await http.get('/api/notifications').set('Authorization', await fx.as('studenta')).expect(200)).body.items;
  assert.deepEqual(reread.map((n) => n.applicationId).sort(), ['A01', 'A02'], 'read by a new server process');
});
