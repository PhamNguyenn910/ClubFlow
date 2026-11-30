// Optional browser check of two corrections made in the phase of C8 and C9 (see README.md):
//  - Application Review: Save note on a shortlisted application keeps a message typed for a later
//    rejection; only a Shortlist Candidate that was sent removes the message.
//  - Answers kept with what they were asked for (useApiData): a new query of Application Review or
//    another application of My applications never shows the answer of the previous one, also when
//    answers arrive late or out of order; a refresh of the same query keeps its rows, marked as
//    updating. The third correction (the application form after an account correction) is in
//    c5-identity.mjs.
import { APP, apiCall, check, equal, expect, finish, say, sentDuring, signedInPage, startApp, startMock } from './lib.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const rowIds = (page) => page.locator('.review-row-id').allInnerTexts();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const settled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy');
});
/** TEST-ONLY delay: GET /api/applications with this status is held back `ms`, its answer unchanged. */
async function holdStatus(page, status, ms) {
  await page.route('**/api/applications?*', async (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === 'GET' && url.searchParams.get('status') === status) await sleep(ms);
    await route.continue().catch(() => {}); // a request the screen cancelled meanwhile
  });
}

say(`Corrections of Application Review and of answers kept with their query. App: ${APP}; mock API (default fixture) started by this script. ${new Date().toISOString()}`);
await startMock();
await startApp();
const { context, page } = await signedInPage('exec', '/executive/applications/A03');
await page.locator('#internalNote').waitFor();
await settled(page);

say('');
say('Save note and the message for the applicant');
await check('Save note on a shortlisted application sends only the note and keeps the message typed for a later rejection', async () => {
  equal((await apiCall('GET', '/api/applications/A03')).body.screening.status, 'shortlisted', 'A03 before');
  await page.locator('#screeningMessage').fill('Typed for a possible rejection, not sent yet.');
  await page.locator('#internalNote').fill('Portfolio checked; note saved while a message is typed.');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save note').click();
    await page.getByText('Internal note saved').waitFor();
  });
  equal(sent.map((r) => [r.method, r.path, r.body]), [['PATCH', '/api/applications/A03', { internalNote: 'Portfolio checked; note saved while a message is typed.' }]], 'request');
  equal([await page.locator('#internalNote').inputValue(), await page.locator('#screeningMessage').inputValue()],
    ['Portfolio checked; note saved while a message is typed.', 'Typed for a possible rejection, not sent yet.'], 'the boxes after the save');
  const saved = (await apiCall('GET', '/api/applications/A03')).body.screening;
  equal([saved.status, saved.internalNote, saved.message], ['shortlisted', 'Portfolio checked; note saved while a message is typed.', null], 'stored');
});
await check('the unsaved message stays for the rest of the visit: it comes back when A03 is opened again', async () => {
  await page.locator('#row-A04').click();
  await page.locator('.drawer #drawer-title:has-text("Application A04")').waitFor();
  await page.locator('#row-A03').click();
  await page.locator('.drawer #drawer-title:has-text("Application A03")').waitFor();
  await page.locator('#screeningMessage').waitFor();
  equal(await page.locator('#screeningMessage').inputValue(), 'Typed for a possible rejection, not sent yet.', 'A03 again');
});
await check('a Shortlist Candidate that was sent still asks first and then removes the message (A01, submitted)', async () => {
  await page.locator('#row-A01').click();
  await page.locator('.drawer #drawer-title:has-text("Application A01")').waitFor();
  await page.locator('#screeningMessage').fill('A message that shortlisting removes.');
  await button(page, 'Shortlist Candidate').click();
  await page.locator('dialog[open]').getByText('is removed').waitFor();
  const sent = await sentDuring(page, async () => {
    await inDialog(page, 'Shortlist Candidate').click();
    await page.getByText('Application shortlisted').waitFor();
    await settled(page);
  });
  equal(sent[0].body, { screeningStatus: 'shortlisted' }, 'body');
  equal(await page.locator('#screeningMessage').inputValue(), '', 'the message after Shortlist Candidate');
});

