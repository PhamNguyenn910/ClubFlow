// F10 (C10, R8, S4) on the PA6 demonstration dataset: two interviewers with different
// interviews, what each may read (list, one interview, CV) by address and by API, and the one
// assessment of an interview: who, when, with what, and what a repeated or concurrent request does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dump, refusedFields } from '../testing/pa6.js';
import { confirmedSchedule, draftReady } from '../testing/pa6-flow.js';

const NOTE = 'private screening note: compare with the other writer';
const GOOD = { comments: 'Prepared, clear and curious about the members.', positionFitScore: 4, communicationScore: 5, motivationScore: null, recommendation: 'pass' };
const asBytes = (res, done) => {
  const parts = [];
  res.on('data', (chunk) => parts.push(chunk));
  res.on('end', () => done(null, Buffer.concat(parts)));
};

test('F10 each interviewer reads the interviews assigned to them and no other: the list, one interview by its address, and the CV', async (t) => {
  const fx = await draftReady(t);
  await fx.call('patch', 'applications/A01', { internalNote: NOTE }).expect(200);
  await fx.call('post', 'schedule/confirm').expect(200);
  const list = async (account) => (await fx.send(account, 'get', 'interviews')).body.items.map((i) => i.applicationId);
  assert.deepEqual([await list('int-content'), await list('int-comms'), await list('int-design')], [['A01', 'A03'], ['A02'], []]);

  const own = await fx.send('int-content', 'get', 'interviews/A01');
  assert.equal(own.status, 200);
  assert.deepEqual([own.body.applicantName, own.body.studentId, own.body.positionTitle, own.body.date, own.body.startTime, own.body.endTime, own.body.roomName, own.body.interviewerName, own.body.finished, own.body.outcome, own.body.cvFileName],
    ['Nguyễn Trần Bảo Anh', 'S241001', 'Content Writer', '2026-11-24', '09:00', '09:20', 'A101', 'Phạm Quang Huy', true, 'pending', 'sample-cv.pdf']);
  assert.equal(own.body.motivation, 'I would like to contribute to the club in this position.');
  for (const hidden of [NOTE, 'internalNote', 'studenta@clubflow.test', '0901234501', 'email', 'phone']) assert.ok(!own.text.includes(hidden), `the interview does not hold "${hidden}"`);
  assert.ok(!(await fx.send('int-content', 'get', 'interviews')).text.includes('private screening note'), 'nor does the list');

  for (const [account, foreign] of [['int-content', 'A02'], ['int-comms', 'A01'], ['int-comms', 'A03'], ['int-design', 'A01']]) {
    for (const path of [`interviews/${foreign}`, `applications/${foreign}/cv`]) {
      const answer = await fx.send(account, 'get', path);
      assert.deepEqual([answer.status, answer.body.error.code], [403, 'FORBIDDEN'], `${account} GET ${path}`);
      assert.ok(!answer.text.includes('Nguyễn') && !answer.text.includes('Huỳnh') && !answer.text.includes('%PDF'), `${account} GET ${path}: nothing of the application`);
    }
    // the Executive's views of the same application are not an interviewer's either
    for (const path of [`applications/${foreign}`, 'applications', 'results', 'exports/schedule']) assert.equal((await fx.send(account, 'get', path)).status, 403, `${account} GET ${path}`);
  }
  for (const path of ['interviews/A99', 'applications/A99/cv']) assert.equal((await fx.send('int-content', 'get', path)).status, 404, path);
  for (const account of ['studenta', 'exec']) assert.equal((await fx.send(account, 'get', 'interviews')).status, 403, `the list of interviews as ${account}`);
  assert.equal((await fx.send(null, 'get', 'interviews/A01')).status, 401, 'without a token');

  const file = await fx.http.get('/api/applications/A01/cv').set('Authorization', await fx.as('int-content')).buffer(true).parse(asBytes).expect(200);
  assert.match(file.headers['content-type'], /^application\/pdf/);
  assert.equal(file.body.toString('latin1'), '%PDF-1.4\n% synthetic sample CV, no personal data\n', 'the bytes that were uploaded');
  assert.match(file.headers['content-disposition'], /sample-cv\.pdf/);
});

test('F10 before the confirmation no interview exists: an interviewer gets an empty list, 404 for an interview and no CV, and no assessment is taken', async (t) => {
  const fx = await draftReady(t);
  const before = await dump(fx.pool);
  assert.deepEqual((await fx.send('int-content', 'get', 'interviews')).body, { scheduleConfirmedAt: null, items: [] });
  assert.equal((await fx.send('int-content', 'get', 'interviews/A01')).status, 404);
  assert.equal((await fx.send('int-content', 'get', 'applications/A01/cv')).status, 403);
  const early = await fx.send('int-content', 'post', 'interviews/A01/assessment', GOOD);
  assert.deepEqual([early.status, early.body.error.code], [404, 'NOT_FOUND']);
  assert.deepEqual(await dump(fx.pool), before);
});

