// F5 and F6 on Express and PostgreSQL, from the PA6 demonstration dataset once its campaign is
// published. applications.test.js, boundaries.test.js, marking-checks.test.js, final-audit.test.js
// and verification.test.js hold the PA#4 checks of the same rules; these add what they leave open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
// The form's own checks: a value must read the same on both sides, or a person is refused twice in different words.
import { CV_MAX_BYTES, checkCv, validateApplication, wordCount as formWordCount } from '../../client/src/utils/applicationForm.js';
import { wordCount } from '../src/domain/applications.mjs';
import { login } from '../testing/login.js';
import { dump, executive, pa6Fixture, refusedFields, setupBodyOf } from '../testing/pa6.js';

const PDF = Buffer.from('%PDF-1.4\n% synthetic sample CV, no personal data\n');

/** The PA6 dataset with its campaign published, and `send`, one application as the form sends it. */
async function openCampaign(t, settings) {
  const fx = await pa6Fixture(t, settings);
  const { call, draft } = await executive(fx.http);
  await call('post', 'campaign/publish', await draft()).expect(200);
  const student = await login(fx.http, 'studenta');
  /** `fields` replaces a text part (undefined leaves it out); `files` is a list of [bytes, name, type]. */
  const send = (positionId, { token = student, files = [[PDF, 'sample-cv.pdf']], ...fields } = {}) => {
    const parts = { positionId, email: 'studenta@clubflow.test', phone: '0901234501', motivation: 'I would like to help the club.',
      availabilityWindowIds: ['win-1', 'win-2', 'win-3'], ...fields };
    let request = fx.http.post('/api/my/applications').set('Authorization', token);
    for (const [name, value] of Object.entries(parts)) if (value !== undefined) request = request.field(name, value);
    for (const [bytes, filename, contentType = 'application/pdf'] of files) request = request.attach('cv', bytes, { filename, contentType });
    return request;
  };
  const as = (token, path) => fx.http.get('/api/' + path).set('Authorization', token);
  return { ...fx, call, student, send, as };
}

test('S5 the CV keeps the name of the file the student chose, Vietnamese letters included, for the student, the Executive and the download', async t => {
  const { send, as, student, call } = await openCampaign(t);
  const names = {
    'pos-content': 'CV Nguyễn Trần Bảo Anh - Đơn ứng tuyển.pdf',
    'pos-comms': 'Hồ sơ của tôi.pdf'.normalize('NFD'), // letters and marks apart, as macOS may store a name
    'pos-design': 'résumé (bản cuối) 作品集.pdf',
    'pos-events': `${'Hồ sơ dự tuyển vị trí điều phối sự kiện '.repeat(4)}cuối.pdf`, // over 120 characters: its end is kept
  };
  for (const [positionId, name] of Object.entries(names)) {
    const kept = Array.from(name).slice(-120).join('');
    const { body: created } = await send(positionId, { files: [[PDF, name]] }).expect(201);
    assert.equal(created.cvFileName, kept, positionId);
    assert.equal((await as(student, 'my/applications/' + created.id).expect(200)).body.cvFileName, kept);
    assert.equal((await call('get', 'applications/' + created.id).expect(200)).body.cvFileName, kept);
    const cv = await call('get', `applications/${created.id}/cv`).expect(200);
    assert.deepEqual(cv.body, PDF);
    assert.equal(decodeURIComponent(/filename\*=UTF-8''([^;]+)/.exec(cv.headers['content-disposition'])[1]), kept, 'the name of the download');
    assert.match(cv.headers['content-disposition'], /^inline; filename="[\x20-\x7e]+";/); // a header value is ASCII
  }
});

