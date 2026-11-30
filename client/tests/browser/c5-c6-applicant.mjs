// Optional browser check of C5 (the application form) and C6 (My applications) with the default
// fixture: real submissions, real duplicates, a real early closing. See README.md beside this file.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  API, APP, REPO, TOKENS, apiCall, atThreeWidths, check, checkBrowserRequests, equal, errorOf, expect, fileOf, finish, focused,
  makePdf, mark, mutationLines, newContext, sameDocument, say, sentDuring, signIn, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const value = (page, id) => page.locator(`#${id}`).inputValue();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const sha = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const LIMIT = 5 * 1024 * 1024;
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20 * 1024, 7)]);
const words = (n) => Array.from({ length: n }, (_, i) => `word${i + 1}`).join(' ');
const myApplications = async (who) => (await apiCall('GET', '/api/my/applications', { token: TOKENS[who] })).body.items;
/** The file held by a file input now: [name, size], or null. */
const heldFile = (page) => page.locator('#cv').evaluate((input) => (input.files.length ? [input.files[0].name, input.files[0].size] : null));
/** Fills every field of the form with valid values; `cv` is a { name, mimeType, buffer }. */
async function fillValid(page, { motivation, windows = ['win-1', 'win-2', 'win-3'], cv }) {
  await page.locator('#motivation').fill(motivation);
  for (const id of windows) await page.locator(`#window-${id}`).check();
  await page.locator('#cv').setInputFiles(cv);
  await page.getByText('It is a PDF within the limit').waitFor();
}

