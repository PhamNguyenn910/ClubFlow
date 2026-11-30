// Optional browser check of C7 (Application Review) with the default fixture: the statistics, the
// search, filters, order and pages kept in the address, the drawer as a child route, the CV from
// memory, notes and decisions, the CSV export, and screening after the schedule is confirmed.
// See README.md beside this file.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  APP, REPO, TOKENS, apiCall, atThreeWidths, check, checkBrowserRequests, equal, errorOf, expect, finish, focused, mark,
  mutationLines, sameDocument, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const sha = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const cvHash = (id) => sha(fs.readFileSync(path.join(REPO, `mock/data/cv/${id}-CV.pdf`)));
const rowIds = (page) => page.locator('.review-row-id').allInnerTexts();
const stats = (page) => page.locator('[data-stat]').evaluateAll((list) => list.map((dd) => [dd.dataset.stat, Number(dd.textContent)]));
const search = (page) => new URL(page.url()).search;
/** Waits until the list has answered (no request out, nothing marked as updating). */
const settled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy');
});
/**
 * Runs `action` and waits for the answer to the list request it causes, then for the list to
 * show it. Waiting for the address alone is not enough: the request starts after React has
 * rendered the new address.
 */
async function listAfter(page, action) {
  const answered = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/applications' && response.request().method() === 'GET');
  await action();
  await answered;
  await settled(page);
}
/** The ids of GET /api/applications for these parameters. */
async function apiIds(params) {
  const answer = await apiCall('GET', `/api/applications?${new URLSearchParams(params)}`);
  return answer.body.items.map((item) => item.id);
}
/** The SHA-256 of the PDF the viewer shows, read from its blob: address in the page. */
const shownCv = (page) => page.locator('.cv-viewer object').evaluate(async (object) => {
  const bytes = new Uint8Array(await (await fetch(object.data)).arrayBuffer());
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return { url: object.data, hash: [...hash].map((b) => b.toString(16).padStart(2, '0')).join('') };
});
const status = async (id) => (await apiCall('GET', `/api/applications/${id}`)).body.screening;

