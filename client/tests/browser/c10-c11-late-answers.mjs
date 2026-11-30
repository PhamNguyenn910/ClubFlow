// Optional browser check of paths of C10 and C11 that the mock cannot produce by itself (Phase 08).
// Every check here is TEST-ONLY: one answer is changed or held back inside the browser with
// page.route, for that check only. A held-back answer is fetched from the real mock at once and
// handed to the page later, so it is the server's real answer, delivered late.
// See README.md beside this file.
import {
  APP, apiCall, check, equal, expect, finish, mutationLines, prepareConfirmed, say, sentDuring, signIn, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const pathIs = (path) => (url) => new URL(url).pathname === path;
/**
 * TEST-ONLY: the next answers to `path` reach the page `ms` later; the request itself reaches the
 * mock at once. Returns the function that removes the interception again.
 */
async function holdAnswers(page, path, ms, times = 1) {
  let left = times;
  const match = pathIs(path);
  const handler = async (route) => {
    if (left <= 0) return route.continue();
    left -= 1;
    const response = await route.fetch();
    await wait(ms);
    return route.fulfill({ response }).catch(() => {}); // the page may be gone by then
  };
  await page.route(match, handler);
  return () => page.unroute(match, handler);
}

say(`Late and failed answers, TEST-ONLY interception. App: ${APP}; mock API started by this script. ${new Date().toISOString()}`);
await startMock();
await startApp();
const prepared = await prepareConfirmed();

say('');
say('Interview detail while GET /api/campaign fails (whether the results are published is not known)');
const content = await signedInPage('int-content', '/interviewer/interviews');
await check('TEST-ONLY GET /api/campaign answered 500: the interview still loads; neither the assessment nor the outcome can be recorded; Retry restores both once the campaign answers', async () => {
  equal(prepared, [200, 200, 200, 200, 200, 200], 'preparation through the API');
  const p = content.page;
  const campaign = pathIs('/api/campaign');
  const failing = (route) => route.fulfill({
    status: 500, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'TEST-ONLY: The server could not handle the request.', fields: [], details: [] } }),
  });
  await p.route(campaign, failing);
  const sent = await sentDuring(p, async () => {
    await p.goto(`${APP}/interviewer/interviews/A04`);
    await p.getByText('Whether the final results are published could not be checked', { exact: true }).waitFor();
  });
  const text = await p.locator('main').innerText();
  equal([await p.locator('h1').innerText(), await p.locator('#comments').count(), await button(p, 'Mark A04 completed').count(), await button(p, 'Mark A04 as no-show').count()],
    ['Lê Hoàng Gia Bảo', 0, 0, 0], 'the interview is shown; nothing can be recorded');
  expect(text.includes('It is not known whether the final results are published, so the assessment form is not offered.')
    && text.includes('so the outcome cannot be recorded from here'), 'the reasons are given');
  await p.locator('.cv-viewer object').waitFor(); // the CV still opens
  equal(kinds(sent).filter((k) => !k.startsWith('GET ')), [], 'no change was sent');
  await p.unroute(campaign, failing);
  await button(p, 'Retry').click();
  await p.locator('#comments').waitFor();
  equal([await button(p, 'Mark A04 completed').count(), await p.getByText('Whether the final results are published could not be checked').count()], [1, 0], 'after Retry');
});