test('F10 an assessment is taken only once the interview has ended on the clock of the server', async (t) => {
  const fx = await confirmedSchedule(t, { settings: { DEMO_CLOCK: 'fixed' } }); // the clock stays on 12 Nov 2026
  const before = await dump(fx.pool);
  const view = (await fx.send('int-content', 'get', 'interviews/A01')).body;
  assert.deepEqual([view.finished, view.outcome], [false, 'pending']);
  const early = await fx.send('int-content', 'post', 'interviews/A01/assessment', GOOD);
  assert.deepEqual([early.status, early.body.error.code], [409, 'INTERVIEW_NOT_FINISHED']);
  assert.match(early.body.error.message, /ends at 2026-11-24T09:20:00\+07:00/);
  const outcome = await fx.send('int-content', 'put', 'interviews/A01/outcome', { outcome: 'completed' });
  assert.deepEqual([outcome.status, outcome.body.error.code], [409, 'INTERVIEW_NOT_FINISHED']);
  assert.deepEqual(await dump(fx.pool), before, 'nothing stored');
});

test('F10 an assessment is refused field by field when it is not valid, and from anyone but the assigned interviewer; nothing is stored', async (t) => {
  const fx = await confirmedSchedule(t);
  const before = await dump(fx.pool);
  const fields = async (body) => refusedFields(await fx.http.post('/api/interviews/A01/assessment').set('Authorization', await fx.as('int-content')).send(body).expect(400));
  assert.deepEqual(await fields({}), ['comments'], 'an empty body');
  assert.deepEqual(await fields({ ...GOOD, comments: '   ' }), ['comments'], 'only spaces');
  assert.deepEqual(await fields({ ...GOOD, comments: 'x'.repeat(2001) }), ['comments'], '2001 characters');
  assert.deepEqual(await fields({ ...GOOD, comments: 42 }), ['comments'], 'a number as the text');
  assert.deepEqual(await fields({ ...GOOD, positionFitScore: 0, communicationScore: 6, motivationScore: 2.5 }), ['positionFitScore', 'communicationScore', 'motivationScore'], 'scores outside 1 to 5');
  assert.deepEqual(await fields({ ...GOOD, positionFitScore: '4' }), ['positionFitScore'], 'a score as text');
  assert.deepEqual(await fields({ ...GOOD, recommendation: 'maybe' }), ['recommendation'], 'a recommendation that is neither pass nor fail');
  for (const [account, status] of [['int-comms', 403], ['int-design', 403], ['studenta', 403], ['exec', 403], [null, 401]]) {
    assert.equal((await fx.send(account, 'post', 'interviews/A01/assessment', GOOD)).status, status, `POST as ${account}`);
  }
  assert.equal((await fx.send('int-content', 'post', 'interviews/A99/assessment', GOOD)).status, 404, 'an application that does not exist');
  assert.deepEqual(await dump(fx.pool), before, 'the database after the refusals');
});

test('F10 one assessment for each interview: the second request is refused, six at once store one, and the other interviews keep their own state after a restart', async (t) => {
  const fx = await confirmedSchedule(t);
  const first = await fx.send('int-content', 'post', 'interviews/A01/assessment', { ...GOOD, comments: `  ${GOOD.comments}  ` });
  assert.equal(first.status, 201);
  assert.deepEqual([first.body.outcome, first.body.assessment], ['completed', { submittedAt: '2026-11-25T09:00:00+07:00', ...GOOD }], 'stored as sent, the text trimmed');
  const again = await fx.send('int-content', 'post', 'interviews/A01/assessment', { ...GOOD, comments: 'A second opinion.', recommendation: 'fail' });
  assert.deepEqual([again.status, again.body.error.code], [409, 'ASSESSMENT_EXISTS']);
  const absent = await fx.send('int-content', 'put', 'interviews/A01/outcome', { outcome: 'no_show' });
  assert.deepEqual([absent.status, absent.body.error.code], [409, 'ASSESSMENT_EXISTS'], 'an assessed interview is not a no-show');

  const six = await Promise.all(Array.from({ length: 6 }, (_, n) => fx.send('int-comms', 'post', 'interviews/A02/assessment', { comments: `Request number ${n + 1}.` })));
  assert.deepEqual(six.map((a) => a.status).sort(), [201, 409, 409, 409, 409, 409]);
  const data = await dump(fx.pool);
  assert.deepEqual(data.assessments.map((a) => a.application_id), ['A01', 'A02'], 'one row per assessed interview');
  const kept = six.find((a) => a.status === 201).body.assessment.comments;

  const { http } = fx.restart();
  const read = async (account, id) => (await http.get('/api/interviews/' + id).set('Authorization', await fx.as(account)).expect(200)).body;
  const a01 = await read('int-content', 'A01');
  assert.deepEqual([a01.outcome, a01.assessment.comments, a01.assessment.recommendation], ['completed', GOOD.comments, 'pass'], 'A01 keeps the first assessment');
  assert.equal((await read('int-comms', 'A02')).assessment.comments, kept, 'A02 keeps the one that was accepted');
  const a03 = await read('int-content', 'A03');
  assert.deepEqual([a03.outcome, a03.assessment.submittedAt, a03.assessment.comments], ['pending', null, null], 'A03 of the same interviewer is untouched');
});