say(`C7 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
const { context, page } = await signedInPage('exec', '/executive/applications');
await page.locator('.review-row').first().waitFor();

say('');
say('The list');
await check('1 the five statistics are the API\'s counts of the whole campaign; title and h1', async () => {
  const api = (await apiCall('GET', '/api/applications')).body.stats;
  equal(await stats(page), api.map((s) => [s.key, s.count]), 'statistics');
  equal(await stats(page), [['applications', 8], ['applicants', 7], ['submitted', 2], ['shortlisted', 4], ['rejected', 2]], 'the fresh fixture');
  equal([await page.locator('h1').innerText(), await page.title()], ['Application Review', 'Application Review | ClubFlow'], 'h1 and title');
  return atThreeWidths(page, 'c7 review list');
});
await check('2 search, with or without Vietnamese diacritics, by name or by student ID: one request after typing, statistics unchanged', async () => {
  const sent = await sentDuring(page, async () => {
    await listAfter(page, () => page.locator('#q').pressSequentially('bao anh', { delay: 40 }));
    await page.waitForTimeout(500);
  });
  equal([await rowIds(page), await apiIds({ q: 'bao anh' }), search(page)], [['A01', 'A02'], ['A01', 'A02'], '?q=bao+anh'], 'bao anh');
  equal(kinds(sent), ['GET /api/applications'], 'requests while typing');
  equal((await stats(page))[0], ['applications', 8], 'statistics while filtered');
  await listAfter(page, () => page.locator('#q').fill('Bảo Anh'));
  equal(await rowIds(page), ['A01', 'A02'], 'Bảo Anh');
  await listAfter(page, async () => {
    await page.locator('#q').fill('S241129');
    await page.locator('#q').press('Enter'); // Enter sends at once
  });
  equal(await rowIds(page), ['A03'], 'student ID');
  expect((await page.locator('.review-results [role="status"]').innerText()).startsWith('1 application matches the search and filters'), 'the result count');
  await listAfter(page, () => page.locator('#q').fill(''));
});
await check('3 status filter: the three statuses and All', async () => {
  equal(await page.locator('#status option').evaluateAll((l) => l.map((o) => o.value)), ['', 'submitted', 'shortlisted', 'rejected'], 'options');
  for (const [value, expected] of [['shortlisted', ['A03', 'A04', 'A05', 'A06']], ['rejected', ['A07', 'A08']], ['submitted', ['A01', 'A02']]]) {
    await listAfter(page, () => page.locator('#status').selectOption(value));
    equal([await rowIds(page), search(page)], [expected, `?status=${value}`], value);
  }
  await listAfter(page, () => page.locator('#status').selectOption(''));
});
await check('4 position filter: the options are the published positions; Content Writer gives A01, A04, A07', async () => {
  const campaign = (await apiCall('GET', '/api/campaign', { token: null })).body;
  equal(await page.locator('#positionId option').evaluateAll((l) => l.map((o) => o.value)), ['', ...campaign.positions.map((p) => p.id)], 'options');
  await listAfter(page, () => page.locator('#positionId').selectOption('pos-content'));
  equal([await rowIds(page), await apiIds({ positionId: 'pos-content' }), search(page)], [['A01', 'A04', 'A07'], ['A01', 'A04', 'A07'], '?positionId=pos-content'], 'Content Writer');
  await listAfter(page, () => page.locator('#positionId').selectOption(''));
});
await check('5 the four orders give the API\'s order', async () => {
  const seen = [];
  for (const sort of ['-submittedAt', 'applicantName', '-applicantName', 'submittedAt']) {
    await listAfter(page, () => page.locator('#sort').selectOption(sort));
    equal(await rowIds(page), await apiIds({ sort }), sort);
    seen.push(`${sort}: ${(await rowIds(page)).join(' ')}`);
  }
  return seen.join('; ');
});
await check('6 pages: Next, a page number, the page size; a page past the last and invalid values in the address are corrected', async () => {
  await listAfter(page, () => page.locator('.pagination').getByRole('link', { name: 'Next page' }).click());
  equal([await rowIds(page), search(page)], [['A06', 'A07', 'A08'], '?page=2'], 'page 2');
  expect((await page.locator('.review-results [role="status"]').innerText()).includes('Showing 6–8, page 2 of 2'), 'the result count of page 2');
  await listAfter(page, () => page.locator('.pagination').getByRole('link', { name: 'Page 1' }).click());
  equal(await rowIds(page), ['A01', 'A02', 'A03', 'A04', 'A05'], 'page 1');
  await listAfter(page, () => page.locator('#pageSize').selectOption('10'));
  equal([(await rowIds(page)).length, await page.locator('.pagination').count(), search(page)], [8, 0, '?pageSize=10'], 'page size 10');
  await page.goto(`${APP}/executive/applications?page=9`);
  await page.getByText('Page 9 has no applications, so page 2 is shown.').waitFor();
  await settled(page);
  equal([search(page), await rowIds(page)], ['?page=2', ['A06', 'A07', 'A08']], 'past the last page');
  const sent = await sentDuring(page, async () => {
    await page.goto(`${APP}/executive/applications?status=archived&page=0&pageSize=500&sort=sideways&extra=1`);
    await settled(page);
    await page.waitForTimeout(300);
  });
  const lists = sent.filter((r) => r.path === '/api/applications');
  equal([search(page), lists.length, lists[0].search], ['', 1, '?sort=submittedAt&page=1&pageSize=5'], 'invalid values');
});
await check('7 TEST-ONLY delay: a slow answer to an earlier search never replaces the answer to the later one; the earlier request is cancelled', async () => {
  const failed = [];
  page.on('requestfailed', (request) => { if (request.url().includes('q=ngoc')) failed.push(request.failure() && request.failure().errorText); });
  await page.route(/\/api\/applications\?.*q=ngoc/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500)); // TEST-ONLY: the request is held back, its answer is not changed
    await route.continue().catch(() => {});
  });
  await page.locator('#q').fill('ngoc');
  await page.waitForURL(/q=ngoc/);
  await page.waitForTimeout(200);
  await page.locator('#q').fill('khanh');
  await page.waitForURL(/q=khanh/);
  await settled(page);
  const later = await apiIds({ q: 'khanh' });
  equal(await rowIds(page), later, 'after the later search');
  await page.waitForTimeout(2000);
  equal([await rowIds(page), await page.locator('#q').inputValue()], [later, 'khanh'], 'two seconds later');
  await page.unroute(/\/api\/applications\?.*q=ngoc/);
  await listAfter(page, () => page.locator('#q').fill(''));
  return `khanh: ${later.join(' ')}; the ngoc request: ${failed.join(', ') || 'not reported as failed'}`;
});

say('');
say('The drawer');
await check('8 a row opens its application in the drawer beside the list: the list stays, the focus moves to the drawer\'s heading', async () => {
  const before = await rowIds(page);
  await mark(page);
  const sent = await sentDuring(page, async () => {
    await page.locator('#row-A01').click();
    await page.locator('#internalNote').waitFor();
    await page.locator('.cv-viewer object').waitFor();
  });
  equal([new URL(page.url()).pathname, await rowIds(page), await focused(page), await page.locator('#row-A01').getAttribute('aria-current'), await sameDocument(page)],
    ['/executive/applications/A01', before, 'drawer-title', 'true', true], 'drawer');
  equal(kinds(sent).sort(), ['GET /api/applications/A01', 'GET /api/applications/A01/cv'], 'requests: the detail and its CV, not the list');
  equal([await page.locator('h1').count(), await page.locator('#drawer-title').innerText()], [1, 'Application A01\nNguyễn Trần Bảo Anh'], 'headings');
  const list = await page.locator('.review-results').boundingBox();
  const drawer = await page.locator('.drawer').boundingBox();
  expect(drawer.x >= list.x + list.width && list.width >= 320, `not side by side at 1280 px: list ${JSON.stringify(list)}, drawer ${JSON.stringify(drawer)}`);
  const sizes = await atThreeWidths(page, 'c7 drawer A01');
  await page.setViewportSize({ width: 360, height: 800 });
  const narrowList = await page.locator('.review-results').boundingBox();
  const narrowDrawer = await page.locator('.drawer').boundingBox();
  await page.setViewportSize({ width: 1280, height: 900 });
  expect(narrowDrawer.y >= narrowList.y + narrowList.height, 'at 360 px the drawer does not follow the list');
  return `list ${Math.round(list.width)} px, drawer ${Math.round(drawer.width)} px beside it at 1280; below the list at 360${sizes}`;
});
await check('9 the address of an application opens it directly, even when it does not match the filters of the list', async () => {
  const other = await context.newPage();
  await other.goto(`${APP}/executive/applications/A02?status=shortlisted`);
  await other.locator('#internalNote').waitFor();
  await other.locator('.review-row').first().waitFor();
  equal([await other.locator('#drawer-title').innerText(), await rowIds(other), await other.locator('#status').inputValue()],
    ['Application A02\nNguyễn Trần Bảo Anh', ['A03', 'A04', 'A05', 'A06'], 'shortlisted'], 'direct');
  await other.close();
});
await check('10 closing the drawer keeps the search, both filters, the order, the page and the page size, and returns the focus to the row', async () => {
  const notes = [];
  // all six values cannot match rows at once in this fixture: two addresses cover them
  for (const address of ['?q=a&status=submitted&positionId=pos-content&sort=-applicantName&pageSize=10', '?q=a&sort=-applicantName&page=2']) {
    await page.goto(`${APP}/executive/applications${address}`);
    await settled(page);
    const before = { search: search(page), rows: await rowIds(page) };
    equal(before.search, address, 'the address is kept as it is');
    expect(before.rows.length > 0, `no rows for ${address}`);
    const controls = async () => Promise.all(['q', 'status', 'positionId', 'sort', 'pageSize'].map((id) => page.locator(`#${id}`).inputValue()));
    const values = await controls();
    const id = before.rows[0];
    await page.locator(`#row-${id}`).focus();
    await page.keyboard.press('Enter');
    await page.locator('#internalNote').waitFor();
    equal([await focused(page), search(page)], ['drawer-title', before.search], 'opened with the keyboard');
    await page.getByRole('link', { name: `Close application ${id}` }).click();
    await page.waitForURL((url) => url.pathname === '/executive/applications');
    equal([search(page), await rowIds(page), await controls(), await focused(page), await page.locator('.drawer').count()], [before.search, before.rows, values, `row-${id}`, 0], 'after closing');
    notes.push(`${address}: ${before.rows.join(' ')}`);
  }
  return notes.join('; ');
});
await check('11 Back and Forward move between the list and the applications opened from it', async () => {
  await page.goto(`${APP}/executive/applications?sort=applicantName`);
  await settled(page);
  const rows = await rowIds(page);
  await page.locator(`#row-${rows[0]}`).click();
  await page.locator('#internalNote').waitFor();
  await page.locator(`#row-${rows[1]}`).click();
  await page.waitForURL(`**/executive/applications/${rows[1]}?sort=applicantName`);
  await page.locator('#internalNote').waitFor();
  const steps = [];
  const where = async () => `${new URL(page.url()).pathname}${search(page)} ${await page.locator('.drawer').count() ? (await page.locator('#drawer-title').innerText()).split('\n')[0] : 'no drawer'}`;
  await page.goBack();
  await page.locator(`#drawer-title:has-text("Application ${rows[0]}")`).waitFor();
  steps.push(await where());
  await page.goBack();
  await page.waitForURL((url) => url.pathname === '/executive/applications');
  await page.waitForFunction(() => !document.querySelector('.drawer'));
  steps.push(await where());
  equal([await rowIds(page), await page.locator('#sort').inputValue()], [rows, 'applicantName'], 'the list after Back');
  await page.goForward();
  await page.locator(`#drawer-title:has-text("Application ${rows[0]}")`).waitFor();
  steps.push(await where());
  equal(steps, [`/executive/applications/${rows[0]}?sort=applicantName Application ${rows[0]}`, '/executive/applications?sort=applicantName no drawer', `/executive/applications/${rows[0]}?sort=applicantName Application ${rows[0]}`], 'steps');
  return steps.join(' → ');
});
await check('12 the CV is fetched with the token and shown from memory; Download CV saves the real file', async () => {
  const sent = await sentDuring(page, async () => {
    await page.goto(`${APP}/executive/applications/A01`);
    await page.locator('.cv-viewer object').waitFor();
  });
  const shown = await shownCv(page);
  equal([shown.url.startsWith('blob:http://localhost:4173/'), shown.hash], [true, cvHash('A01')], 'the PDF shown');
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Download CV').click()]);
  equal([download.suggestedFilename(), sha(fs.readFileSync(await download.path()))], ['A01-CV.pdf', cvHash('A01')], 'download');
  const cvRequest = sent.find((r) => r.path.endsWith('/cv'));
  expect(cvRequest && cvRequest.authorization === 'Bearer token-u-exec', 'the CV request had no token');
  const bare = await apiCall('GET', '/api/applications/A01/cv', { token: null });
  equal(bare.status, 401, 'the CV address without the token');
});
await check('13 TEST-ONLY delay: switching from A03 to A04 while A03\'s CV is out shows A04\'s CV only; the old address is freed', async () => {
  const failed = [];
  page.on('requestfailed', (request) => { if (request.url().endsWith('/A03/cv')) failed.push(request.failure() && request.failure().errorText); });
  await page.route('**/api/applications/A03/cv', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500)); // TEST-ONLY: held back, not changed
    await route.continue().catch(() => {});
  });
  await page.goto(`${APP}/executive/applications`);
  await settled(page);
  await page.locator('#row-A03').click();
  await page.getByText('Loading the CV of A03…').waitFor();
  await page.locator('#row-A04').click();
  await page.locator('.cv-viewer[data-application="A04"] object').waitFor();
  const first = await shownCv(page);
  await page.waitForTimeout(2000);
  const later = await shownCv(page);
  equal([first.hash, later.hash, await page.locator('.cv-viewer').getAttribute('data-application'), (await page.locator('#drawer-title').innerText()).split('\n')[0]],
    [cvHash('A04'), cvHash('A04'), 'A04', 'Application A04'], 'only A04');
  await page.unroute('**/api/applications/A03/cv');
  await page.locator('#row-A05').click();
  await page.locator('.cv-viewer[data-application="A05"] object').waitFor();
  const freed = await page.evaluate(async (url) => fetch(url).then(() => 'still readable', () => 'freed'), later.url);
  equal(freed, 'freed', 'the blob: address of A04 after moving to A05');
  return `A03 CV request: ${failed.join(', ') || 'not reported as failed'}`;
});
await check('TEST-ONLY intercepted answer: a CV request answered 500 shows an error with Retry, never a download; Retry loads it', async () => {
  await page.route('**/api/applications/A06/cv', (route) => route.fulfill({
    status: 500, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'TEST-ONLY: The server could not handle the request.', fields: [], details: [] } }),
  }));
  await page.goto(`${APP}/executive/applications?page=2`);
  await settled(page);
  await page.locator('#row-A06').click();
  await page.getByText('The CV could not be loaded').waitFor();
  equal([await button(page, 'Download CV').count(), await page.locator('.cv-viewer object').count(), (await page.locator('#internalNote').count())], [0, 0, 1], 'an error, the rest of the drawer is there');
  await page.unroute('**/api/applications/A06/cv');
  await page.locator('.cv-viewer').getByRole('button', { name: 'Retry' }).click();
  await page.locator('.cv-viewer object').waitFor();
  equal((await shownCv(page)).hash, cvHash('A06'), 'after Retry');
});
await check('an application that does not exist: the drawer says so beside the list', async () => {
  await page.goto(`${APP}/executive/applications/A99`);
  await page.getByText('There is no application A99').waitFor();
  equal([await page.locator('.review-row').count() > 0, await page.locator('h1').count()], [true, 1], 'list and h1');
});

