// PA#6, feedback on PA#3: "On the application review screen the campaign and the list each have
// their own Retry, so after a failure the user must click twice."
//
// Application Review loads the published campaign and the list with two requests. These checks
// say what one press of Retry does when one of them, both of them, or the open application as well
// could not be loaded. See README.md beside this file.
//
// Real outages: the Express server of this run (default dataset, on PostgreSQL) is stopped and
// started again, and nothing is intercepted. The checks named TEST-ONLY need one of two requests
// to fail, or an answer to be late: they answer that one request with a 500, or hold it back,
// inside the browser (page.route). The application holds nothing for these checks.
import { startPa6 } from './real-backend.mjs';

const pa6 = await startPa6({ dataset: 'default' });
const { lib, APP, read } = pa6;
const { check, equal, expect, finish, mark, sameDocument, say, sentDuring, signedInPage } = lib;

const LIST = '**/api/applications?*';
const CAMPAIGN = '**/api/campaign';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const retry = (scope) => scope.getByRole('button', { name: 'Retry', exact: true });
const gets = (sent) => sent.map((r) => `${r.method} ${r.path}`).sort();
const rowIds = (page) => page.locator('.review-row-id').allInnerTexts();
const signedIn = (page) => page.evaluate(() => localStorage.getItem('clubflow.session') !== null);
const settled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy') && !document.querySelector('.drawer .spinner');
});
/** What the screen says it could not load, and how many Retry buttons it offers. */
const failures = async (page) => ({
  campaign: await page.getByText('The published campaign could not be loaded', { exact: true }).count(),
  list: await page.getByText('The applications could not be loaded', { exact: true }).count(),
  application: await page.getByText('The application could not be loaded', { exact: true }).count(),
  retry: await retry(page.locator('main')).count(),
});
const NONE = { campaign: 0, list: 0, application: 0, retry: 0 };
/** The controls as the person sees them. */
const controls = async (page) => [await page.locator('#q').inputValue(), await page.locator('#status').inputValue(),
  await page.locator('#positionId').inputValue(), await page.locator('#sort').inputValue(), await page.locator('#pageSize').inputValue()];
/** TEST-ONLY: the next `times` answers of a request are a 500 of the API's own shape. */
async function failNext(page, pattern, times = 1) {
  let left = times;
  await page.route(pattern, (route) => {
    if (left <= 0) return route.continue();
    left -= 1;
    return route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'TEST-ONLY failure.', fields: [], details: [] } }) });
  });
}
/** TEST-ONLY: holds a request back until release() is called. The answer is not changed. */
async function hold(page, pattern) {
  let release;
  const released = new Promise((resolve) => { release = resolve; });
  await page.route(pattern, async (route) => {
    await released;
    await route.continue().catch(() => {}); // cancelled meanwhile by the screen
  });
  return release;
}
/** The review screen on an address, loaded while the server is away: everything on it has failed. */
async function openDuringOutage(page, address, title) {
  await page.goto(`${APP}/executive/applications`);
  await page.locator('.review-row').first().waitFor();
  await pa6.goDown();
  await page.goto(APP + address);
  await page.getByText(title, { exact: true }).waitFor();
  await page.getByText('The published campaign could not be loaded', { exact: true }).waitFor();
  await settled(page);
  await mark(page);
}

/** A check that leaves nothing behind for the next one, also when it fails: the server is there and no request is held. */
const scenario = (name, fn) => check(name, async () => {
  try {
    return await fn();
  } finally {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await pa6.comeBack();
  }
});

