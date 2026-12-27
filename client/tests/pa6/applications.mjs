// PA#6, F5 to F7 through the screens, on the real back end, from the PA6 demonstration dataset:
// the application form with every kind of CV and statement a person may try, two applications of
// one student, their review apart from each other, what each role may see, a server restart, and a
// campaign that closes while a form is open. See README.md beside this file.
//
// Every change is made by pressing the app's own links, buttons and forms, each person in a
// browser context of their own; the script only reads the API (GET) to compare. The whole flow up
// to the results is main-flow.mjs; the list with several pages is review-list.mjs.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { startPa6 } from './real-backend.mjs';

// A Chromium on Linux without a UTF-8 locale saves every file with a Vietnamese name as "download".
if (process.platform === 'linux' && !/utf-?8/i.test(process.env.LC_ALL || process.env.LANG || '')) process.env.LC_ALL = 'C.UTF-8';

const pa6 = await startPa6();
const { lib, API, APP, read, tokenOf } = pa6;
const { ACCOUNTS, check, equal, errorOf, expect, fileOf, finish, focused, makePdf, mark, newContext, sameDocument, say, sentDuring } = lib;

const LIMIT = 5 * 1024 * 1024;
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
const addressOf = (page) => page.url().slice(APP.length);
const changes = (sent) => sent.filter((r) => r.method !== 'GET').map((r) => `${r.method} ${r.path}`);
/** The element the focus ends on. The app moves it after the next render, so it is waited for, not read at once. */
const focusOn = async (page, selector) => {
  await page.waitForFunction((s) => document.activeElement.matches(s), selector, { timeout: 2000 }).catch(() => {});
  return focused(page);
};
const signedIn = (page) => page.evaluate(() => localStorage.getItem('clubflow.session') !== null);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 16);
/** `count` words of Vietnamese text. */
const words = (count) => Array.from({ length: count }, (_, i) => ['Em', 'muốn', 'góp', 'sức', 'cho', 'câu', 'lạc', 'bộ'][i % 8]).join(' ');

async function person() {
  const page = await (await newContext()).newPage();
  page.setDefaultTimeout(10000);
  return page;
}
async function signInHere(page, account) {
  const [email, password] = ACCOUNTS[account];
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
  await page.locator('h1').waitFor();
}
/** The CV a screen offers, read from the address in memory its link opens. */
const cvOnScreen = async (page) => {
  await page.getByRole('link', { name: 'Open the CV in a new tab' }).waitFor();
  return page.evaluate(async () => {
    const link = document.querySelector('.cv-viewer a[href^="blob:"]');
    const digest = await crypto.subtle.digest('SHA-256', await (await fetch(link.href)).arrayBuffer());
    return { application: document.querySelector('.cv-viewer').dataset.application, name: document.querySelector('.cv-meta').textContent.split(' · ')[0],
      sha: [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16) };
  });
};
const chosen = (page) => page.locator('#cv').evaluate((input) => [...input.files].map((f) => [f.name, f.size]));
const windowsOf = (page) => page.locator('[id^="window-"]:checked').evaluateAll((list) => list.map((e) => e.id.replace('window-', '')));
const reviewSettled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy');
});
const stats = (page) => page.locator('[data-stat]').evaluateAll((list) => list.map((dd) => Number(dd.textContent)));
const listed = (page) => page.locator('.review-row-id').allInnerTexts();
async function openInDrawer(page, id) {
  await page.locator(`#row-${id}`).click();
  await page.locator(`.drawer #drawer-title:has-text("Application ${id}")`).waitFor();
  await page.locator('#internalNote').waitFor();
}
const cards = async (page) => {
  await nav(page, 'My applications').click();
  await page.locator('.my-application, .state-empty').first().waitFor();
  return page.locator('.my-application').evaluateAll((list) => list.map((li) => [li.querySelector('h2').textContent, li.querySelector('.badge').textContent]));
};

