// Optional browser check of C10 and C11 in the slow, error and empty modes of the mock, and with
// failures while values are typed on the screens. States of earlier steps are prepared through
// the API. The normal mode is what c10-interviews.mjs and c11-results.mjs run in.
// See README.md beside this file.
import {
  APP, TOKENS, apiCall, atThreeWidths, check, equal, expect, finish, mark, mutationLines, prepareConfirmed, requestLines,
  sameDocument, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const stored = (page) => page.evaluate(() => localStorage.getItem('clubflow.session'));
const linesOf = (prefix) => requestLines().filter((line) => line.startsWith(prefix));
const stats = (page) => page.locator('[data-stat]').evaluateAll((list) => Object.fromEntries(list.map((dd) => [dd.dataset.stat, Number(dd.textContent)])));
/** Every outcome and decision recorded through the API, so that the results can be published. */
async function settleAll(except = []) {
  const statuses = [];
  for (const id of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06'].filter((x) => !except.includes(x))) {
    statuses.push((await apiCall('PUT', `/api/interviews/${id}/outcome`, { json: { outcome: 'completed' } })).status);
    statuses.push((await apiCall('PUT', `/api/results/${id}`, { json: { decision: id === 'A02' ? 'fail' : 'pass' } })).status);
  }
  return statuses;
}

say(`C10 and C11 in the slow, error and empty modes. App: ${APP}; the mock API is restarted by this script for each mode.`);
await startApp();

say('');
say('MOCK_MODE=slow (every answer about 2 s late); the confirmed schedule prepared through the API');
await startMock({ MOCK_MODE: 'slow' });
const slowSteps = await prepareConfirmed();
const interviewer = await signedInPage('int-content', '/interviewer/interviews');
const exec = await signedInPage('exec', '/executive/results');
const student = await signedInPage('studentA', '/applicant/notifications');
await check('slow: My interviews, the interview, its CV, Final Results and Notifications each show their loading state first', async () => {
  equal(slowSteps, [200, 200, 200, 200, 200, 200], 'preparation');
  const seen = {};
  const p = interviewer.page;
  await p.goto(`${APP}/interviewer/interviews`);
  seen.list = await p.getByText('Loading your interviews…').count();
  await p.locator('.my-application').first().waitFor({ timeout: 15000 });
  await p.goto(`${APP}/interviewer/interviews/A01`);
  seen.detail = await p.getByText('Loading the interview of A01…').count();
  await p.getByText('Loading the CV of A01…').waitFor({ timeout: 15000 });
  seen.cv = 1;
  await p.locator('.cv-viewer object').waitFor({ timeout: 15000 });
  await exec.page.goto(`${APP}/executive/results`);
  seen.results = await exec.page.getByText('Loading the results…').count();
  await exec.page.locator('#results-title').waitFor({ timeout: 15000 });
  await student.page.goto(`${APP}/applicant/notifications`);
  seen.notifications = await student.page.getByText('Loading your notifications…').count();
  await student.page.locator('.state-empty').waitFor({ timeout: 15000 });
  equal(seen, { list: 1, detail: 1, cv: 1, results: 1, notifications: 1 }, 'loading states');
  return atThreeWidths(p, 'c10 slow detail loaded');
});
await check('slow: Submitting… and Recording… while the assessment and the outcome are out; a second press sends nothing more', async () => {
  const p = interviewer.page;
  await p.locator('#comments').fill('Slow-mode assessment.');
  await button(p, 'Submit Assessment').click();
  await inDialog(p, 'Submit Assessment').click();
  await inDialog(p, 'Submitting…').waitFor();
  const busy = [await inDialog(p, 'Submitting…').isDisabled(), await p.locator('#comments').isDisabled()];
  await inDialog(p, 'Submitting…').click({ force: true, timeout: 500 }).catch(() => {});
  await p.locator('.assessment-view').waitFor({ timeout: 15000 });
  await p.goto(`${APP}/interviewer/interviews/A04`);
  await p.locator('#outcome-title').waitFor({ timeout: 15000 });
  await button(p, 'Mark A04 completed').click();
  await button(p, 'Recording…').waitFor();
  busy.push(await button(p, 'Recording…').isDisabled());
  await button(p, 'Recording…').click({ force: true, timeout: 500 }).catch(() => {});
  await p.getByText('Outcome of A04 recorded: Completed').waitFor({ timeout: 15000 });
  equal([busy, linesOf('POST /api/interviews/A01/assessment'), linesOf('PUT /api/interviews/A04/outcome')],
    [[true, true, true], ['POST /api/interviews/A01/assessment 201'], ['PUT /api/interviews/A04/outcome 200']], 'busy controls, one request each');
});
await check('slow: a decision and the publication show Recording… and Publishing…; one request each', async () => {
  const settled = await settleAll(['A01', 'A04']); // A01 assessed and A04 completed on the screen above
  for (const id of ['A01']) settled.push((await apiCall('PUT', `/api/results/${id}`, { json: { decision: 'pass' } })).status);
  equal(settled.every((s) => s === 200), true, `preparation through the API: ${settled}`);
  const p = exec.page;
  await p.goto(`${APP}/executive/results`);
  await p.locator('#results-title').waitFor({ timeout: 15000 });
  await p.getByRole('button', { name: 'Record Pass for A04' }).click();
  await p.locator('#result-A04').getByRole('button', { name: 'Recording…' }).waitFor();
  const busy = [await p.locator('#result-A04').getByRole('button', { name: 'Recording…' }).isDisabled(), await p.getByRole('button', { name: 'Record Fail for A03' }).isDisabled()];
  await p.getByText('Decision recorded for A04: Pass').waitFor({ timeout: 15000 });
  await p.waitForFunction(() => !document.querySelector('#counts-title').textContent.includes('updating'), null, { timeout: 15000 });
  await button(p, 'Publish Results').click();
  await inDialog(p, 'Publish Results').click();
  await inDialog(p, 'Publishing…').waitFor();
  busy.push(await inDialog(p, 'Publishing…').isDisabled());
  await inDialog(p, 'Publishing…').click({ force: true, timeout: 500 }).catch(() => {});
  await p.locator('#publish-message').getByText('Results published', { exact: true }).waitFor({ timeout: 15000 });
  equal([busy, linesOf('PUT /api/results/A04'), linesOf('POST /api/results/publish')], [[true, true, true], ['PUT /api/results/A04 200'], ['POST /api/results/publish 200']], 'busy controls, one request each');
});
for (const s of [interviewer, exec, student]) await s.context.close();

say('');
say('MOCK_MODE=error (every answer but sign-in is 500 INTERNAL_ERROR)');
await startMock({ MOCK_MODE: 'error' });
await check('error: My interviews, an interview, Final Results and Notifications say they could not be loaded and offer Retry; Retry asks again; the session is kept', async () => {
  const notes = [];
  for (const [account, target, title, request, shot] of [
    ['int-content', '/interviewer/interviews', 'Your interviews could not be loaded', 'GET /api/interviews', 'c10 error list'],
    ['int-content', '/interviewer/interviews/A01', 'The interview could not be loaded', 'GET /api/interviews/A01', 'c10 error detail'],
    ['exec', '/executive/results', 'The results could not be loaded', 'GET /api/results', 'c11 error results'],
    ['studentA', '/applicant/notifications', 'Your notifications could not be loaded', 'GET /api/notifications', 'c11 error notifications'],
  ]) {
    const { context, page } = await signedInPage(account, target);
    await page.getByText(title, { exact: true }).waitFor();
    const sent = await sentDuring(page, async () => {
      await button(page, 'Retry').click();
      await page.getByText(title, { exact: true }).waitFor();
      await page.waitForTimeout(300);
    });
    expect(kinds(sent).includes(request), `Retry did not ask again: ${kinds(sent)}`);
    expect(!kinds(sent).some((k) => k.endsWith('/cv')), 'a CV was requested for an interview that did not load');
    equal([new URL(page.url()).pathname, JSON.parse(await stored(page)).token, await page.locator('h1').count()], [target, TOKENS[account], 1], `${target}: same address, still signed in`);
    notes.push(await atThreeWidths(page, shot));
    await context.close();
  }
  return notes.join('');
});

say('');
say('Failures while values are typed: the screens loaded in normal mode, then the mock restarted in error mode underneath');
await startMock();
const ready = [...await prepareConfirmed(), ...await settleAll(['A04'])];
ready.push((await apiCall('PUT', '/api/interviews/A04/outcome', { json: { outcome: 'completed' } })).status, (await apiCall('PUT', '/api/results/A04', { json: { decision: 'pass' } })).status);
const failing = await signedInPage('int-content', '/interviewer/interviews/A04');
const execFailing = await signedInPage('exec', '/executive/results');
await check('TEST-ONLY intercepted answer: the interviewer\'s CV answered 500 shows an error with Retry, never a download; Retry loads it', async () => {
  equal(ready.every((s) => s === 200), true, `preparation through the API: ${ready}`);
  const p = failing.page;
  let downloads = 0;
  p.on('download', () => { downloads += 1; });
  await p.route('**/api/applications/A01/cv', (route) => route.fulfill({
    status: 500, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'TEST-ONLY: The server could not handle the request.', fields: [], details: [] } }),
  }));
  await p.goto(`${APP}/interviewer/interviews/A01`);
  await p.getByText('The CV could not be loaded').waitFor();
  equal([await button(p, 'Download CV').count(), await p.locator('.cv-viewer object').count(), downloads, await p.locator('#outcome-title').count()], [0, 0, 0, 1], 'an error in the CV part only');
  await p.unroute('**/api/applications/A01/cv');
  await p.locator('.cv-viewer').getByRole('button', { name: 'Retry' }).click();
  await p.locator('.cv-viewer object').waitFor();
  await p.goto(`${APP}/interviewer/interviews/A04`);
  await p.locator('#comments').waitFor();
});
await check('a 500 from the assessment, the outcome, a decision and the publication: every value stays, nothing is recorded, no sign-out, no reload', async () => {
  const p = failing.page;
  const e = execFailing.page;
  await p.locator('#comments').fill('Typed before the server failed.');
  await p.locator('#positionFitScore').fill('4');
  await p.locator('#recommendation-fail').check();
  await p.locator('#outcome-note-A04').fill('A note typed before the server failed.');
  await e.locator('#results-title').waitFor();
  for (const page of [p, e]) await mark(page);
  await startMock({ MOCK_MODE: 'error' });

  await button(p, 'Submit Assessment').click();
  await inDialog(p, 'Submit Assessment').click();
  await p.getByText('The assessment was not submitted', { exact: true }).waitFor();
  const assessment = [await p.locator('#comments').inputValue(), await p.locator('#positionFitScore').inputValue(), await p.locator('#recommendation-fail').isChecked(), await button(p, 'Submit Assessment').isEnabled()];
  await button(p, 'Mark A04 as no-show').click();
  await inDialog(p, 'Record no-show').click();
  await p.getByText('The outcome of A04 was not recorded', { exact: true }).waitFor();
  const outcome = [await p.locator('#outcome-note-A04').inputValue(), await button(p, 'Mark A04 as no-show').isEnabled(), (await p.locator('.page-intro .badge').allInnerTexts())[0]];

  await e.getByRole('button', { name: 'Record Fail for A01' }).click();
  await e.getByText('The decision for A01 was not recorded', { exact: true }).waitFor();
  const decision = [await e.locator('#result-A01 .schedule-row-head .badge').innerText()];
  await button(e, 'Publish Results').click();
  await inDialog(e, 'Publish Results').click();
  await e.getByText('The results were not published', { exact: true }).waitFor();
  decision.push(await e.locator('#results-state').innerText(), await button(e, 'Publish Results').isEnabled());

  equal([assessment, outcome, decision], [['Typed before the server failed.', '4', true, true], ['A note typed before the server failed.', true, 'Completed'], ['Final decision: Pass', 'Not published', true]], 'kept, nothing recorded, a retry possible');
  equal([await sameDocument(p), await sameDocument(e), JSON.parse(await stored(p)).token, JSON.parse(await stored(e)).token, new URL(p.url()).pathname, new URL(e.url()).pathname],
    [true, true, TOKENS['int-content'], TOKENS.exec, '/interviewer/interviews/A04', '/executive/results'], 'same pages, still signed in');
  const shots = `${await atThreeWidths(p, 'c10 failures kept')}${await atThreeWidths(e, 'c11 failures kept')}`;
  return shots;
});
for (const s of [failing, execFailing]) await s.context.close();