test('S5 one PDF of 1 to 5 242 880 bytes, judged by its content; whatever is refused leaves no application, no CV record, no file and no used number', async t => {
  const { send, pool, config } = await openCampaign(t);
  const sized = size => { const bytes = Buffer.alloc(size, 0x20); bytes.write('%PDF-1.4\n'); return bytes; };
  const before = await dump(pool);
  const refused = [
    ['no file', [], 'Attach your CV as a PDF file.'],
    ['an empty file', [[Buffer.alloc(0), 'cv.pdf']], 'The CV file is empty.'],
    ['one byte over the limit', [[sized(CV_MAX_BYTES + 1), 'cv.pdf']], 'The CV is 5242881 bytes; the limit is 5 MB (5242880 bytes).'],
    ['an image', [[Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]), 'cv.png', 'image/png']], 'The CV must be a PDF file.'],
    ['a web page named and declared as a PDF', [[Buffer.from('<!DOCTYPE html><p>CV</p>'), 'cv.pdf']], 'The CV must be a PDF file.'],
    ['the signature after the first byte', [[Buffer.from(' %PDF-1.4'), 'cv.pdf']], 'The CV must be a PDF file.'],
    ['four bytes of the signature', [[Buffer.from('%PDF'), 'cv.pdf']], 'The CV must be a PDF file.'],
    ['two files', [[PDF, 'cv-1.pdf'], [PDF, 'cv-2.pdf']], 'Attach exactly one CV file.'],
  ];
  for (const [what, files, message] of refused) {
    const { body } = await send('pos-content', { files }).expect(400);
    assert.deepEqual(body.error.fields, [{ field: 'cv', message }], what);
    if (files.length === 1) assert.equal(await checkCv(new File([files[0][0]], files[0][1])), message, `the form says the same about ${what}`);
    assert.deepEqual([await dump(pool), await readdir(config.UPLOAD_DIR)], [before, []], what);
  }
  // Three files, or one far over the limit, stop the upload itself: still a refusal, never a 500.
  for (const files of [[[PDF, '1.pdf'], [PDF, '2.pdf'], [PDF, '3.pdf']], [[sized(7 * 1024 * 1024), 'cv.pdf']]]) {
    assert.deepEqual(refusedFields(await send('pos-content', { files }).expect(400)), ['body']);
    assert.deepEqual([await dump(pool), await readdir(config.UPLOAD_DIR)], [before, []]);
  }
  // Accepted: exactly the limit; and a PDF whose name and declared type say something else.
  for (const [positionId, id, bytes, name, type] of [['pos-content', 'A01', sized(CV_MAX_BYTES), 'cv.pdf', 'application/pdf'], ['pos-comms', 'A02', PDF, 'cv.bin', 'text/plain']]) {
    assert.equal(await checkCv(new File([bytes], name, { type })), null);
    const { body } = await send(positionId, { files: [[bytes, name, type]] }).expect(201);
    assert.deepEqual([body.id, body.cvSizeBytes], [id, bytes.length]); // A01: the refusals above used no number
  }
  assert.equal((await readdir(config.UPLOAD_DIR)).length, 2);
});

test('R2 a statement has 1 to 300 words, runs of characters between whitespace of any kind; the form and the server count the same', async t => {
  const { send, call } = await openCampaign(t);
  const word = 'câu';
  const many = (count, separator = ' ') => Array(count).fill(word).join(separator);
  const counted = [
    ['', 0], ['   \n\t  ', 0], ['Chào!', 1], ['  hai   từ  ', 2], ['một\nhai\r\nba\tbốn', 4], ['Tôi muốn viết bài, chụp ảnh... và học hỏi!', 9],
    ['năm - sáu', 3], ['e-mail 24/7 C++', 3], ['một\u00a0hai\u2003ba', 3], [many(299), 299], [many(300), 300], [many(301), 301],
    [`\n  ${many(300, ' \n\t ')}  \n`, 300],
  ];
  for (const [text, words] of counted) assert.deepEqual([formWordCount(text), wordCount(text)], [words, words], JSON.stringify(text.slice(0, 40)));

  for (const [text, message] of [['', 'Write your motivation statement.'], [' \n\t ', 'Write your motivation statement.'],
    [many(301), 'The motivation statement has 301 words; the limit is 300.'], [many(301, '\n'), 'The motivation statement has 301 words; the limit is 300.']]) {
    assert.deepEqual((await send('pos-content', { motivation: text }).expect(400)).body.error.fields, [{ field: 'motivation', message }]);
    const form = { email: 'studenta@clubflow.test', phone: '0901234501', windowIds: ['a', 'b', 'c'], cv: { state: 'valid' } };
    assert.deepEqual(validateApplication({ ...form, motivation: text }, ['a', 'b', 'c']), { motivation: message }, 'the form says the same');
  }
  const accepted = { 'pos-content': 'Một', 'pos-comms': many(299), 'pos-design': many(300), 'pos-events': `\n  ${many(150)}\n\n${many(150, '\t')}  \n` };
  for (const [positionId, text] of Object.entries(accepted)) {
    const { body } = await send(positionId, { motivation: text }).expect(201);
    assert.equal(body.motivation, text.trim(), positionId); // line breaks inside stay as they were typed
    assert.equal((await call('get', 'applications/' + body.id).expect(200)).body.motivationWordCount, wordCount(text));
  }
});