say('');
say('Answers kept with the query or the application they were asked for');
await check('TEST-ONLY delay: a new status filter shows its own loading state, never the rows of the previous query, until its answer arrives', async () => {
  await page.goto(`${APP}/executive/applications`);
  await page.locator('.review-row').first().waitFor();
  await settled(page);
  const before = await rowIds(page);
  await holdStatus(page, 'rejected', 1500);
  await page.locator('#status').selectOption('rejected');
  await page.waitForURL('**/executive/applications?status=rejected');
  await sleep(400); // the answer is held back for 1.5 s
  const during = { rows: await rowIds(page), loading: await page.getByText('Loading the applications…').count(), url: new URL(page.url()).search };
  await settled(page);
  await page.locator('.review-row').first().waitFor();
  const after = await rowIds(page);
  await page.unroute('**/api/applications?*');
  equal(before, ['A01', 'A02', 'A03', 'A04', 'A05'], 'before');
  equal(during, { rows: [], loading: 1, url: '?status=rejected' }, 'while the answer for ?status=rejected is out');
  equal(after, ['A07', 'A08'], 'after');
});
await check('TEST-ONLY delay: a refresh of the same query after a decision keeps its rows on the screen, marked as updating', async () => {
  await page.locator('#row-A07').click();
  await page.locator('#internalNote').waitFor();
  await holdStatus(page, 'rejected', 1500);
  await button(page, 'Shortlist Candidate').click();
  await inDialog(page, 'Shortlist Candidate').click();
  await page.getByText('Application shortlisted').waitFor();
  await sleep(300);
  const during = { rows: await rowIds(page), updating: await page.getByText('Updating the list…').count(), refreshing: await page.locator('.review-list.is-refreshing').count() };
  await settled(page);
  await page.unroute('**/api/applications?*');
  equal(during, { rows: ['A07', 'A08'], updating: 1, refreshing: 1 }, 'during the refresh');
  equal(await rowIds(page), ['A08'], 'after: A07 is no longer rejected');
});
await check('TEST-ONLY delay: an earlier query that answers after a later one never replaces it; the earlier request is cancelled', async () => {
  await page.goto(`${APP}/executive/applications`);
  await page.locator('.review-row').first().waitFor();
  await settled(page);
  await holdStatus(page, 'submitted', 1500);
  await page.locator('#status').selectOption('submitted');
  await page.waitForURL('**/executive/applications?status=submitted');
  await page.locator('#status').selectOption('shortlisted');
  await page.waitForURL('**/executive/applications?status=shortlisted');
  await settled(page);
  await page.locator('.review-row').first().waitFor();
  const first = await rowIds(page);
  await sleep(2000); // the held-back answer for ?status=submitted would have arrived by now
  const later = await rowIds(page);
  await page.unroute('**/api/applications?*');
  const expected = (await apiCall('GET', '/api/applications?status=shortlisted')).body.items.map((item) => item.id);
  equal([first, later], [expected, expected], 'the rows of ?status=shortlisted, before and after the late answer');
  expect(!later.includes('A02'), 'A02 (submitted) is not in the shortlisted rows');
});
await context.close();

await check('TEST-ONLY delay: My applications, Back and Forward faster than the answers: no screen ever shows another application than its address', async () => {
  const student = await signedInPage('studentA', '/applicant/applications');
  const p = student.page;
  await p.locator('a[href="/applicant/applications/A01"]').click();
  await p.locator('.eyebrow:has-text("Application A01")').waitFor();
  // the list again as a new entry of the history, so that the history is: list, A01, list, A02
  await p.locator('nav a[href="/applicant/applications"]').first().click();
  await p.locator('a[href="/applicant/applications/A02"]').click();
  await p.locator('.eyebrow:has-text("Application A02")').waitFor();
  // Every change of the page is recorded with the address it happened under.
  await p.evaluate(() => {
    window.__records = [];
    const record = () => window.__records.push({ path: location.pathname, eyebrow: (document.querySelector('.page-intro .eyebrow') || {}).textContent || '' });
    new MutationObserver(record).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  await p.route('**/api/my/applications/A01', async (route) => {
    await sleep(1500);
    await route.continue().catch(() => {});
  });
  await p.evaluate(() => history.go(-2)); // to A01, whose answer is held back
  await p.waitForURL('**/applicant/applications/A01');
  await sleep(300);
  const duringA01 = await p.locator('.page-intro .eyebrow').textContent();
  await p.evaluate(() => history.go(2)); // forward to A02 before A01 has answered
  await p.waitForURL('**/applicant/applications/A02');
  await p.locator('.eyebrow:has-text("Application A02")').waitFor();
  await sleep(2000); // A01's answer, had it not been cancelled and ignored, would have arrived
  const records = await p.evaluate(() => window.__records);
  const wrong = records.filter((r) => /^Application (A\d+)$/.test(r.eyebrow) && !r.path.endsWith(`/${r.eyebrow.slice('Application '.length)}`));
  equal([duringA01, wrong, await p.locator('.page-intro .eyebrow').textContent(), await p.locator('h1').innerText()],
    ['Step C6', [], 'Application A02', 'Communications Officer'], 'while A01 loads, the wrong-address records, and the end');
  await student.context.close();
  return `${records.length} changes of the page recorded`;
});
await finish('c5-c7-corrections.txt');