const CV = {
  content: { name: 'CV Nguyễn Trần Bảo Anh.pdf', bytes: makePdf(48 * 1024, 'Sample CV for Content Writer (synthetic)') },
  comms: { name: 'Hồ sơ truyền thông (bản cuối).pdf', bytes: makePdf(64 * 1024, 'Sample CV for Communications Officer (synthetic)') },
  other: { name: 'cv-student-b.pdf', bytes: makePdf(40 * 1024, 'Sample CV of Student B (synthetic)') },
};

say('PA#6 F5 to F7 through the screens. Real back end: Express (server/src/start.js) on PostgreSQL, in a schema of this run.');
say(`App: ${APP} (client/dist behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);

const exec = await person();
const student = await person();
const other = await person();
await exec.goto(`${APP}/login?returnTo=${encodeURIComponent('/executive/campaign')}`);
await signInHere(exec, 'exec');
await button(exec, 'Publish Campaign').click();
await exec.getByText('Campaign published').waitFor();
await student.goto(`${APP}/login?returnTo=${encodeURIComponent('/applicant/apply/pos-content')}`);
await signInHere(student, 'studentA');
await student.locator('#motivation').waitFor();

say('');
say('F5 the application form');
await check('APPLY-01 name, student ID and faculty are the account\'s and cannot be typed over; an empty form sends nothing, says what each field needs and moves to the first', async () => {
  const account = (await read('/api/auth/me', 'studentA')).body;
  equal(await student.evaluate(() => ['fullName', 'studentId', 'faculty', 'email', 'phone'].map((id) => [document.getElementById(id).value, document.getElementById(id).readOnly])),
    [[account.fullName, true], [account.studentId, true], [account.faculty, true], [account.email, false], [account.phone, false]], 'the five fields');
  await student.locator('#email').fill('   ');
  await student.locator('#phone').fill('12345');
  await student.locator('#motivation').fill(' \n\t ');
  const sent = await sentDuring(student, () => button(student, 'Submit application').click());
  equal([sent.length, await focusOn(student, '#email')], [0, 'email'], 'requests, and the focus');
  equal([await errorOf(student, 'email'), await errorOf(student, 'phone'), await errorOf(student, 'motivation'), await student.locator('#availabilityWindowIds-error').innerText(), await errorOf(student, 'cv')],
    ['Enter your e-mail address.', 'Enter a phone number of 9 to 15 digits, with an optional leading +.', 'Write your motivation statement.', 'Choose at least 3 different availability windows; 0 were chosen.', 'Attach your CV as a PDF file.'], 'messages');
  await student.locator('#email').fill(account.email);
  await student.locator('#phone').fill(account.phone);
});
await check('APPLY-02 the counter follows the text, spaces, tabs and line breaks alike; 301 words are not sent and stay in the box; 300 are accepted', async () => {
  const counted = async (text) => { await student.locator('#motivation').fill(text); return (await student.locator('#motivation-hint').innerText()).split(' of ')[0]; };
  equal([await counted('Một'), await counted('  hai \n\t từ  '), await counted(words(299)), await counted(words(300)), await counted(words(301).replaceAll(' ', '\n'))], ['1', '2', '299', '300', '301'], 'the counter');
  expect((await student.locator('#motivation-hint').innerText()).includes('301 of 300 words: 1 too many'), 'the limit is not pointed out while typing');
  const sent = await sentDuring(student, () => button(student, 'Submit application').click());
  equal([sent.length, await errorOf(student, 'motivation'), (await student.locator('#motivation').inputValue()).split('\n').length], [0, 'The motivation statement has 301 words; the limit is 300.', 301], 'refused, text kept');
  await student.locator('#motivation').fill(words(300));
  equal(await errorOf(student, 'motivation'), null, 'with 300 words');
});
await check('APPLY-03 two windows are not enough; a window can be taken back; the choice stays after a refusal', async () => {
  for (const id of ['win-1', 'win-2', 'win-5']) await student.locator(`#window-${id}`).check();
  await student.locator('#window-win-5').uncheck();
  equal(await student.locator('#availability-count').innerText(), '2 of 5 windows chosen.', 'the count');
  const sent = await sentDuring(student, () => button(student, 'Submit application').click());
  equal([sent.length, await student.locator('#availabilityWindowIds-error').innerText(), await windowsOf(student)], [0, 'Choose at least 3 different availability windows; 2 were chosen.', ['win-1', 'win-2']], 'refused, choice kept');
  await student.locator('#window-win-3').check();
  equal(await student.locator('#availabilityWindowIds-error').count(), 0, 'with three windows');
});
await check('APPLY-04 a web page named .pdf, an empty file and a PDF one byte over 5 MB are refused at once, each with its reason; exactly 5 MB is accepted; the file can be changed again and again and nothing else is lost', async () => {
  const oversize = Buffer.concat([makePdf(LIMIT, 'Exactly 5 MB (synthetic)'), Buffer.from('\n')]);
  const sent = await sentDuring(student, async () => {
    for (const [name, bytes, message] of [['cv.pdf', Buffer.from('<!DOCTYPE html><title>CV</title>'), 'The CV must be a PDF file.'], ['empty.pdf', Buffer.alloc(0), 'The CV file is empty.'],
      ['large.pdf', oversize, 'The CV is 5242881 bytes; the limit is 5 MB (5242880 bytes).'], ['photo.png', Buffer.from('\x89PNG\r\n', 'latin1'), 'The CV must be a PDF file.']]) {
      await student.locator('#cv').setInputFiles(fileOf(name, bytes));
      await student.waitForFunction((text) => (document.querySelector('#cv-error') || {}).textContent === text, message);
      await button(student, 'Submit application').click();
      equal([await errorOf(student, 'cv'), await focusOn(student, '#cv')], [message, 'cv'], name);
    }
    await student.locator('#cv').setInputFiles(fileOf('five-megabytes.pdf', oversize.subarray(0, LIMIT)));
    await student.getByText('Selected: five-megabytes.pdf, 5.0 MB. It is a PDF within the limit.').waitFor();
    await button(student, 'Remove the file').click();
    equal([await chosen(student), await focusOn(student, '#cv')], [[], 'cv'], 'after Remove the file');
    await student.locator('#cv').setInputFiles(fileOf(CV.other.name, CV.other.bytes)); // the wrong CV, replaced below
    await student.getByText('It is a PDF within the limit').waitFor();
    await student.locator('#cv').setInputFiles(fileOf(CV.content.name, CV.content.bytes));
    await student.getByText(`Selected: ${CV.content.name}, 48.0 KB. It is a PDF within the limit.`).waitFor();
  });
  equal([sent.length, (await student.locator('#motivation').inputValue()) === words(300), await windowsOf(student)], [0, true, ['win-1', 'win-2', 'win-3']], 'nothing sent, the rest kept');
});
await check('APPLY-05 Submit application, pressed twice, sends one application with the CV chosen last; it is A01, opened at once, and a reload does not repeat the message', async () => {
  const sent = await sentDuring(student, async () => {
    await button(student, 'Submit application').evaluate((b) => { b.click(); b.click(); });
    await student.getByText('Application submitted').waitFor();
  });
  equal([changes(sent), sent.find((r) => r.method === 'POST').parts.map((p) => p.name)], [['POST /api/my/applications'], ['positionId', 'email', 'phone', 'motivation', 'availabilityWindowIds', 'availabilityWindowIds', 'availabilityWindowIds', 'cv']], 'one request, its parts');
  const stored = (await read('/api/my/applications', 'studentA')).body.items;
  equal(stored.map((a) => [a.id, a.positionTitle, a.motivation === words(300), a.availabilityWindowIds, a.cvFileName, a.cvSizeBytes, a.screening.status]),
    [['A01', 'Content Writer', true, ['win-1', 'win-2', 'win-3'], CV.content.name, CV.content.bytes.length, 'submitted']], 'stored');
  equal([addressOf(student), await cvOnScreen(student)], ['/applicant/applications/A01', { application: 'A01', name: CV.content.name, sha: sha(CV.content.bytes) }], 'the page of the application');
  await student.reload();
  await student.locator('.stage-list').waitFor();
  equal(await student.getByText('Application submitted').count(), 0, 'after a reload');
});
async function applyFor(page, positionId, { motivation, windowIds, cv }) {
  await page.goto(`${APP}/applicant/apply/${positionId}`);
  await page.locator('#motivation').waitFor();
  await page.locator('#motivation').fill(motivation);
  for (const id of windowIds) await page.locator(`#window-${id}`).check();
  await page.locator('#cv').setInputFiles(fileOf(cv.name, cv.bytes));
  await page.getByText('It is a PDF within the limit').waitFor();
}
await check('APPLY-06 a second position is a second application, A02, with its own statement, windows and CV; the first is unchanged', async () => {
  const first = (await read('/api/my/applications/A01', 'studentA')).body;
  await applyFor(student, 'pos-comms', { motivation: 'Em trả lời câu hỏi trong nhóm lớp mỗi ngày.', windowIds: ['win-1', 'win-4', 'win-5'], cv: CV.comms });
  await button(student, 'Submit application').click();
  await student.getByText('Application submitted').waitFor();
  equal([addressOf(student), await cvOnScreen(student)], ['/applicant/applications/A02', { application: 'A02', name: CV.comms.name, sha: sha(CV.comms.bytes) }], 'A02');
  equal((await read('/api/my/applications/A01', 'studentA')).body, first, 'A01');
  const [download] = await Promise.all([student.waitForEvent('download'), button(student, 'Download CV').click()]);
  equal([download.suggestedFilename(), sha(await readFile(await download.path()))], [CV.comms.name, sha(CV.comms.bytes)], 'the downloaded file');
  equal(await cards(student), [['Content Writer', 'Submitted'], ['Communications Officer', 'Submitted']], 'My applications');
});
await check('APPLY-07 the same position again opens the existing application: from the campaign page nothing is sent; from a form left open in another tab the server refuses, and no third application, CV or change appears', async () => {
  const tab = await student.context().newPage();
  tab.setDefaultTimeout(10000);
  const before = (await read('/api/my/applications', 'studentA')).body;
  const sent = await sentDuring(student, async () => {
    await student.goto(`${APP}/applicant/apply/pos-content`);
    await student.getByText('This is your existing application A01').waitFor();
  });
  equal([changes(sent), addressOf(student)], [[], '/applicant/applications/A01'], 'from the campaign page');
  // a form for Visual Designer open in two tabs: sent from the first, then from the second
  for (const page of [tab, student]) await applyFor(page, 'pos-design', { motivation: 'Em thích thiết kế.', windowIds: ['win-1', 'win-2', 'win-3'], cv: CV.content });
  await button(student, 'Submit application').click();
  await student.getByText('Application submitted').waitFor();
  const late = await sentDuring(tab, async () => {
    await button(tab, 'Submit application').click();
    await tab.getByText('You have already applied for this position').waitFor();
  });
  equal([changes(late), addressOf(tab)], [['POST /api/my/applications'], '/applicant/applications/A03'], 'from the tab left open');
  await tab.close();
  const after = (await read('/api/my/applications', 'studentA')).body;
  equal([after.items.map((a) => a.id), after.items.slice(0, 2)], [['A01', 'A02', 'A03'], before.items], 'the applications');
});