say('');
say('Answers that arrive after the screen moved on');
await check('TEST-ONLY a late answer for A01 after moving to A04: the detail shows A04 only', async () => {
  const p = content.page;
  const release = await holdAnswers(p, '/api/interviews/A01', 2500);
  await p.goto(`${APP}/interviewer/interviews`);
  await p.getByRole('link', { name: 'A01 · Nguyễn Trần Bảo Anh' }).click();
  await p.getByText('Loading the interview of A01…').waitFor();
  await p.goBack();
  await p.getByRole('link', { name: 'A04 · Lê Hoàng Gia Bảo' }).click();
  await p.locator('#outcome-title').waitFor();
  await wait(3500); // A01's answer has reached the page by now
  equal([new URL(p.url()).pathname, await p.locator('h1').innerText(), await p.locator('.page-intro .eyebrow').textContent(), await p.locator('.cv-viewer').getAttribute('data-application')],
    ['/interviewer/interviews/A04', 'Lê Hoàng Gia Bảo', 'Interview A04 · Content Writer', 'A04'], 'A04 only');
  await release();
});
await check('TEST-ONLY the late answer of A04\'s assessment, after moving to A01: A01 shows neither the notice nor A04\'s assessment; the server recorded it for A04', async () => {
  const p = content.page;
  const release = await holdAnswers(p, '/api/interviews/A04/assessment', 2500);
  await p.locator('#comments').fill('Submitted, then the interviewer moved on.');
  await button(p, 'Submit Assessment').click();
  await inDialog(p, 'Submit Assessment').click();
  await inDialog(p, 'Submitting…').waitFor();
  await p.goto(`${APP}/interviewer/interviews/A01`); // a new document: the old one and its request are gone
  await p.locator('#comments').waitFor();
  await wait(3500);
  equal([await p.locator('h1').innerText(), await p.locator('#interview-message').count(), await p.locator('.assessment-view').count(), await p.locator('#comments').inputValue()],
    ['Nguyễn Trần Bảo Anh', 0, 0, ''], 'A01 untouched');
  equal((await apiCall('GET', '/api/interviews/A04', { token: 'token-u-int-content' })).body.assessment.comments, 'Submitted, then the interviewer moved on.', 'the server has it for A04');
  await release();
});
await check('TEST-ONLY the same inside one document: a late assessment answer of A01 after moving to A04 by the app\'s links is not shown on A04', async () => {
  const p = content.page;
  const release = await holdAnswers(p, '/api/interviews/A01/assessment', 2500);
  await p.locator('#comments').fill('A01: submitted, then moved on by a link.');
  await button(p, 'Submit Assessment').click();
  await inDialog(p, 'Submit Assessment').click();
  await inDialog(p, 'Submitting…').waitFor();
  await p.evaluate(() => document.querySelector('dialog[open]').close()); // TEST-ONLY: the modal dialog is closed from the page's script
  await p.getByRole('link', { name: 'All my interviews' }).click();
  await p.getByRole('link', { name: 'A04 · Lê Hoàng Gia Bảo' }).click();
  await p.locator('#outcome-title').waitFor();
  await wait(3500);
  equal([await p.locator('h1').innerText(), await p.locator('#interview-message').count(), (await p.locator('.assessment-view').innerText()).includes('A01: submitted')],
    ['Lê Hoàng Gia Bảo', 0, false], 'A04 shows its own assessment only');
  await release();
});
await content.context.close();