say('');
say('Notes and decisions');
await check('14 Save note sends only the note; the status and the statistics do not change', async () => {
  await page.goto(`${APP}/executive/applications/A01`);
  await page.locator('#internalNote').waitFor();
  await settled(page);
  const before = await stats(page);
  await page.locator('#internalNote').fill('Strong writing sample. Private to the Executive.');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save note').click();
    await page.getByText('Internal note saved').waitFor();
  });
  equal([kinds(sent), sent[0].body], [['PATCH /api/applications/A01'], { internalNote: 'Strong writing sample. Private to the Executive.' }], 'request');
  const now = await status('A01');
  equal([now.status, now.internalNote, await stats(page), await focused(page)], ['submitted', 'Strong writing sample. Private to the Executive.', before, '[data-message]'], 'after');
  return atThreeWidths(page, 'c7 drawer note saved');
});
await check('16 (before 15) a note typed for A02 and not saved is kept while A01 is open, and comes back with A02', async () => {
  await page.locator('#row-A02').click();
  await page.locator('#internalNote').waitFor();
  await page.locator('#internalNote').fill('Draft note for A02, typed and not saved.');
  await page.locator('#row-A01').click();
  await page.locator('.drawer #drawer-title:has-text("Application A01")').waitFor();
  await page.locator('#internalNote').waitFor();
  equal(await page.locator('#internalNote').inputValue(), 'Strong writing sample. Private to the Executive.', 'A01 shows its own note');
  await page.locator('#row-A02').click();
  await page.locator('.drawer #drawer-title:has-text("Application A02")').waitFor();
  await page.locator('#internalNote').waitFor();
  equal([await page.locator('#internalNote').inputValue(), await page.getByText('Note not saved').count()], ['Draft note for A02, typed and not saved.', 1], 'A02 again');
  await page.locator('#row-A01').click();
  await page.locator('.drawer #drawer-title:has-text("Application A01")').waitFor();
  await page.locator('#internalNote').waitFor();
});
await check('15 Shortlist Candidate on A01 changes A01 only; the list and the statistics are read again, the drawer stays', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Shortlist Candidate').click();
    await page.getByText('Application shortlisted').waitFor();
    await settled(page);
  });
  equal(kinds(sent), ['PATCH /api/applications/A01', 'GET /api/applications'], 'requests');
  equal(sent[0].body, { screeningStatus: 'shortlisted' }, 'body');
  equal([(await status('A01')).status, (await status('A02')).status], ['shortlisted', 'submitted'], 'A01 and A02');
  const counted = Object.fromEntries(await stats(page));
  equal([counted.submitted, counted.shortlisted, counted.rejected], [1, 5, 2], 'statistics');
  equal([await page.locator('#row-A01').locator('xpath=..').locator('.badge').innerText(), new URL(page.url()).pathname, await button(page, 'Shortlist Candidate').isDisabled()],
    ['Shortlisted', '/executive/applications/A01', true], 'row and drawer');
});
await check('16 Reject on A02 asks first, sends the status, the message and the unsaved note, and changes A02 only', async () => {
  await page.locator('#row-A02').click();
  await page.locator('.drawer #drawer-title:has-text("Application A02")').waitFor();
  await page.locator('#screeningMessage').fill('Thank you for applying. We could not shortlist this application this time.');
  const cancelled = await sentDuring(page, async () => {
    await button(page, 'Reject').click();
    await page.locator('dialog[open]').getByText('Your message for the applicant is sent with it.').waitFor();
    await inDialog(page, 'Cancel').click();
    await page.waitForTimeout(300);
  });
  equal(cancelled.length, 0, 'Cancel');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Reject').click();
    await inDialog(page, 'Reject').click();
    await page.getByText('Application rejected').waitFor();
    await settled(page);
  });
  equal(sent[0].body, { screeningStatus: 'rejected', screeningMessage: 'Thank you for applying. We could not shortlist this application this time.', internalNote: 'Draft note for A02, typed and not saved.' }, 'body');
  equal([(await status('A02')).status, (await status('A02')).message.startsWith('Thank you'), (await status('A01')).status], ['rejected', true, 'shortlisted'], 'A02 and A01');
  const counted = Object.fromEntries(await stats(page));
  equal([counted.submitted, counted.shortlisted, counted.rejected, counted.applications], [0, 5, 3, 8], 'statistics');
  return atThreeWidths(page, 'c7 drawer rejected');
});
await check('a decision that takes the open application out of the filtered list says so and keeps it open', async () => {
  await page.goto(`${APP}/executive/applications?status=rejected`);
  await settled(page);
  await page.locator('#row-A08').click();
  await page.locator('#internalNote').waitFor();
  await button(page, 'Shortlist Candidate').click();
  await page.locator('dialog[open]').getByText('This replaces the rejection.').waitFor();
  await inDialog(page, 'Shortlist Candidate').click();
  await page.getByText('Application shortlisted').waitFor();
  await settled(page);
  await page.getByText('A08 is now shortlisted and is not on this page of the list as it is searched and filtered. It stays open beside the list.').waitFor();
  equal([await rowIds(page), new URL(page.url()).pathname, (await status('A08')).status], [['A02', 'A07'], '/executive/applications/A08', 'shortlisted'], 'after');
  // back to the fixture's decision, so that the later checks start from the same counts
  await button(page, 'Reject').click();
  await inDialog(page, 'Reject').click();
  await page.getByText('Application rejected').waitFor();
  await settled(page);
});
await check('17–18 the applicant sees each decision on the right application, the message with the rejection, never the internal notes', async () => {
  const student = await signedInPage('studentA', '/applicant/applications');
  await student.page.locator('.my-application').nth(1).waitFor();
  const cards = await student.page.locator('.my-application').allInnerTexts();
  expect(cards[0].includes('A01') && cards[0].includes('Shortlisted') && cards[1].includes('A02') && cards[1].includes('Rejected at CV screening'), `cards: ${cards.join(' | ')}`);
  await student.page.goto(`${APP}/applicant/applications/A02`);
  await student.page.getByText('Message from the club').waitFor();
  const a02 = await student.page.locator('main').innerText();
  await student.page.goto(`${APP}/applicant/applications/A01`);
  await student.page.locator('.cv-viewer object').waitFor();
  const a01 = await student.page.locator('main').innerText();
  expect(a02.includes('Thank you for applying. We could not shortlist this application this time.') && !a01.includes('Message from the club'), 'the message is not where it belongs');
  for (const text of [a01, a02, cards.join(' ')]) expect(!text.includes('Strong writing sample') && !text.includes('Draft note for A02'), 'an internal note reached the applicant');
  const raw = JSON.stringify((await apiCall('GET', '/api/my/applications', { token: TOKENS.studentA })).body);
  expect(!raw.includes('internalNote') && !raw.includes('Strong writing sample'), 'the applicant API carries a note');
  await student.context.close();
});
await check('20 Export CSV: every matching application on all pages, in the chosen order, UTF-8 names, no internal notes', async () => {
  await page.goto(`${APP}/executive/applications?sort=-applicantName`);
  await settled(page);
  const read = async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Export CSV').click()]);
    const bytes = fs.readFileSync(await download.path());
    const text = bytes.toString('utf8');
    return { name: download.suggestedFilename(), bom: bytes.subarray(0, 3).toString('hex'), lines: text.replace(/^﻿/, '').split('\r\n').filter(Boolean) };
  };
  const all = await read();
  const order = await apiIds({ sort: '-applicantName', pageSize: 50 });
  equal([all.name, all.bom, all.lines[0], all.lines.slice(1).map((l) => l.split(',')[0].replaceAll('"', ''))],
    ['clubflow-applications.csv', 'efbbbf', '"Application ID","Student ID","Applicant","Position","Department","Submitted at","CV screening"', order], 'all pages');
  expect(all.lines.some((l) => l.includes('"Nguyễn Hoàng Thảo My Phương Anh"')) && !all.lines.join('').includes('Strong writing sample') && !all.lines.join('').includes('Draft note'), 'names or notes');
  await page.getByText('clubflow-applications.csv, with 8 applications.').waitFor();
  await page.locator('#status').selectOption('shortlisted');
  await page.locator('#positionId').selectOption('pos-design');
  await settled(page);
  const some = await read();
  equal(some.lines.slice(1).map((l) => l.split(',')[0].replaceAll('"', '')), await apiIds({ status: 'shortlisted', positionId: 'pos-design', sort: '-applicantName' }), 'filtered');
  return `${all.lines.length - 1} rows, then ${some.lines.length - 1} rows`;
});
await check('21 Continue to Interview Scheduling follows the shortlisted count of the API and leads to the schedule screen', async () => {
  const link = page.getByRole('link', { name: 'Continue to Interview Scheduling' });
  equal([await link.getAttribute('href'), Object.fromEntries(await stats(page)).shortlisted], ['/executive/schedule', 5], 'link');
  await link.click();
  await page.waitForURL('**/executive/schedule');
  // Phase 06: the schedule screen is built now (it was a placeholder titled "Interview schedule").
  equal(await page.locator('h1').innerText(), 'Interview Scheduling', 'the next screen');
  await page.locator('#rows-title').waitFor();
});
await check('an Applicant cannot open Application Review: the screen is not offered and no application is listed', async () => {
  const student = await signedInPage('studentA', '/executive/applications');
  await student.page.getByText('This screen is not available to your account').waitFor();
  const forbidden = await apiCall('GET', '/api/applications', { token: TOKENS.studentA });
  equal(forbidden.status, 403, 'the API for an Applicant');
  await student.context.close();
});