say('');
say('F7 the review');
await other.goto(`${APP}/login?returnTo=${encodeURIComponent('/applicant/apply/pos-content')}`);
await signInHere(other, 'studentB');
await applyFor(other, 'pos-content', { motivation: 'I edit the newsletter of my faculty.', windowIds: ['win-1', 'win-2', 'win-3'], cv: CV.other });
await button(other, 'Submit application').click();
await other.getByText('Application submitted').waitFor(); // A04
await nav(exec, 'Applications').click();
await exec.locator('.review-row').first().waitFor();
await check('REVIEW-01 the statistics count applications and students apart: four applications of two students; the search and the filters narrow the list and not the statistics', async () => {
  await reviewSettled(exec);
  equal([await stats(exec), await listed(exec)], [[4, 2, 4, 0, 0], ['A01', 'A02', 'A03', 'A04']], 'at first');
  const search = async (text) => {
    await exec.locator('#q').fill(text);
    await exec.locator('#q').press('Enter');
    await exec.waitForFunction((q) => (new URLSearchParams(location.search).get('q') || '') === q, text);
    await reviewSettled(exec);
    return listed(exec);
  };
  equal([await search('Nguyễn Trần Bảo Anh'), await search('nguyen tran bao'), await search('truyền thông')], [['A01', 'A02', 'A03'], ['A01', 'A02', 'A03'], []], 'searches');
  await exec.getByText('No application matches').waitFor();
  equal(await stats(exec), [4, 2, 4, 0, 0], 'statistics while nothing matches');
  equal(await search('bao anh'), ['A01', 'A02', 'A03'], 'with a search');
  await exec.locator('#positionId').selectOption('pos-content');
  await exec.waitForFunction(() => location.search.includes('positionId=pos-content'));
  await reviewSettled(exec);
  equal([await listed(exec), await stats(exec)], [['A01'], [4, 2, 4, 0, 0]], 'search and position together');
  await exec.locator('form').getByRole('link', { name: 'Clear search and filters' }).click();
  await exec.waitForFunction(() => location.search === '');
  await reviewSettled(exec);
  equal([await listed(exec), await exec.locator('#q').inputValue()], [['A01', 'A02', 'A03', 'A04'], ''], 'cleared');
});
await check('REVIEW-02 the drawer shows the chosen application beside the list, its statement and its CV; another row shows another CV; Close keeps the filter and returns to the row', async () => {
  await exec.locator('#status').selectOption('submitted');
  await exec.waitForFunction(() => location.search === '?status=submitted');
  await reviewSettled(exec);
  for (const [id, statement, cv] of [['A01', words(300), CV.content], ['A02', 'Em trả lời câu hỏi trong nhóm lớp mỗi ngày.', CV.comms], ['A04', 'I edit the newsletter of my faculty.', CV.other]]) {
    await openInDrawer(exec, id);
    expect((await exec.locator('.drawer').innerText()).includes(statement), `the statement of ${id}`);
    equal(await cvOnScreen(exec), { application: id, name: cv.name, sha: sha(cv.bytes) }, `the CV of ${id}`);
  }
  const [list, drawer] = [await exec.locator('.review-results').boundingBox(), await exec.locator('.drawer').boundingBox()];
  expect(list.x + list.width <= drawer.x && list.width > 300, `the drawer is not beside the list: ${JSON.stringify({ list, drawer })}`);
  equal(await listed(exec), ['A01', 'A02', 'A03', 'A04'], 'the list stays');
  await exec.getByRole('link', { name: 'Close application A04' }).click();
  await exec.locator('.drawer').waitFor({ state: 'detached' });
  equal([addressOf(exec), await exec.locator('#status').inputValue(), await focusOn(exec, '#row-A04')], ['/executive/applications?status=submitted', 'submitted', 'row-A04'], 'after Close');
});
const NOTE = 'Ghi chú riêng: bài viết tốt, hỏi thêm về "deadline".';
await check('REVIEW-03 an internal note is saved for one application without deciding it; it is there after a reload, not on the other application, and in no answer or screen of the student or an interviewer', async () => {
  await openInDrawer(exec, 'A01');
  await exec.locator('#internalNote').fill(NOTE);
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Save note').click();
    await exec.getByText('Internal note saved').waitFor();
  });
  equal(sent.map((r) => [r.method, r.path, r.body]), [['PATCH', '/api/applications/A01', { internalNote: NOTE }]], 'request');
  await exec.reload();
  await exec.locator('#internalNote').waitFor();
  // The drawer and the list load independently. Still assert every value below.
  await exec.locator('[data-stat]').nth(4).waitFor({ state: 'attached', timeout: 10000 });
  equal([await exec.locator('#internalNote').inputValue(), await exec.locator('.screening-status .badge').innerText(), await stats(exec)], [NOTE, 'Submitted', [4, 2, 4, 0, 0]], 'after a reload');
  await openInDrawer(exec, 'A02');
  equal(await exec.locator('#internalNote').inputValue(), '', 'the note of A02');
  await student.goto(`${APP}/applicant/applications/A01`);
  await student.locator('.stage-list').waitFor();
  const seen = [await student.locator('main').innerText()];
  for (const [who, paths] of [['studentA', ['my/applications', 'my/applications/A01', 'notifications', 'applications/A01']], ['int-content', ['interviews', 'applications/A01', 'interviews/A01', 'applications']]])
    for (const path of paths) seen.push(JSON.stringify((await read(`/api/${path}`, who)).body));
  expect(seen.every((text) => !text.includes('Ghi chú riêng')), 'the note reached somebody else');
});
await check('REVIEW-04 Shortlist Candidate, pressed twice, sends one decision: A01 is shortlisted, A02 stays submitted, the statistics follow, and the student sees exactly that', async () => {
  await openInDrawer(exec, 'A01');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Shortlist Candidate').evaluate((b) => { b.click(); b.click(); });
    await exec.getByText('Application shortlisted').waitFor();
    await reviewSettled(exec);
  });
  equal([changes(sent), await stats(exec)], [['PATCH /api/applications/A01'], [4, 2, 3, 1, 0]], 'request and statistics');
  await exec.getByText('A01 is now shortlisted and is not on this page of the list').waitFor(); // the filter is still Submitted
  equal(await cards(student), [['Content Writer', 'Shortlisted'], ['Communications Officer', 'Submitted'], ['Visual Designer', 'Submitted']], 'the student');
  await student.getByRole('link', { name: 'Content Writer' }).click();
  await student.locator('.stage-list').waitFor();
  const stages = await student.locator('.stage h3').allInnerTexts();
  equal(stages, ['CV screening: Shortlisted', 'Interview: Not scheduled', 'Final result: Not published'], 'shortlisted is neither an interview nor a result');
});
await check('REVIEW-05 Reject asks first: Cancel and Escape change nothing; then A02 is rejected with a message for the student, who reads it on A02 only, and never the note', async () => {
  await openInDrawer(exec, 'A02');
  await exec.locator('#screeningMessage').fill('Cảm ơn bạn. Vị trí này đã đủ người.');
  const cancelled = await sentDuring(exec, async () => {
    await button(exec, 'Reject').click();
    await inDialog(exec, 'Cancel').click();
    await button(exec, 'Reject').click();
    await exec.locator('dialog[open]').waitFor();
    await exec.keyboard.press('Escape');
    await exec.locator('dialog[open]').waitFor({ state: 'detached' });
    await sleep(300);
  });
  equal([cancelled.length, (await read('/api/applications/A02')).body.screening.status, await exec.locator('#screeningMessage').inputValue()], [0, 'submitted', 'Cảm ơn bạn. Vị trí này đã đủ người.'], 'after Cancel and Escape');
  await exec.locator('#internalNote').fill('Ghi chú riêng: đã có đủ người.');
  await button(exec, 'Reject').click();
  await inDialog(exec, 'Reject').click();
  await exec.getByText('Application rejected').waitFor();
  await reviewSettled(exec);
  equal(await stats(exec), [4, 2, 2, 1, 1], 'statistics');
  equal(await cards(student), [['Content Writer', 'Shortlisted'], ['Communications Officer', 'Rejected at CV screening'], ['Visual Designer', 'Submitted']], 'the student');
  await student.getByRole('link', { name: 'Communications Officer' }).click();
  await student.getByText('Message from the club').waitFor();
  const page = await student.locator('main').innerText();
  equal([page.includes('Cảm ơn bạn. Vị trí này đã đủ người.'), page.includes('Ghi chú riêng')], [true, false], 'the page of A02');
  await student.goto(`${APP}/applicant/applications/A01`);
  await student.locator('.stage-list').waitFor();
  equal(await student.getByText('Message from the club').count(), 0, 'the page of A01');
});
await check('REVIEW-06 only the shortlisted application enters the draft schedule, and a draft is not an interview for the student', async () => {
  await exec.goto(`${APP}/executive/interview-setup`);
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  await exec.locator('#interviewers-1-positionIds-pos-content').check(); // Phạm Quang Huy
  await button(exec, 'Save Changes').click();
  await exec.getByText('Interview setup saved').waitFor();
  await nav(exec, 'Schedule').click();
  await exec.locator('#windowStart').fill('09:00');
  await exec.locator('#windowEnd').fill('12:00');
  await exec.locator('#slotMinutes').selectOption('20');
  await button(exec, 'Generate Draft').click();
  await exec.getByText('Draft generated').waitFor();
  equal(await exec.locator('.schedule-row').evaluateAll((list) => list.map((li) => [li.querySelector('.review-row-id').textContent, li.dataset.status])), [['A01', 'proposed']], 'the draft');
  await student.reload();
  await student.locator('.stage-list').waitFor();
  equal([(await student.locator('.stage h3').allInnerTexts())[1], (await read('/api/my/applications/A01', 'studentA')).body.interview.startTime], ['Interview: Not scheduled', null], 'the student');
});