say('');
say('MOCK_MODE=empty (every list of an answer is []); the confirmed schedule prepared through the API');
await startMock({ MOCK_MODE: 'empty' });
const emptySteps = await prepareConfirmed();
await check('empty: My interviews of a confirmed schedule with no item returned says so; it is not an error', async () => {
  equal(emptySteps, [200, 200, 200, 200, 200, 200], 'preparation');
  const { context, page } = await signedInPage('int-content', '/interviewer/interviews');
  await page.locator('.state-empty').waitFor();
  equal([await page.locator('.state-empty .state-title').innerText(), await page.locator('.my-application').count()], ['No interview is assigned to you', 0], 'empty list');
  const shots = await atThreeWidths(page, 'c10 empty mode');
  await page.goto(`${APP}/interviewer/interviews/A01`);
  await page.locator('#outcome-title').waitFor();
  equal(await page.locator('h1').innerText(), 'Nguyễn Trần Bảo Anh', 'the interview itself is one object, shown as it is');
  await context.close();
  return shots;
});
await check('empty: a confirmed result without items is not taken for decisions ready to publish; zero counts, nothing to decide or publish', async () => {
  const api = (await apiCall('GET', '/api/results')).body;
  equal([Boolean(api.scheduleConfirmedAt), api.items, api.blockers, api.warnings], [true, [], [], []], 'the API in empty mode');
  const { context, page } = await signedInPage('exec', '/executive/results');
  await page.locator('.state-empty', { hasText: 'No results to decide in this answer' }).waitFor();
  equal(await stats(page), { total: 0, decided: 0, undecided: 0, pass: 0, fail: 0, pending: 0, assessed: 0, missing: 0, absent: 0 }, 'zero counts');
  equal([await page.locator('.result-row').count(), await button(page, 'Publish Results').isDisabled(), await page.locator('#publish-note').innerText()],
    [0, true, 'The answer lists no result to publish (see above).'], 'nothing to publish');
  const blockers = await page.locator('section[aria-labelledby="blockers-title"]').innerText();
  expect(blockers.includes('nothing here says what would stop publication') && !blockers.includes('Nothing blocks publication'), `no claim that nothing blocks: ${blockers}`);
  const shots = await atThreeWidths(page, 'c11 empty mode');
  await context.close();
  return shots;
});
await check('empty: Notifications with no item returned', async () => {
  const { context, page } = await signedInPage('studentA', '/applicant/notifications');
  await page.locator('.state-empty').waitFor();
  equal(await page.locator('.state-empty .state-title').innerText(), 'No notifications', 'empty');
  await context.close();
});
await check('nothing was changed by the screens in empty mode: only the preparation and the sign-ins', async () => {
  const changes = mutationLines().filter((line) => !line.startsWith('POST /api/auth/login'));
  equal(changes, ['PATCH /api/applications/A01 200', 'PATCH /api/applications/A02 200', 'POST /api/schedule/generate 200', 'PUT /api/schedule/draft 200', 'POST /api/campaign/close-applications 200', 'POST /api/schedule/confirm 200'], 'mutations');
});

say('');
say('Requests that changed something in the last mock run, as it logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c10-c11-modes.txt');