test('R2 at least three different windows of the campaign; the choice is stored in the campaign\'s order and is what First-Fit schedules by', async t => {
  const { send, call } = await openCampaign(t);
  const few = count => `Choose at least 3 different availability windows; ${count} ${count === 1 ? 'was' : 'were'} chosen.`;
  for (const [ids, message] of [[undefined, few(0)], [['win-1'], few(1)], [['win-1', 'win-2'], few(2)], [['win-1', 'win-1', 'win-2', 'win-2'], few(2)],
    [['win-1', 'win-2', 'win-9'], 'win-9 is not an availability window of this campaign.']]) {
    assert.deepEqual((await send('pos-comms', { availabilityWindowIds: ids }).expect(400)).body.error.fields, [{ field: 'availabilityWindowIds', message }]);
  }
  // Only from 11:00 on: the interviewer is free 09:00-11:00 and 15:00-16:00, so 15:00 is the first time both are free.
  const late = (await send('pos-comms', { availabilityWindowIds: ['win-5', 'win-3', 'win-4'] }).expect(201)).body;
  assert.deepEqual(late.availabilityWindowIds, ['win-3', 'win-4', 'win-5']);
  const every = (await send('pos-content', { availabilityWindowIds: ['win-1', 'win-2', 'win-3', 'win-4', 'win-5'] }).expect(201)).body;
  assert.equal(every.availabilityWindowIds.length, 5);
  const setup = setupBodyOf((await call('get', 'interview-setup').expect(200)).body);
  await call('put', 'interview-setup', { ...setup, interviewers: setup.interviewers.map(i => ({ ...i, positionIds: { 'u-int-comms': ['pos-comms'], 'u-int-content': ['pos-content'] }[i.id] ?? [] })) }).expect(200);
  for (const id of [late.id, every.id]) await call('patch', 'applications/' + id, { screeningStatus: 'shortlisted' }).expect(200);
  const { body } = await call('post', 'schedule/generate', { date: '2026-11-24', windowStart: '09:00', windowEnd: '16:00', slotMinutes: 20 }).expect(200);
  assert.deepEqual(body.rows.map(r => [r.applicationId, r.status, r.startTime]), [[late.id, 'proposed', '15:00'], [every.id, 'proposed', '09:00']]);
});

test('R2 the name, the student ID and the faculty are the account\'s whatever the form sends; an e-mail and a phone belong to one application only', async t => {
  const { send, as, student, pool } = await openCampaign(t);
  const account = (await as(student, 'auth/me').expect(200)).body;
  const forged = { fullName: 'Somebody Else', studentId: 'S000000', faculty: 'Law', userId: 'u-studentb', id: 'A77', screening: 'shortlisted' };
  const { body: first } = await send('pos-content', { ...forged, email: 'bao.anh+content@clubflow.test', phone: '+84901234599' }).expect(201);
  assert.deepEqual([first.id, first.fullName, first.studentId, first.faculty, first.screening.status], ['A01', account.fullName, account.studentId, account.faculty, 'submitted']);
  assert.equal((await pool.query("SELECT user_id FROM applications WHERE id='A01'")).rows[0].user_id, account.id);
  const { body: second } = await send('pos-comms').expect(201);
  assert.deepEqual([first.email, first.phone, second.email, second.phone], ['bao.anh+content@clubflow.test', '+84901234599', 'studenta@clubflow.test', '0901234501']);
  assert.deepEqual((await as(student, 'auth/me').expect(200)).body, account);
  for (const [part, values] of [['email', ['', '   ', 'no-at-sign', 'two words@clubflow.test', 'a@b', `${'a'.repeat(250)}@b.cd`]], ['phone', ['', '12345678', '1234567890123456', '0901 234 501', '09012345ab']]]) {
    for (const value of values) assert.deepEqual(refusedFields(await send('pos-design', { [part]: value }).expect(400)), [part], `${part} "${value}"`);
  }
  // several problems are reported together, and still nothing is stored
  assert.deepEqual(refusedFields(await send('pos-design', { email: '', phone: '', motivation: '', availabilityWindowIds: undefined, files: [] }).expect(400)),
    ['email', 'phone', 'motivation', 'availabilityWindowIds', 'cv']);
  assert.equal((await as(student, 'my/applications').expect(200)).body.items.length, 2);
});