say('');
say('F6 whose application it is, and what stays');
await check('MINE-01 another student sees only their own application; the address of A01 is refused by the server, nothing of it is shown and the session stays', async () => {
  equal(await cards(other), [['Content Writer', 'Submitted']], 'My applications of Student B');
  const sent = await sentDuring(other, async () => {
    await other.goto(`${APP}/applicant/applications/A01`);
    await other.getByText('This application belongs to another applicant').waitFor();
  });
  const page = await other.locator('body').innerText();
  equal([sent.some((r) => r.path.endsWith('/cv')), page.includes('Bảo Anh'), page.includes(CV.content.name), await signedIn(other)], [false, false, false, true], 'the refused page');
  for (const path of ['my/applications/A01', 'applications/A01/cv', 'applications/A01', 'applications']) equal((await read(`/api/${path}`, 'studentB')).status, 403, path);
  equal([(await fetch(`${API}/api/applications/A01/cv`)).status, (await fetch(`${API}/api/applications/A04/cv`, { headers: { Authorization: await tokenOf('int-content') } })).status], [401, 403], 'the address of a CV without a session, and for an interviewer before the confirmation');
});
await check('MINE-02 after Sign out another account signs in in the same window: nothing of the first student is shown', async () => {
  await button(student, 'Sign out').click();
  await student.waitForFunction(() => localStorage.getItem('clubflow.session') === null);
  await student.goto(`${APP}/login?returnTo=${encodeURIComponent('/applicant/applications')}`);
  await signInHere(student, 'studentB');
  await student.locator('.my-application').first().waitFor();
  const page = await student.locator('body').innerText();
  equal([await student.locator('.my-application').count(), page.includes('Bảo Anh'), page.includes('A01')], [1, false, false], 'the window of the second account');
  await button(student, 'Sign out').click();
  await student.goto(`${APP}/login?returnTo=${encodeURIComponent('/applicant/applications')}`);
  await signInHere(student, 'studentA');
  equal((await cards(student)).length, 3, 'the first account again');
});
await check('KEPT-01 the server is stopped and started again: the applications, each CV, the note, the decision and the message are read back, on the screen too, and everybody is still signed in', async () => {
  const state = async () => [(await read('/api/my/applications', 'studentA')).body, (await read('/api/applications')).body, (await read('/api/applications/A01')).body, (await read('/api/applications/A02')).body];
  const before = await state();
  await pa6.restart();
  equal(await state(), before, 'the API after the restart');
  await exec.goto(`${APP}/executive/applications/A01`);
  await exec.locator('#internalNote').waitFor();
  equal([await exec.locator('#internalNote').inputValue(), await exec.locator('.screening-status .badge').innerText(), await cvOnScreen(exec)],
    [NOTE, 'Shortlisted', { application: 'A01', name: CV.content.name, sha: sha(CV.content.bytes) }], 'the drawer');
  await student.goto(`${APP}/applicant/applications/A02`);
  equal([await cvOnScreen(student), await student.getByText('Cảm ơn bạn. Vị trí này đã đủ người.').count()], [{ application: 'A02', name: CV.comms.name, sha: sha(CV.comms.bytes) }, 1], 'the page of the student');
});