say('');
say('After the schedule is confirmed');
const stale = await context.newPage();
await stale.goto(`${APP}/executive/applications/A03`);
await stale.locator('#internalNote').waitFor();
await stale.locator('#internalNote').fill('Typed before the confirmation and not saved.');
await check('preparation through the API: generate, adjust, close applications, confirm the schedule', async () => {
  const steps = [];
  steps.push((await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } })).status);
  steps.push((await apiCall('PUT', '/api/schedule/draft', { json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } })).status);
  steps.push((await apiCall('POST', '/api/campaign/close-applications')).status);
  const confirmed = await apiCall('POST', '/api/schedule/confirm');
  steps.push(confirmed.status);
  equal(steps, [200, 200, 200, 200], `statuses (${JSON.stringify(confirmed.body).slice(0, 300)})`);
});
await check('22 a drawer loaded before the confirmation: Save note is refused (409 SCHEDULE_CONFIRMED), the text is kept, the current state can be loaded', async () => {
  const sent = await sentDuring(stale, async () => {
    await button(stale, 'Save note').click();
    await stale.getByText('The note was not saved').waitFor();
  });
  equal([kinds(sent), await stale.locator('#internalNote').inputValue()], [['PATCH /api/applications/A03'], 'Typed before the confirmation and not saved.'], 'refused, kept');
  expect(/confirmed/i.test(await stale.locator('[data-message]').innerText()), 'the API message');
  await button(stale, 'Load the current state').click();
  await stale.getByText('Text from this visit that was not saved').waitFor();
  equal([await stale.locator('#internalNote').count(), await button(stale, 'Shortlist Candidate').count(), (await stale.locator('.screening-readonly').innerText()).includes('Typed before the confirmation and not saved.')], [0, 0, true], 'read-only with the unsaved text');
  await stale.close();
});
await check('22 opened after the confirmation: read-only screening; the CV and the export still work', async () => {
  await page.goto(`${APP}/executive/applications/A01`);
  await page.getByText('Screening is read-only').waitFor();
  await page.locator('.cv-viewer object').waitFor();
  equal([await button(page, 'Save note').count(), await button(page, 'Shortlist Candidate').count(), await button(page, 'Reject').count(), await page.locator('#internalNote').count()], [0, 0, 0, 0], 'no screening action');
  expect((await page.locator('.screening-readonly').innerText()).includes('Strong writing sample. Private to the Executive.'), 'the saved note is not shown');
  equal((await shownCv(page)).hash, cvHash('A01'), 'the CV');
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Export CSV').click()]);
  equal(download.suggestedFilename(), 'clubflow-applications.csv', 'export');
  return atThreeWidths(page, 'c7 read-only');
});

say('');
await check('what the pages sent during the whole run', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/campaign', 'GET /api/applications', 'GET /api/exports/applications',
  'GET /api/schedule', 'GET /api/interview-setup', // Phase 06: what the schedule screen reads after Continue (check 21)
  ...['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A99'].flatMap((id) => [`GET /api/applications/${id}`, `GET /api/applications/${id}/cv`, `PATCH /api/applications/${id}`]),
  'GET /api/my/applications', 'GET /api/my/applications/A01', 'GET /api/my/applications/A02',
], null));
say('');
say('Requests that changed something, as the mock logged them (the schedule lines are the preparation by this script):');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c7-review.txt');