test('R3 one student, two positions, one application each: a burst of submissions stores two, and a second try changes nothing of the first', async t => {
  const { send, as, student, pool, config, http } = await openCampaign(t);
  const burst = await Promise.all(['pos-content', 'pos-comms', 'pos-content', 'pos-comms', 'pos-content', 'pos-comms'].map(p => send(p)));
  assert.deepEqual(burst.map(r => r.status).sort(), [201, 201, 409, 409, 409, 409]);
  const created = Object.fromEntries(burst.filter(r => r.status === 201).map(r => [r.body.positionId, r.body.id]));
  assert.deepEqual(Object.values(created).sort(), ['A01', 'A02']);
  for (const [i, answer] of burst.entries()) if (answer.status === 409)
    assert.deepEqual([answer.body.error.code, answer.body.error.details[0].ids], ['DUPLICATE_APPLICATION', [created[i % 2 ? 'pos-comms' : 'pos-content']]]);

  const [stored, files] = [await dump(pool), await readdir(config.UPLOAD_DIR)];
  assert.equal(files.length, 2);
  // another statement, other windows, another CV, even values that are not valid: the existing application is named and stays
  for (const change of [{ motivation: 'A different text.', availabilityWindowIds: ['win-3', 'win-4', 'win-5'], files: [[Buffer.from('%PDF-other'), 'other.pdf']] }, { motivation: '', files: [] }]) {
    const { body } = await send('pos-content', change).expect(409);
    assert.deepEqual([body.error.code, body.error.details[0].ids], ['DUPLICATE_APPLICATION', [created['pos-content']]]);
    assert.deepEqual([await dump(pool), await readdir(config.UPLOAD_DIR)], [stored, files]);
  }
  // one application per position and per student: another student may still apply for the same position
  const other = await login(http, 'studentb');
  assert.equal((await send('pos-content', { token: other }).expect(201)).body.id, 'A03');
  assert.deepEqual((await as(student, 'my/applications').expect(200)).body.items.map(a => a.id), ['A01', 'A02']);
});

test('R2 the campaign closes while a form is open: the late submission is refused and stores nothing; a second try for a position already applied for still leads to that application', async t => {
  const { send, call, pool, config, as, student } = await openCampaign(t);
  await send('pos-content').expect(201);
  await call('post', 'campaign/close-applications').expect(200);
  const [stored, files] = [await dump(pool), await readdir(config.UPLOAD_DIR)];
  const late = await send('pos-comms').expect(409);
  assert.deepEqual([late.body.error.code, late.body.error.message], ['CAMPAIGN_CLOSED', 'Applications for this campaign closed at 2026-11-12T09:00:00+07:00.']);
  const again = await send('pos-content').expect(409);
  assert.deepEqual([again.body.error.code, again.body.error.details[0].ids], ['DUPLICATE_APPLICATION', ['A01']]);
  assert.deepEqual([await dump(pool), await readdir(config.UPLOAD_DIR)], [stored, files]);
  assert.deepEqual((await as(student, 'my/applications').expect(200)).body.items.map(a => [a.id, a.screening.status]), [['A01', 'submitted']]);
});