say('PA#6: Retry on Application Review. Real back end: Express (server/src/start.js) on PostgreSQL, default dataset, in a schema of this run.');
say(`App: ${APP} (client/dist behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);
const { page } = await signedInPage('exec', '/executive/applications');
page.setDefaultTimeout(8000);
await page.locator('.review-row').first().waitFor();

say('');
say('The server is stopped and started again (nothing is intercepted)');
await scenario('RETRY-01 the campaign and the list have both failed: the screen offers one Retry, and one press loads both, each with one request; the filter, the order and the page size stay', async () => {
  const address = '/executive/applications?status=submitted&positionId=pos-content&sort=-applicantName&pageSize=10';
  await openDuringOutage(page, address, 'The applications could not be loaded');
  const before = await failures(page);
  await pa6.comeBack();
  const sent = await sentDuring(page, async () => {
    await retry(page.locator('.review-results')).click();
    await page.locator('.review-row').first().waitFor();
    await sleep(800); // anything sent by itself afterwards would be counted
  });
  equal([before, await failures(page)], [{ campaign: 1, list: 1, application: 0, retry: 1 }, NONE], 'failures on the screen, before and after one press');
  equal(gets(sent), ['GET /api/applications', 'GET /api/campaign'], 'requests of one press');
  equal([page.url().slice(APP.length), await controls(page), await sameDocument(page)], [address, ['', 'submitted', 'pos-content', '-applicantName', '10'], true], 'the query of the list');
  const expected = (await read('/api/applications?status=submitted&positionId=pos-content&sort=-applicantName&page=1&pageSize=10')).body.items.map((a) => a.id);
  equal(await rowIds(page), expected, 'the rows');
  equal(await page.locator('#positionId option').count(), 5, 'the positions of the filter are there again');
});
await scenario('RETRY-02 pressed while the server is still away: one request each, the failure is shown again, nothing is sent by itself in the next 3 seconds, and the Executive stays signed in', async () => {
  await openDuringOutage(page, '/executive/applications?pageSize=10', 'The applications could not be loaded');
  const sent = await sentDuring(page, async () => {
    await retry(page.locator('.review-results')).click();
    await sleep(3000);
  });
  equal(gets(sent), ['GET /api/applications', 'GET /api/campaign'], 'requests of one press in 3 s');
  equal([await failures(page), await signedIn(page), page.url().slice(APP.length)], [{ campaign: 1, list: 1, application: 0, retry: 1 }, true, '/executive/applications?pageSize=10'], 'the screen');
  await pa6.comeBack();
  await retry(page.locator('.review-results')).click();
  await page.locator('.review-row').first().waitFor();
  await settled(page);
  equal(await failures(page), NONE, 'after the server is back');
});
for (const [from, where] of [['.review-results', 'the list'], ['.drawer', 'the drawer']]) {
  await scenario(`RETRY-03 an application was open too: one press of Retry in ${where} loads the campaign, the list and the application`, async () => {
    await openDuringOutage(page, '/executive/applications/A01?status=submitted', 'The application could not be loaded');
    equal(await failures(page), { campaign: 1, list: 1, application: 1, retry: 2 }, 'failures on the screen before');
    await pa6.comeBack();
    const sent = await sentDuring(page, async () => {
      await retry(page.locator(from)).click();
      await page.locator('#internalNote').waitFor();
      await page.locator('.review-row').first().waitFor();
      await sleep(800);
    });
    equal(gets(sent), ['GET /api/applications', 'GET /api/applications/A01', 'GET /api/applications/A01/cv', 'GET /api/campaign'], 'requests of one press');
    equal([await failures(page), await page.locator('#internalNote').isEnabled(), page.url().slice(APP.length)], [NONE, true, '/executive/applications/A01?status=submitted'], 'after one press');
  });
}
await scenario('RETRY-04 the list alone fails, in the middle of a visit: its Retry asks for the list only; the campaign, the open application and a note that is not saved yet stay', async () => {
  await page.goto(`${APP}/executive/applications/A02`);
  await page.locator('#internalNote').waitFor();
  await settled(page);
  await page.locator('#internalNote').fill('Typed before the server went away.');
  await pa6.goDown();
  await page.locator('#status').selectOption('submitted');
  await page.getByText('The applications could not be loaded', { exact: true }).waitFor();
  const before = await failures(page);
  await pa6.comeBack();
  const sent = await sentDuring(page, async () => {
    await retry(page.locator('.review-results')).click();
    await page.locator('.review-row').first().waitFor();
    await sleep(500);
  });
  equal([before, await failures(page)], [{ campaign: 0, list: 1, application: 0, retry: 1 }, NONE], 'failures before and after');
  equal(gets(sent), ['GET /api/applications'], 'requests of one press');
  equal([await page.locator('#internalNote').inputValue(), new URL(page.url()).search], ['Typed before the server went away.', '?status=submitted'], 'the note and the filter');
});

say('');
say('One request made to fail, or held back, inside the browser');
await scenario('RETRY-05 TEST-ONLY the campaign alone fails: its Retry asks for the campaign only; the list stays on the screen', async () => {
  await failNext(page, CAMPAIGN);
  await page.goto(`${APP}/executive/applications?pageSize=10`);
  await page.getByText('The published campaign could not be loaded', { exact: true }).waitFor();
  await page.locator('.review-row').first().waitFor();
  const rows = await rowIds(page);
  const before = await failures(page);
  const sent = await sentDuring(page, async () => {
    await retry(page.locator('main')).click();
    await page.getByText('The published campaign could not be loaded', { exact: true }).waitFor({ state: 'detached' });
    await sleep(500);
  });
  equal([before, await failures(page)], [{ campaign: 1, list: 0, application: 0, retry: 1 }, NONE], 'failures before and after');
  equal([gets(sent), await rowIds(page)], [['GET /api/campaign'], rows], 'requests of one press, and the rows');
});
for (const [stays, recovers, still, only] of [
  [CAMPAIGN, 'the list', { campaign: 1, list: 0, application: 0, retry: 1 }, 'GET /api/campaign'],
  [LIST, 'the campaign', { campaign: 0, list: 1, application: 0, retry: 1 }, 'GET /api/applications'],
]) {
  await scenario(`RETRY-06 TEST-ONLY after one press ${recovers} is there and the other request fails again: one Retry is left, and it asks only for what is missing`, async () => {
    await failNext(page, stays, 2);
    await failNext(page, stays === LIST ? CAMPAIGN : LIST, 1);
    await page.goto(`${APP}/executive/applications?sort=applicantName`);
    await page.getByText('The applications could not be loaded', { exact: true }).waitFor();
    await page.getByText('The published campaign could not be loaded', { exact: true }).waitFor();
    const first = await sentDuring(page, async () => {
      await retry(page.locator('.review-results')).click();
      await sleep(700);
    });
    const between = await failures(page);
    const second = await sentDuring(page, async () => {
      await retry(page.locator('main')).click();
      await sleep(700);
    });
    equal([gets(first), between], [['GET /api/applications', 'GET /api/campaign'], still], 'the first press');
    equal([gets(second), await failures(page)], [[only], NONE], 'the second press');
    equal([(await rowIds(page)).length, new URL(page.url()).search], [5, '?sort=applicantName'], 'the list and its order');
  });
}
await scenario('RETRY-07 TEST-ONLY pressed twice, and pressed again while a request of the first press is still out: no request is sent a second time', async () => {
  await failNext(page, CAMPAIGN);
  await failNext(page, LIST, 2);
  await page.goto(`${APP}/executive/applications`);
  await page.getByText('The applications could not be loaded', { exact: true }).waitFor();
  await page.getByText('The published campaign could not be loaded', { exact: true }).waitFor();
  const release = await hold(page, CAMPAIGN); // the campaign is slow, the list fails again at once
  const first = await sentDuring(page, async () => {
    await retry(page.locator('.review-results')).evaluate((b) => { b.click(); b.click(); });
    await page.waitForFunction(() => document.querySelector('.review-results .state-error'));
    await sleep(300);
  });
  const second = await sentDuring(page, async () => {
    await retry(page.locator('.review-results')).click();
    await page.locator('.review-row').first().waitFor();
    await sleep(300);
  });
  release();
  await page.waitForFunction(() => document.querySelectorAll('#positionId option').length === 5);
  equal([gets(first), gets(second)], [['GET /api/applications', 'GET /api/campaign'], ['GET /api/applications']], 'requests of the double press, and of the press while the campaign was out');
  equal(await failures(page), NONE, 'at the end');
});
await scenario('RETRY-08 TEST-ONLY the Executive leaves while Retry is out: they stay where they went, and the requests are cancelled', async () => {
  await failNext(page, CAMPAIGN);
  await failNext(page, LIST);
  await page.goto(`${APP}/executive/applications`);
  await page.getByText('The applications could not be loaded', { exact: true }).waitFor();
  await page.getByText('The published campaign could not be loaded', { exact: true }).waitFor();
  const releases = [await hold(page, CAMPAIGN), await hold(page, LIST)];
  const cancelled = [];
  const listener = (request) => cancelled.push(new URL(request.url()).pathname);
  page.on('requestfailed', listener);
  await retry(page.locator('.review-results')).click();
  await sleep(200);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home', exact: true }).click();
  await page.waitForURL('**/executive');
  await sleep(300);
  for (const release of releases) release();
  await sleep(700);
  page.off('requestfailed', listener);
  equal([cancelled.sort(), new URL(page.url()).pathname, await page.locator('h1').count()], [['/api/applications', '/api/campaign'], '/executive', 1], 'cancelled requests and the screen');
});
await scenario('RETRY-09 TEST-ONLY the filter is changed while Retry is out: the late answer never replaces the list of the new filter', async () => {
  await failNext(page, LIST);
  await page.goto(`${APP}/executive/applications?status=submitted`);
  await page.getByText('The applications could not be loaded', { exact: true }).waitFor();
  const release = await hold(page, '**/api/applications?status=submitted*');
  await retry(page.locator('.review-results')).click();
  await sleep(200);
  await page.locator('#status').selectOption('rejected');
  await page.locator('.review-row').first().waitFor();
  const first = await rowIds(page);
  release();
  await sleep(700);
  const later = await rowIds(page);
  const expected = (await read('/api/applications?status=rejected')).body.items.map((a) => a.id);
  equal([first, later, new URL(page.url()).search], [expected, expected, '?status=rejected'], 'rows of the new filter, before and after the late answer');
  expect(expected.length > 0, 'the default dataset has rejected applications');
});

if (pa6.interrupted()) await pa6.never;
await page.context().close();
await pa6.stop();
await finish('review-retry.txt');