say('');
say('Final Results');
const exec = await signedInPage('exec', '/executive/results');
await check('TEST-ONLY a late reading of the results after a decision: nothing else can be changed or published until it arrives, so no older reading can replace a newer change', async () => {
  const p = exec.page;
  await p.locator('#results-title').waitFor();
  const release = await holdAnswers(p, '/api/results', 3000);
  await p.getByRole('button', { name: 'Record Pass for A05' }).click();
  await p.getByText('Decision recorded for A05: Pass').waitFor();
  await p.waitForFunction(() => document.querySelector('#counts-title').textContent.includes('updating'));
  const during = {
    decisions: await p.locator('button[aria-label^="Record "]:not([disabled])').count(),
    outcomes: await p.locator('.outcome-controls button:not([disabled])').count(),
    publish: await button(p, 'Publish Results').isEnabled(),
  };
  const sent = await sentDuring(p, async () => {
    await p.evaluate(() => document.querySelector('[aria-label="Record Fail for A06"]').click()); // a disabled button does nothing
    await p.waitForFunction(() => !document.querySelector('#counts-title').textContent.includes('updating'), null, { timeout: 10000 });
  });
  equal([during, kinds(sent)], [{ decisions: 0, outcomes: 0, publish: false }, []], 'nothing could start while the reading was out');
  const api = await apiCall('GET', '/api/results');
  equal([await p.locator('#result-A05').getAttribute('data-decision'), api.body.items.find((i) => i.applicationId === 'A05').decision], ['pass', 'pass'], 'the screen and the server agree');
  await release();
});
await check('TEST-ONLY a late answer to a decision after leaving Final Results: no error on the next screen; Final Results opened again shows the server\'s state', async () => {
  const p = exec.page;
  const release = await holdAnswers(p, '/api/results/A06', 2500);
  await p.getByRole('button', { name: 'Record Fail for A06' }).click();
  await p.getByRole('link', { name: 'Schedule', exact: true }).first().click();
  await p.locator('#rows-title').waitFor();
  await wait(3500);
  equal([new URL(p.url()).pathname, await p.locator('h1').innerText()], ['/executive/schedule', 'Interview Scheduling'], 'still on the schedule');
  await p.getByRole('link', { name: 'Results', exact: true }).first().click();
  await p.locator('#results-title').waitFor();
  equal(await p.locator('#result-A06').getAttribute('data-decision'), 'fail', 'the decision the server recorded');
  await release();
});
await check('TEST-ONLY the reading after a decision answered 500: the statistics and the blockers say they may be out of date and nothing can be published; Load the latest results restores the screen', async () => {
  const p = exec.page;
  await p.locator('#results-title').waitFor();
  let failing = true;
  const match = (url) => new URL(url).pathname === '/api/results';
  const handler = (route) => (failing && route.request().method() === 'GET'
    ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'TEST-ONLY: the results could not be read.', fields: [], details: [] } }) })
    : route.continue());
  await p.route(match, handler);
  const failed = p.waitForResponse((r) => match(r.url()) && r.request().method() === 'GET');
  await p.getByRole('button', { name: 'Record Fail for A05' }).click();
  await failed;
  await p.getByText('Decision recorded for A05: Fail').waitFor();
  await p.locator('#blockers-out-of-date').waitFor();
  const stale = [await p.locator('#counts-title').innerText(), await p.locator('#publish-note').innerText(), await button(p, 'Publish Results').isEnabled(),
    (await p.locator('main').innerText()).includes('Your last change was recorded, but the updated results did not arrive')];
  equal(stale, ['Statistics (may be out of date)', 'The results could not be read again after your last change. Load the latest results first.', false, true], 'out of date, said so');
  failing = false;
  const reread = p.waitForResponse((r) => match(r.url()) && r.request().method() === 'GET' && r.status() === 200);
  await button(p, 'Load the latest results').first().click();
  await reread;
  await p.locator('#results-title').waitFor();
  await p.waitForFunction(() => !document.querySelector('#blockers-out-of-date') && !document.querySelector('#counts-title').textContent.includes('out of date'));
  const api = await apiCall('GET', '/api/results');
  equal([await p.locator('#result-A05').getAttribute('data-decision'), api.body.items.find((i) => i.applicationId === 'A05').decision, await p.locator('#counts-title').innerText()], ['fail', 'fail', 'Statistics'], 'the latest results');
  await p.unroute(match, handler);
});
await check('TEST-ONLY a late answer of Final Results after signing out and in as Student A: nothing of it reaches Student A\'s screen', async () => {
  const p = exec.page;
  const release = await holdAnswers(p, '/api/results', 3000);
  await p.goto(`${APP}/executive/results`);
  await p.getByText('Loading the results…').waitFor();
  await button(p, 'Sign out').click();
  await p.getByRole('link', { name: 'Sign in' }).first().click();
  await signIn(p, 'studentA', null);
  await p.locator('h1').waitFor();
  await wait(4000);
  const text = await p.locator('main').innerText();
  equal([new URL(p.url()).pathname, JSON.parse(await p.evaluate(() => localStorage.getItem('clubflow.session'))).user.id, text.includes('Final Results'), text.includes('Publish Results')],
    ['/applicant', 'u-studenta', false, false], 'Student A\'s home only');
  await release();
});
await exec.context.close();
say('');
say('Requests that changed something in this mock run, as it logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c10-c11-late-answers.txt');