test('R4 S4 each application of one student has its own status, interview and result; a rejected one never enters the schedule, and nothing internal reaches the student', async t => {
  const { send, call, as, student, http, restart } = await openCampaign(t);
  const setup = setupBodyOf((await call('get', 'interview-setup').expect(200)).body);
  await call('put', 'interview-setup', { ...setup, interviewers: setup.interviewers.map(i => ({ ...i, positionIds: { 'u-int-comms': ['pos-comms'], 'u-int-content': ['pos-content'] }[i.id] ?? [] })) }).expect(200);
  await send('pos-content', { motivation: 'Content statement.', files: [[Buffer.from('%PDF-content'), 'content.pdf']] }).expect(201);
  await send('pos-comms', { motivation: 'Communications statement.', files: [[Buffer.from('%PDF-comms'), 'comms.pdf']] }).expect(201);
  const mine = async () => (await as(student, 'my/applications').expect(200)).body.items;
  const statuses = async () => (await mine()).map(a => a.screening.status);
  const note = { A01: 'Private: strong writing sample.', A02: 'Private: answers were too short.' };
  assert.deepEqual(await statuses(), ['submitted', 'submitted']);
  for (const id of ['A01', 'A02']) await call('patch', 'applications/' + id, { internalNote: note[id] }).expect(200);
  assert.deepEqual(await statuses(), ['submitted', 'submitted']); // a note decides nothing
  await call('patch', 'applications/A01', { screeningStatus: 'shortlisted' }).expect(200);
  assert.deepEqual(await statuses(), ['shortlisted', 'submitted']);
  await call('patch', 'applications/A02', { screeningStatus: 'rejected', screeningMessage: 'Thank you. The places for this position are filled.' }).expect(200);
  assert.deepEqual((await mine()).map(a => [a.id, a.positionTitle, a.motivation, a.cvFileName, a.screening.status, a.screening.message]), [
    ['A01', 'Content Writer', 'Content statement.', 'content.pdf', 'shortlisted', null],
    ['A02', 'Communications Officer', 'Communications statement.', 'comms.pdf', 'rejected', 'Thank you. The places for this position are filled.']]);

  // only the shortlisted application is scheduled, and a draft is not an interview for the student
  await call('post', 'schedule/generate', { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }).expect(200);
  assert.deepEqual((await call('get', 'schedule').expect(200)).body.rows.map(r => r.applicationId), ['A01']);
  const nothing = { date: null, startTime: null, endTime: null, roomName: null, interviewerName: null };
  assert.deepEqual((await mine()).map(a => a.interview), [nothing, nothing]);
  await call('post', 'campaign/close-applications').expect(200);
  await call('post', 'schedule/confirm').expect(200);
  const interview = { date: '2026-11-24', startTime: '09:00', endTime: '09:20', roomName: 'A101', interviewerName: 'Phạm Quang Huy' };
  assert.deepEqual((await mine()).map(a => a.interview), [interview, nothing]);

  // a decision is not a result before the publication; the rejected application has none after it
  await http.post('/api/interviews/A01/assessment').set('Authorization', await login(http, 'int-content')).send({ comments: 'Assessor only: clear and calm.' }).expect(201);
  await call('put', 'results/A01', { decision: 'pass' }).expect(200);
  assert.deepEqual((await mine()).map(a => a.finalResult.decision), [null, null]);
  await call('post', 'results/publish').expect(200);
  assert.deepEqual((await mine()).map(a => [a.screening.status, a.interview, a.finalResult.decision]), [['shortlisted', interview, 'pass'], ['rejected', nothing, null]]);
  const notices = (await as(student, 'notifications').expect(200)).body.items;
  assert.deepEqual(notices.map(n => n.applicationId), ['A01']);

  // the student's answers never hold a note or an assessment, and a CV is the one of its own application
  const text = JSON.stringify([await mine(), notices, (await as(student, 'my/applications/A01')).body, (await as(student, 'my/applications/A02')).body]);
  for (const hidden of [...Object.values(note), 'Assessor only', 'internalNote', 'assessment']) assert.ok(!text.includes(hidden), hidden);
  for (const [id, bytes] of [['A01', '%PDF-content'], ['A02', '%PDF-comms']]) assert.equal((await as(student, `applications/${id}/cv`).expect(200)).body.toString(), bytes);

  // another student has none of it, and a refusal does not end their session
  const other = await login(http, 'studentb');
  for (const path of ['my/applications/A01', 'my/applications/A02', 'applications/A01/cv', 'applications/A02/cv', 'applications/A01', 'applications', 'exports/applications']) assert.equal((await as(other, path)).status, 403, path);
  assert.deepEqual((await as(other, 'my/applications').expect(200)).body.items, []);

  // everything is read back by a server started again on the same database and the same upload folder
  const again = restart();
  const read = path => again.http.get('/api/' + path).set('Authorization', student).expect(200);
  assert.deepEqual((await read('my/applications')).body.items, await mine());
  assert.equal((await read('applications/A02/cv')).body.toString(), '%PDF-comms');
});
