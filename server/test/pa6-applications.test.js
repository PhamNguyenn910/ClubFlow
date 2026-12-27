// F5 and F6 on Express and PostgreSQL, from the PA6 demonstration dataset once its campaign is
// published. applications.test.js, boundaries.test.js, marking-checks.test.js, final-audit.test.js
// and verification.test.js hold the PA#4 checks of the same rules; these add what they leave open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { login } from '../testing/login.js';
import { executive, pa6Fixture } from '../testing/pa6.js';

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
