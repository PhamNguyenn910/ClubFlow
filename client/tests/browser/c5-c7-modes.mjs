// Optional browser check of C5, C6 and C7 in the slow, error and empty modes of the mock, and in
// the campaign states a fresh fixture does not have (no campaign, not open yet, closed by date).
// The normal mode is what the other checks run in. See README.md beside this file.
import fs from 'node:fs';
import {
  APP, atThreeWidths, browserRequests, check, equal, expect, fileOf, finish, makePdf, mark, sameDocument, save, say, sentDuring,
  signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const session = (page) => page.evaluate(() => localStorage.getItem('clubflow.session') !== null);
const heldFile = (page) => page.locator('#cv').evaluate((input) => (input.files.length ? [input.files[0].name, input.files[0].size] : null));
const stats = (page) => page.locator('[data-stat]').evaluateAll((list) => list.map((dd) => [dd.dataset.stat, Number(dd.textContent)]));
/** Saves the rendered HTML of a passing state (a loading state lasts only as long as the request). */
const snapshot = async (page, name) => save(`html/${name}.html`, await page.evaluate(() => `<!DOCTYPE html>\n${document.documentElement.outerHTML}`));
async function fillForm(page, cvName = 'cv.pdf') {
  await page.locator('#motivation').fill('I take photos for my class and want to learn layout with the design team.');
  for (const id of ['win-1', 'win-2', 'win-3']) await page.locator(`#window-${id}`).check();
  await page.locator('#cv').setInputFiles(fileOf(cvName, makePdf(120 * 1024, 'CV for the modes check')));
  await page.getByText('It is a PDF within the limit').waitFor();
}

say(`C5, C6 and C7 in the slow, error and empty modes. App: ${APP}; the mock API is restarted by this script for each mode.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startApp();

say('');
say('MOCK_MODE=slow (every answer about 2 s late)');
await startMock({ MOCK_MODE: 'slow' });
const student = await signedInPage('studentB', '/applicant/applications');
const exec = await signedInPage('exec', '/executive');
await check('C5 form: a loading state while the campaign and the applications load, then the form', async () => {
  await student.page.goto(`${APP}/applicant/apply/pos-design`);
  await student.page.getByRole('status').getByText('Loading the position and your applications…').waitFor({ timeout: 1500 });
  await snapshot(student.page, 'slow-c5-loading');
  equal(await student.page.locator('#motivation').count(), 0, 'no form while loading');
  await student.page.locator('#motivation').waitFor();
});
await check('C5 submission: "Submitting…" with the form switched off; a second submission sends nothing', async () => {
  await fillForm(student.page);
  const sent = await sentDuring(student.page, async () => {
    await button(student.page, 'Submit application').click();
    await button(student.page, 'Submitting…').waitFor({ timeout: 1000 });
    equal([await button(student.page, 'Submitting…').isDisabled(), await student.page.locator('#motivation').isDisabled(), await student.page.locator('#cv').isDisabled()], [true, true, true], 'switched off');
    await student.page.evaluate(() => document.querySelector('main form').requestSubmit());
    await student.page.getByText('Application submitted').waitFor({ timeout: 10000 });
  });
  equal(kinds(sent).filter((k) => k.startsWith('POST')), ['POST /api/my/applications'], 'one POST');
});
await check('C6 detail and CV: their own loading states', async () => {
  await student.page.reload();
  await student.page.getByRole('status').getByText('Loading application A09…').waitFor({ timeout: 1500 });
  await snapshot(student.page, 'slow-c6-detail-loading');
  await student.page.getByRole('status').getByText('Loading the CV of A09…').waitFor({ timeout: 4000 });
  await student.page.locator('.cv-viewer object').waitFor({ timeout: 6000 });
  await student.page.goto(`${APP}/applicant/applications`);
  await student.page.getByRole('status').getByText('Loading your applications…').waitFor({ timeout: 1500 });
  await snapshot(student.page, 'slow-c6-list-loading');
  await student.page.locator('.my-application').waitFor();
});
await check('C7 list, statistics, drawer and CV: their own loading states', async () => {
  await exec.page.goto(`${APP}/executive/applications`);
  await exec.page.getByRole('status').getByText('Loading the applications…').waitFor({ timeout: 1500 });
  await exec.page.getByRole('status').getByText('Loading the statistics…').waitFor({ timeout: 1500 });
  await snapshot(exec.page, 'slow-c7-list-loading');
  await exec.page.locator('.review-row').first().waitFor();
  await exec.page.locator('#row-A01').click();
  await exec.page.getByRole('status').getByText('Loading application A01…').waitFor({ timeout: 1500 });
  await snapshot(exec.page, 'slow-c7-drawer-loading');
  await exec.page.getByRole('status').getByText('Loading the CV of A01…').waitFor({ timeout: 4000 });
  await exec.page.locator('.cv-viewer object').waitFor({ timeout: 6000 });
});
await check('C7 note and decision: "Saving the note…" and "Shortlisting…"; two clicks send one request', async () => {
  await exec.page.locator('#internalNote').fill('Slow-mode note.');
  const note = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Save note').evaluate((b) => { b.click(); b.click(); });
    await button(exec.page, 'Saving the note…').waitFor({ timeout: 1000 });
    equal(await exec.page.locator('#internalNote').isDisabled(), true, 'note box while saving');
    await exec.page.getByText('Internal note saved').waitFor({ timeout: 10000 });
  });
  const decision = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Shortlist Candidate').evaluate((b) => { b.click(); b.click(); });
    await button(exec.page, 'Shortlisting…').waitFor({ timeout: 1000 });
    await exec.page.getByText('Application shortlisted').waitFor({ timeout: 10000 });
    await exec.page.getByText('Updating the list…').waitFor({ timeout: 1500 });
    await exec.page.waitForFunction(() => !document.querySelector('.review-results[aria-busy]'), null, { timeout: 10000 });
  });
  equal([kinds(note), kinds(decision)], [['PATCH /api/applications/A01'], ['PATCH /api/applications/A01', 'GET /api/applications']], 'requests');
});
await check('C7 export: "Exporting…"; two clicks send one request', async () => {
  const sent = await sentDuring(exec.page, async () => {
    const download = exec.page.waitForEvent('download', { timeout: 10000 });
    await button(exec.page, 'Export CSV').evaluate((b) => { b.click(); b.click(); });
    await button(exec.page, 'Exporting…').waitFor({ timeout: 1000 });
    await download;
  });
  equal(kinds(sent), ['GET /api/exports/applications'], 'requests');
});

say('');
say('MOCK_MODE=error (every answer but sign-in is 500 INTERNAL_ERROR; the session of the page stays)');
await startMock({ MOCK_MODE: 'error' });
for (const [who, address, title, name, scope] of [
  [student, '/applicant/apply/pos-design', 'The application form could not be loaded', 'error c5 form', 'main'],
  [student, '/applicant/applications', 'Your applications could not be loaded', 'error c6 list', 'main'],
  [student, '/applicant/applications/A01', 'The application could not be loaded', 'error c6 detail', 'main'],
  [exec, '/executive/applications', 'The applications could not be loaded', 'error c7 list', '.review-results'],
]) {
  await check(`${address}: an error with Retry; still signed in; Retry asks again without a page load`, async () => {
    await who.page.goto(APP + address);
    await who.page.getByText(title).waitFor();
    await mark(who.page);
    equal([new URL(who.page.url()).pathname, await session(who.page), await who.page.locator('h1').count()], [address, true, 1], 'screen');
    const sizes = await atThreeWidths(who.page, name);
    const sent = await sentDuring(who.page, async () => {
      await who.page.locator(scope).getByRole('button', { name: 'Retry' }).first().click();
      await who.page.getByText(title).waitFor();
      await who.page.waitForTimeout(400);
    });
    expect(sent.length >= 1 && sent.every((r) => r.method === 'GET'), `requests of Retry: ${kinds(sent).join(', ')}`);
    equal([await sameDocument(who.page), new URL(who.page.url()).pathname], [true, address], 'no reload, no sign-in screen');
    return `Retry sent ${kinds(sent).join(', ')}${sizes}`;
  });
}
await check('C7 drawer opened directly: its own error with Retry beside the list\'s; the statistics are not made up', async () => {
  await exec.page.goto(`${APP}/executive/applications/A01`);
  await exec.page.getByText('The application could not be loaded').waitFor();
  await exec.page.getByText('The published campaign could not be loaded').waitFor();
  equal([await exec.page.locator('[data-stat]').count(), await exec.page.getByText('The statistics could not be loaded with the list.').count()], [0, 1], 'statistics');
  return atThreeWidths(exec.page, 'error c7 drawer');
});
await check('C5 submission answered 500: the error is shown and every value stays, the CV included; it is sent once the server answers', async () => {
  await startMock();
  await student.page.goto(`${APP}/applicant/apply/pos-design`);
  await student.page.locator('#motivation').waitFor();
  await fillForm(student.page, 'kept.pdf');
  await mark(student.page);
  await startMock({ MOCK_MODE: 'error' });
  await button(student.page, 'Submit application').click();
  await student.page.getByText('The application was not sent').waitFor();
  equal([await heldFile(student.page), (await student.page.locator('#motivation').inputValue()).startsWith('I take photos'), await student.page.locator('[id^="window-"]:checked').count(), await sameDocument(student.page), await session(student.page)],
    [['kept.pdf', 120 * 1024], true, 3, true, true], 'kept');
  await startMock();
  await button(student.page, 'Submit application').click();
  await student.page.getByText('Application submitted').waitFor();
});
await check('C7 note and decision answered 500: the text stays; both work once the server answers', async () => {
  await exec.page.goto(`${APP}/executive/applications/A02`);
  await exec.page.locator('#internalNote').waitFor();
  await exec.page.locator('#internalNote').fill('Typed while the server fails.');
  await startMock({ MOCK_MODE: 'error' });
  await button(exec.page, 'Save note').click();
  await exec.page.getByText('The note was not saved').waitFor();
  equal(await exec.page.locator('#internalNote').inputValue(), 'Typed while the server fails.', 'note kept');
  await button(exec.page, 'Shortlist Candidate').click();
  await exec.page.getByText('The application was not shortlisted').waitFor();
  equal([await exec.page.locator('#internalNote').inputValue(), await session(exec.page)], ['Typed while the server fails.', true], 'after the failed decision');
  await startMock();
  await button(exec.page, 'Save note').click();
  await exec.page.getByText('Internal note saved').waitFor();
});
await check('C7 export answered 500 (a real failure, no interception): an error, nothing downloaded; it works once the server answers', async () => {
  await exec.page.goto(`${APP}/executive/applications`);
  await exec.page.locator('.review-row').first().waitFor();
  await startMock({ MOCK_MODE: 'error' });
  let downloaded = 0;
  exec.page.on('download', () => { downloaded += 1; });
  await button(exec.page, 'Export CSV').click();
  await exec.page.getByText('The export failed').waitFor();
  equal(downloaded, 0, 'downloads during the failure');
  await startMock();
  const [download] = await Promise.all([exec.page.waitForEvent('download'), button(exec.page, 'Export CSV').click()]);
  equal(download.suggestedFilename(), 'clubflow-applications.csv', 'after the server answers');
});
await check('C7 drawer that failed: Retry loads the application and its CV once the server answers (real 500, no interception)', async () => {
  await startMock({ MOCK_MODE: 'error' });
  await exec.page.goto(`${APP}/executive/applications/A03`);
  await exec.page.getByText('The application could not be loaded').waitFor();
  await startMock();
  await exec.page.locator('.drawer').getByRole('button', { name: 'Retry' }).click();
  await exec.page.locator('.cv-viewer object').waitFor();
});

say('');
say('MOCK_MODE=empty (every list of an answer is [], the totals of a page are 0)');
await startMock({ MOCK_MODE: 'empty' });
const emptyFrom = browserRequests.length;
await check('C6 list: the empty answer is shown as such', async () => {
  await student.page.goto(`${APP}/applicant/applications`);
  await student.page.getByText('You have not applied yet').waitFor();
  return atThreeWidths(student.page, 'empty c6 list');
});
await check('C5 form: a campaign without positions says there is nothing to apply for (an empty message, not an error), and nothing can be sent', async () => {
  await student.page.goto(`${APP}/applicant/apply/pos-design`);
  await student.page.locator('.state-empty', { hasText: 'No positions to apply for' }).waitFor();
  equal([await student.page.locator('[role="alert"]').count(), await student.page.getByText('could not be loaded').count()], [0, 0], 'alerts and load errors shown');
  equal([await student.page.locator('#motivation').count(), await button(student.page, 'Submit application').count()], [0, 0], 'no form');
  return atThreeWidths(student.page, 'empty c5 form');
});
await check('C7: the statistics are zero, the list is empty, Continue to Interview Scheduling is unavailable, no position is offered', async () => {
  await exec.page.goto(`${APP}/executive/applications`);
  await exec.page.getByText('No applications have been received.').waitFor();
  equal(await stats(exec.page), [['applications', 0], ['applicants', 0], ['submitted', 0], ['shortlisted', 0], ['rejected', 0]], 'statistics');
  equal([await button(exec.page, 'Continue to Interview Scheduling').isDisabled(), await exec.page.getByRole('link', { name: 'Continue to Interview Scheduling' }).count(), await exec.page.locator('#positionId option').count()], [true, 0, 1], 'continue and positions');
  return atThreeWidths(exec.page, 'empty c7 list');
});
await check('C7 export in empty mode: the CSV header line only', async () => {
  const [download] = await Promise.all([exec.page.waitForEvent('download'), button(exec.page, 'Export CSV').click()]);
  const lines = fs.readFileSync(await download.path(), 'utf8').replace(/^﻿/, '').split('\r\n').filter(Boolean);
  equal(lines, ['"Application ID","Student ID","Applicant","Position","Department","Submitted at","CV screening"'], 'file');
});
await check('one application opened directly, by the Executive and by its applicant: it is shown; its empty list of windows is not filled in', async () => {
  await exec.page.goto(`${APP}/executive/applications/A01`);
  await exec.page.locator('#internalNote').waitFor();
  expect((await exec.page.locator('.drawer').innerText()).includes('Availability chosen\nNone returned'), 'the drawer');
  const owner = await signedInPage('studentA', '/applicant/applications/A01');
  await owner.page.getByText('No availability windows were returned for this application.').waitFor();
  equal(await owner.page.locator('h1').innerText(), 'Content Writer', 'the applicant\'s page of A01');
  await owner.context.close();
  return atThreeWidths(exec.page, 'empty c7 drawer');
});
await check('nothing was changed in empty mode: only GET requests, and the sign-in of the applicant who opened A01', async () => {
  const other = browserRequests.slice(emptyFrom).filter((r) => r.method !== 'GET').map((r) => `${r.method} ${r.path}`);
  equal(other, ['POST /api/auth/login'], 'requests that are not GET');
});

say('');
say('Campaign states that a fresh default fixture does not have');
await startMock({ MOCK_FIXTURE: 'clean' });
await check('clean start, no campaign published: the form says so; Application Review is empty and cannot continue', async () => {
  await student.page.goto(`${APP}/applicant/apply/pos-design`);
  await student.page.getByText('No campaign is published').waitFor();
  await exec.page.goto(`${APP}/executive/applications`);
  await exec.page.getByText('No applications have been received.').waitFor();
  equal([await stats(exec.page), await button(exec.page, 'Continue to Interview Scheduling').isDisabled()], [[['applications', 0], ['applicants', 0], ['submitted', 0], ['shortlisted', 0], ['rejected', 0]], true], 'review');
  return atThreeWidths(student.page, 'clean c5 no campaign');
});
await startMock({ DEMO_NOW: '2026-11-01T09:00:00+07:00' });
await check('before the opening date (DEMO_NOW 1 Nov): the form is not offered and says when applications open', async () => {
  await student.page.goto(`${APP}/applicant/apply/pos-design`);
  await student.page.getByText('Applications are not open yet').first().waitFor();
  equal(await student.page.locator('#motivation').count(), 0, 'form');
  expect((await student.page.locator('main').innerText()).includes('2 Nov 2026, 00:00'), 'the opening time');
  return atThreeWidths(student.page, 'upcoming c5');
});
await startMock({ DEMO_NOW: '2026-11-21T09:00:00+07:00' });
await check('after the closing date (DEMO_NOW 21 Nov): the form is not offered; closed by date, not early', async () => {
  await student.page.goto(`${APP}/applicant/apply/pos-design`);
  await student.page.getByText('Applications are closed').first().waitFor();
  const text = await student.page.locator('main').innerText();
  equal([await student.page.locator('#motivation').count(), text.includes('closed early'), text.includes('21 Nov 2026, 00:00')], [0, false, true], 'closed');
});
await finish('c5-c7-modes.txt');