say(`C5 and C6 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();

say('');
say('C6: Student A, before anything changes');
const a = await signedInPage('studentA', '/applicant/applications');
await check('My applications: A01 and A02 of the same student are two separate cards, oldest first, with their own positions', async () => {
  await a.page.locator('.my-application').first().waitFor();
  const titles = await a.page.locator('.my-application-title').allInnerTexts();
  const facts = await a.page.locator('.my-application').allInnerTexts();
  equal(titles, ['Content Writer', 'Communications Officer'], 'cards');
  expect(facts[0].includes('A01') && facts[1].includes('A02') && facts.every((f) => f.includes('Submitted')), `card texts: ${facts.join(' | ')}`);
  equal([await a.page.locator('h1').innerText(), await a.page.title()], ['My applications', 'My applications | ClubFlow'], 'h1 and title');
  return atThreeWidths(a.page, 'c6 my applications');
});
const own = {};
for (const id of ['A01', 'A02']) {
  await check(`${id} opens on its own page, directly and after a reload, with its own statement and CV`, async () => {
    const sent = await sentDuring(a.page, async () => {
      await a.page.goto(`${APP}/applicant/applications/${id}`);
      await a.page.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
    });
    const mine = (await apiCall('GET', `/api/my/applications/${id}`, { token: TOKENS.studentA })).body;
    const text = await a.page.locator('main').innerText();
    expect(text.includes(mine.motivation) && text.includes(mine.cvFileName) && text.includes(mine.email), `${id}: statement, CV name or e-mail missing`);
    equal([await a.page.locator('h1').innerText(), await a.page.title()], [mine.positionTitle, `Application ${id} | ClubFlow`], 'h1 and title');
    const cvRequest = sent.find((r) => r.path === `/api/applications/${id}/cv`);
    expect(cvRequest && cvRequest.authorization === 'Bearer token-u-studenta', 'the CV was not fetched with the token');
    // the PDF on the page is the file of this application, read from memory
    const shown = await a.page.locator('.cv-viewer object').evaluate(async (object) => {
      const bytes = new Uint8Array(await (await fetch(object.data)).arrayBuffer());
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      return { url: object.data.slice(0, 5), hash: [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('') };
    });
    const file = fs.readFileSync(path.join(REPO, `mock/data/cv/${id}-CV.pdf`));
    equal([shown.url, shown.hash], ['blob:', sha(file)], 'the PDF shown');
    own[id] = sha(file);
    await a.page.reload();
    await a.page.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
    equal(await a.page.locator('h1').innerText(), mine.positionTitle, 'h1 after a reload');
    return `GETs: ${kinds(sent).join(', ')}`;
  });
}
await check('Download CV saves the real file of A02 under its own name', async () => {
  const [download] = await Promise.all([a.page.waitForEvent('download'), button(a.page, 'Download CV').click()]);
  const saved = fs.readFileSync(await download.path());
  equal([download.suggestedFilename(), sha(saved)], ['A02-CV.pdf', own.A02], 'download');
  return atThreeWidths(a.page, 'c6 application detail');
});
await check('another student\'s application: 403 is shown as not available, and no CV is asked for', async () => {
  const sent = await sentDuring(a.page, async () => {
    await a.page.goto(`${APP}/applicant/applications/A03`);
    await a.page.getByText('This application belongs to another applicant').waitFor();
  });
  equal([await a.page.locator('h1').innerText(), sent.some((r) => r.path.endsWith('/cv'))], ['This application is not available to you', false], 'screen');
  const cv = await apiCall('GET', '/api/applications/A03/cv', { token: TOKENS.studentA });
  equal([cv.status, cv.body.error.code], [403, 'FORBIDDEN'], 'the API for Student A and the CV of A03');
  return atThreeWidths(a.page, 'c6 forbidden application');
});
await check('an application that does not exist: a not-found state', async () => {
  await a.page.goto(`${APP}/applicant/applications/A99`);
  await a.page.getByText('There is no application A99').waitFor();
  equal(await a.page.locator('h1').innerText(), 'Application not found', 'h1');
});

say('');
say('C5: Student B applies');
const visitorContext = await newContext();
const page = await visitorContext.newPage();
await check('Student B starts with an empty list that links to the campaign', async () => {
  await signIn(page, 'studentB', `/login?returnTo=${encodeURIComponent('/applicant/applications')}`);
  await page.getByText('You have not applied yet').waitFor();
  const link = page.getByRole('link', { name: 'See the campaign and its positions' });
  equal(await link.getAttribute('href'), '/', 'link');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.locator('.position').first().waitFor();
  return atThreeWidths(page, 'c6 empty list');
});
await check('1–2 the public campaign\'s Apply leads a signed-out visitor through sign-in to the form of that position', async () => {
  await page.goto(`${APP}/`);
  await page.locator('li.position', { has: page.locator('#position-pos-design') }).getByRole('link', { name: 'Apply' }).click();
  await page.waitForURL('**/login?returnTo=%2Fapplicant%2Fapply%2Fpos-design');
  await signIn(page, 'studentB', null);
  await page.locator('#motivation').waitFor();
  equal([new URL(page.url()).pathname, await page.locator('h1').innerText(), await page.title()], ['/applicant/apply/pos-design', 'Apply for Visual Designer', 'Apply: Visual Designer | ClubFlow'], 'form');
  const text = await page.locator('main').innerText();
  for (const part of ['Design & Media', 'Applications open', '21 Nov 2026, 00:00', 'Tue, 24 Nov 2026', '09:00–10:00', '15:00–16:00']) expect(text.includes(part), `the form does not show "${part}"`);
});
await check('3 the five student fields come from the account: name, student ID and faculty read-only; e-mail and phone editable', async () => {
  const me = (await apiCall('GET', '/api/auth/me', { token: TOKENS.studentB })).body;
  equal([await value(page, 'fullName'), await value(page, 'studentId'), await value(page, 'faculty'), await value(page, 'email'), await value(page, 'phone')],
    [me.fullName, me.studentId, me.faculty, me.email, me.phone], 'values');
  equal([await page.locator('#fullName').getAttribute('readonly'), await page.locator('#studentId').getAttribute('readonly'), await page.locator('#faculty').getAttribute('readonly'), await page.locator('#email').getAttribute('readonly')], ['', '', '', null], 'read-only');
});
await check('4 missing and invalid values: nothing is sent; each message is next to its field; focus on the first', async () => {
  await mark(page);
  await page.locator('#email').fill('');
  await page.locator('#phone').fill('12345');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.getByText('The application was not sent').waitFor();
  });
  equal(sent.length, 0, 'requests');
  equal([await errorOf(page, 'email'), await errorOf(page, 'phone'), await errorOf(page, 'motivation'), await errorOf(page, 'cv'), await page.locator('#availabilityWindowIds-error').innerText()],
    ['Enter your e-mail address.', 'Enter a phone number of 9 to 15 digits, with an optional leading +.', 'Write your motivation statement.', 'Attach your CV as a PDF file.', 'Choose at least 3 different availability windows; 0 were chosen.'], 'messages');
  equal([await focused(page), await page.locator('#window-win-1').getAttribute('aria-invalid')], ['email', 'true'], 'focus and the window group');
  await page.locator('#email').fill('studentb@clubflow');
  equal(await errorOf(page, 'email'), 'Enter an e-mail address of the form name@domain.tld, without spaces.', 'e-mail without a dot in the domain');
  await page.locator('#email').fill('student b@clubflow.test');
  equal(await errorOf(page, 'email'), 'Enter an e-mail address of the form name@domain.tld, without spaces.', 'e-mail with a space');
  await page.locator('#email').fill('studentb@clubflow.test');
  await page.locator('#phone').fill('+840912345678');
  equal([await errorOf(page, 'email'), await errorOf(page, 'phone'), await sameDocument(page)], [null, null, true], 'messages after the corrections');
  return atThreeWidths(page, 'c5 form with messages');
});
await check('5 a file that is not a PDF is refused before anything is sent, whatever its name and declared type says', async () => {
  const sent = await sentDuring(page, async () => {
    await page.locator('#cv').setInputFiles(fileOf('cv.pdf', PNG, 'application/pdf'));
    await page.locator('#cv-error').waitFor();
  });
  equal([sent.length, await errorOf(page, 'cv')], [0, 'The CV must be a PDF file.'], 'PNG named cv.pdf');
  await page.locator('#cv').setInputFiles(fileOf('notes.txt', Buffer.from('My CV in plain text.'), 'text/plain'));
  await page.waitForFunction(() => document.querySelector('#cv-hint').textContent.includes('notes.txt'));
  equal(await errorOf(page, 'cv'), 'The CV must be a PDF file.', 'a text file');
  await page.locator('#cv').setInputFiles(fileOf('empty.pdf', Buffer.alloc(0)));
  await page.waitForFunction(() => document.querySelector('#cv-hint').textContent.includes('empty.pdf'));
  equal(await errorOf(page, 'cv'), 'The CV file is empty.', 'an empty file');
});
await check('6 a PDF one byte over 5 MB is refused before anything is sent', async () => {
  await page.locator('#cv').setInputFiles(fileOf('big.pdf', makePdf(LIMIT + 1, 'Too big')));
  await page.waitForFunction(() => document.querySelector('#cv-hint').textContent.includes('big.pdf'));
  equal(await errorOf(page, 'cv'), `The CV is ${LIMIT + 1} bytes; the limit is 5 MB (${LIMIT} bytes).`, 'message');
  expect((await page.locator('#cv-hint').innerText()).includes('5.0 MB'), 'the size is not shown');
});
await check('7 a PDF of exactly 5 MB (5 242 880 bytes) is accepted by the form; Remove the file empties the input', async () => {
  await page.locator('#cv').setInputFiles(fileOf('exactly-5MB.pdf', makePdf(LIMIT, 'CV of Huynh Le Minh Quan')));
  await page.getByText('It is a PDF within the limit').waitFor();
  equal([await errorOf(page, 'cv'), await heldFile(page)], [null, ['exactly-5MB.pdf', LIMIT]], 'accepted');
  await button(page, 'Remove the file').click();
  equal([await heldFile(page), await focused(page), await errorOf(page, 'cv')], [null, 'cv', 'Attach your CV as a PDF file.'], 'after Remove');
  await page.locator('#cv').setInputFiles(fileOf('exactly-5MB.pdf', makePdf(LIMIT, 'CV of Huynh Le Minh Quan')));
  await page.getByText('It is a PDF within the limit').waitFor();
});
await check('8 a statement of 301 words is refused before sending; the count is the contract\'s (whitespace of any kind)', async () => {
  await page.locator('#motivation').fill('  one\ttwo\nthree   four  ');
  expect((await page.locator('#motivation-hint').innerText()).startsWith('4 of 300 words'), 'tabs and line breaks are not counted as the contract counts');
  await page.locator('#motivation').fill(words(301));
  expect((await page.locator('#motivation-hint').innerText()).startsWith('301 of 300 words: 1 too many'), 'the live count');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.getByText('The application was not sent').waitFor();
  });
  equal([sent.length, await errorOf(page, 'motivation'), (await value(page, 'motivation')).length > 2000], [0, 'The motivation statement has 301 words; the limit is 300.', true], 'refused, text kept');
  await page.locator('#motivation').fill(words(300));
  equal(await errorOf(page, 'motivation'), null, '300 words');
});
await check('9 fewer than three windows are refused before sending', async () => {
  await page.locator('#window-win-2').check();
  await page.locator('#window-win-4').check();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.getByText('The application was not sent').waitFor();
  });
  equal([sent.length, await page.locator('#availabilityWindowIds-error').innerText()], [0, 'Choose at least 3 different availability windows; 2 were chosen.'], 'refused');
  await page.locator('#window-win-5').check();
  equal(await page.locator('#availabilityWindowIds-error').count(), 0, 'message after the third window');
});
let first = null;
await check('10–11 a valid application: one POST with exactly the six multipart parts; the server\'s id is opened', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.getByText('Application submitted').waitFor();
  });
  const post = sent.find((r) => r.method === 'POST');
  equal([kinds(sent).filter((k) => k.startsWith('POST')), post.authorization, post.contentType.startsWith('multipart/form-data; boundary=')], [['POST /api/my/applications'], 'Bearer token-u-studentb', true], 'request');
  equal(post.parts.map((p) => p.name), ['positionId', 'email', 'phone', 'motivation', 'availabilityWindowIds', 'availabilityWindowIds', 'availabilityWindowIds', 'cv'], 'parts');
  equal(post.parts.at(-1).fileName, 'exactly-5MB.pdf', 'the file part');
  const created = (await myApplications('studentB'))[0];
  first = created;
  equal([new URL(page.url()).pathname, await page.locator('h1').innerText(), created.positionId, created.availabilityWindowIds, created.cvSizeBytes, created.phone, created.fullName],
    [`/applicant/applications/${created.id}`, 'Visual Designer', 'pos-design', ['win-2', 'win-4', 'win-5'], LIMIT, '+840912345678', 'Huỳnh Lê Minh Quân'], 'created');
  expect((await page.locator('main').innerText()).includes(`Your application ${created.id} for Visual Designer was received.`), 'the success message');
  return `${created.id}; ${atThreeWidths ? '' : ''}${post.parts.length} parts`;
});
await check('12 the application stays after a reload; the success message is not repeated', async () => {
  await page.reload();
  await page.locator('h1').waitFor();
  await page.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
  const text = await page.locator('main').innerText();
  equal([await page.locator('h1').innerText(), text.includes('Application submitted'), text.includes('+840912345678'), text.includes('10:00–11:00')], ['Visual Designer', false, true, true], 'after reload');
  return atThreeWidths(page, 'c6 submitted application');
});
let second = null;
await check('13 a second position: a separate application; the account and the first application keep their own phone', async () => {
  await page.goto(`${APP}/applicant/apply/pos-comms`);
  await page.locator('#motivation').waitFor();
  equal(await value(page, 'phone'), '0901234502', 'the form starts from the account again');
  await page.locator('#phone').fill('0912345678');
  await fillValid(page, { motivation: 'I enjoy answering questions in student groups and would like to manage announcements for HCS.', windows: ['win-1', 'win-2', 'win-3', 'win-5'], cv: fileOf('cv-comms.pdf', makePdf(150 * 1024, 'CV for Communications')) });
  await button(page, 'Submit application').click();
  await page.getByText('Application submitted').waitFor();
  const items = await myApplications('studentB');
  second = items[1];
  const me = (await apiCall('GET', '/api/auth/me', { token: TOKENS.studentB })).body;
  equal([items.length, second.positionId, second.phone, items[0].phone, me.phone], [2, 'pos-comms', '0912345678', '+840912345678', '0901234502'], 'records');
  await page.getByRole('link', { name: 'All my applications' }).click();
  await page.locator('.my-application').nth(1).waitFor();
  equal(await page.locator('.my-application-title').allInnerTexts(), ['Visual Designer', 'Communications Officer'], 'My applications without a reload');
  return `${first.id} and ${second.id}`;
});
await check('14 applying again for a position already applied for opens the existing application; nothing is sent', async () => {
  const sent = await sentDuring(page, async () => {
    await page.goto(`${APP}/applicant/apply/pos-design`);
    await page.waitForURL(`**/applicant/applications/${first.id}`);
    await page.getByText('You have already applied for this position').waitFor();
  });
  equal([sent.filter((r) => r.method === 'POST').length, await page.locator('h1').innerText()], [0, 'Visual Designer'], 'existing application');
});
await check('15 a real 409 DUPLICATE_APPLICATION: a form left open while the same position was applied for in another tab leads to that application', async () => {
  await page.goto(`${APP}/applicant/apply/pos-events`);
  await page.locator('#motivation').waitFor();
  await fillValid(page, { motivation: 'I organise events for my faculty and would like to help HCS.', cv: fileOf('events.pdf', makePdf(80 * 1024, 'CV for Events, tab 1')) });
  const other = await visitorContext.newPage();
  await other.goto(`${APP}/applicant/apply/pos-events`);
  await other.locator('#motivation').waitFor();
  await fillValid(other, { motivation: 'Sent from the second tab.', cv: fileOf('events-2.pdf', makePdf(90 * 1024, 'CV for Events, tab 2')) });
  await button(other, 'Submit application').click();
  await other.getByText('Application submitted').waitFor();
  const third = (await myApplications('studentB')).find((x) => x.positionId === 'pos-events');
  await other.close();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.waitForURL(`**/applicant/applications/${third.id}`);
    await page.getByText('You have already applied for this position').waitFor();
  });
  const items = await myApplications('studentB');
  equal([kinds(sent).filter((k) => k.startsWith('POST')), items.filter((x) => x.positionId === 'pos-events').length, items.length], [['POST /api/my/applications'], 1, 3], 'one POST answered 409, no new application');
  expect(mutationLines().includes('POST /api/my/applications 409'), 'the mock did not answer 409');
  expect((await page.locator('main').innerText()).includes('Nothing new was sent'), 'the explanation');
  return `existing ${third.id}`;
});
await check('16–17 applications closed by the Executive while the form was open: 409 CAMPAIGN_CLOSED, the form stays with every value, the CV included', async () => {
  await page.goto(`${APP}/applicant/apply/pos-content`);
  await page.locator('#motivation').waitFor();
  await mark(page);
  await page.locator('#email').fill('quan.huynh@clubflow.test');
  await fillValid(page, { motivation: 'I edit the newsletter of my faculty and want to write member stories for HCS.', windows: ['win-2', 'win-3', 'win-4'], cv: fileOf('content.pdf', makePdf(200 * 1024, 'CV for Content')) });
  const exec = await signedInPage('exec', '/executive/campaign');
  await exec.page.getByRole('button', { name: 'Close Applications', exact: true }).click();
  await exec.page.locator('dialog[open]').getByRole('button', { name: 'Close Applications', exact: true }).click();
  await exec.page.getByText('Applications closed', { exact: true }).waitFor();
  await exec.context.close();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.getByText('Applications are closed: the application was not sent').waitFor();
  });
  equal([kinds(sent), mutationLines().at(-1)], [['POST /api/my/applications'], 'POST /api/my/applications 409'], 'request');
  const kept = [await value(page, 'email'), await value(page, 'motivation'), await page.locator('[id^="window-"]:checked').evaluateAll((l) => l.map((e) => e.id)), await heldFile(page), new URL(page.url()).pathname, await sameDocument(page), await focused(page)];
  equal(kept, ['quan.huynh@clubflow.test', 'I edit the newsletter of my faculty and want to write member stories for HCS.', ['window-win-2', 'window-win-3', 'window-win-4'], ['content.pdf', 200 * 1024], '/applicant/apply/pos-content', true, '[data-message]'], 'kept');
  expect((await page.locator('[data-message]').innerText()).includes('Applications for this campaign closed at'), 'the API message');
  equal((await myApplications('studentB')).length, 3, 'applications of Student B');
  return atThreeWidths(page, 'c5 refused closed');
});
await check('after the closing: the form is not offered; the existing applications stay open', async () => {
  await page.reload();
  await page.getByText('Applications are closed', { exact: true }).waitFor();
  equal(await page.locator('#motivation').count(), 0, 'form');
  await page.getByRole('link', { name: 'See your applications' }).click();
  await page.locator('.my-application').nth(2).waitFor();
  await page.locator('.my-application-title a').first().click();
  await page.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
  equal(await page.locator('h1').innerText(), 'Visual Designer', 'first application');
});

say('');
await check('what the pages sent during the whole run', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/campaign', 'GET /api/my/applications', 'GET /api/my/applications/A01',
  'GET /api/my/applications/A02', 'GET /api/my/applications/A03', 'GET /api/my/applications/A99', `GET /api/my/applications/${first ? first.id : 'A09'}`,
  'GET /api/my/applications/A10', 'GET /api/my/applications/A11', 'POST /api/my/applications', 'GET /api/applications/A01/cv', 'GET /api/applications/A02/cv',
  'GET /api/applications/A09/cv', 'GET /api/applications/A10/cv', 'GET /api/applications/A11/cv',
  'GET /api/campaign/draft', 'POST /api/campaign/close-applications',
], null));
say('');
say('Requests that changed something, as the mock logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c5-c6-applicant.txt');