say('');
say('F5 the campaign closes while a form is open');
await check('CLOSED-01 the Executive closes applications in another browser while Student B is filling in the form: the server refuses it, the screen says that applications are closed and no longer says that they are open, and nothing is stored', async () => {
  await applyFor(other, 'pos-events', { motivation: 'Em đã tổ chức hai sự kiện của khoa.\nEm muốn học thêm.', windowIds: ['win-2', 'win-3', 'win-4'], cv: { name: 'CV sự kiện.pdf', bytes: CV.other.bytes } });
  await other.locator('#phone').fill('+84901234588');
  await mark(other);
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
  await button(exec, 'Close Applications').click();
  await inDialog(exec, 'Close Applications').click();
  await exec.getByText('Applications closed', { exact: true }).waitFor();
  equal(await other.locator('.page-intro .badge').allInnerTexts(), ['Event Operations', 'Applications open'], 'the form before it is sent: nothing told the student yet');
  const sent = await sentDuring(other, async () => {
    await button(other, 'Submit application').click();
    await other.getByText('Applications are closed: the application was not sent').waitFor();
    await sleep(1500); // nothing is sent again by itself
  });
  equal([changes(sent), await focusOn(other, '[data-message]')], [['POST /api/my/applications'], '[data-message]'], 'requests, and the focus on the message');
  equal((await read('/api/my/applications', 'studentB')).body.items.map((a) => a.id), ['A04'], 'nothing stored');
  equal(await other.locator('.page-intro .badge').allInnerTexts(), ['Event Operations', 'Applications closed'], 'the state at the top of the page');
  const message = await other.locator('[data-message]').innerText();
  equal([message.includes('closed at 12 Nov 2026, 09:00'), /\d{4}-\d{2}-\d{2}T/.test(message)], [true, false], `the time of the closing as people read it: ${message}`);
});
await check('CLOSED-02 everything the student entered is still in the form, the chosen file included; a second press is refused again, once', async () => {
  const kept = async () => [await other.locator('#phone').inputValue(), await other.locator('#motivation').inputValue(), await windowsOf(other), await chosen(other), addressOf(other), await sameDocument(other), await signedIn(other)];
  const expected = ['+84901234588', 'Em đã tổ chức hai sự kiện của khoa.\nEm muốn học thêm.', ['win-2', 'win-3', 'win-4'], [['CV sự kiện.pdf', CV.other.bytes.length]], '/applicant/apply/pos-events', true, true];
  equal(await kept(), expected, 'after the refusal');
  const sent = await sentDuring(other, async () => {
    const answered = other.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/my/applications'));
    await button(other, 'Submit application').click();
    equal((await answered).status(), 409, 'the second answer');
    await other.getByText('Applications are closed: the application was not sent').waitFor();
  });
  equal([changes(sent), await kept()], [['POST /api/my/applications'], expected], 'after the second press');
});
await check('CLOSED-03 a form opened after the closing is not offered, for any position; the application already sent can still be opened', async () => {
  for (const positionId of ['pos-events', 'pos-design']) {
    await other.goto(`${APP}/applicant/apply/${positionId}`);
    await other.getByText('Applications are closed', { exact: true }).waitFor();
    equal([await other.locator('#motivation').count(), await button(other, 'Submit application').count()], [0, 0], positionId);
  }
  await other.getByRole('link', { name: 'See your applications' }).click();
  await other.locator('.my-application-title a').first().click();
  equal(await cvOnScreen(other), { application: 'A04', name: CV.other.name, sha: sha(CV.other.bytes) }, 'the application of Student B');
});

if (pa6.interrupted()) await pa6.never;
await pa6.stop();
await finish('applications.txt');
