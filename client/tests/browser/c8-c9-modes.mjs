// Optional browser check of C8 and C9 in the cases around the main flow: the clean start (no
// campaign, a campaign with no application, an application not shortlisted, a shortlisted one
// before any draft, a first draft), MOCK_MODE=empty, slow and error, and failures while unsaved
// changes are on the screen. States of other steps are prepared through the API.
// See README.md beside this file.
import {
  API, APP, TOKENS, apiCall, atThreeWidths, check, equal, executivePage, expect, finish, mark, mutationLines, requestLines,
  makePdf, sameDocument, say, sentDuring, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const statsOnScreen = (page) => page.locator('.schedule-stats [data-stat]').evaluateAll((list) => Object.fromEntries(list.map((dd) => [dd.dataset.stat, Number(dd.textContent)])));
const ZERO = { total: 0, proposed: 0, unassigned: 0, conflict: 0, confirmed: 0 };
const confirms = () => requestLines().filter((line) => line.startsWith('POST /api/schedule/confirm'));
const stored = (page) => page.evaluate(() => localStorage.getItem('clubflow.session'));
const CAMPAIGN = {
  name: 'HCS Recruitment 2026 — Clean Start', club: 'HCMUS Creative Society (HCS)',
  description: 'A campaign created from nothing for the clean-start check of the interview schedule.',
  instructions: 'Apply for one position with a PDF CV, a motivation statement and at least three availability windows.',
  opensOn: '2026-11-02', closesOn: '2026-11-20', interviewDate: '2026-11-24',
  positions: [{ id: null, department: 'Design & Media', title: 'Photographer', quota: 2, description: 'Photograph HCS events.', requirements: 'A short portfolio.' }],
  availabilityWindows: [{ id: null, startTime: '09:00', endTime: '10:00' }, { id: null, startTime: '10:00', endTime: '11:00' }, { id: null, startTime: '14:00', endTime: '15:00' }],
};

say(`C8 and C9 around the main flow. App: ${APP}; mock API restarted by this script for each case. ${new Date().toISOString()}`);
await startApp();

say('');
say('Clean start');
await startMock({ MOCK_FIXTURE: 'clean' });
let exec = await executivePage('/executive/schedule');
await check('no campaign published: the screen says what is missing and where to do it; nothing can be generated or confirmed', async () => {
  await exec.page.getByText('Publish the campaign first').waitFor();
  equal([await exec.page.getByRole('link', { name: 'Go to Manage campaign' }).getAttribute('href'), await button(exec.page, 'Generate Draft').count(), await button(exec.page, 'Approve & Confirm Schedule').count()],
    ['/executive/campaign', 0, 0], 'prerequisite');
  return atThreeWidths(exec.page, 'c8 no campaign');
});
const published = await apiCall('POST', '/api/campaign/publish', { json: CAMPAIGN });
await check('a published campaign without applications: no row, zero counts, the API\'s two blockers; Generate Draft is off and says why', async () => {
  equal(published.status, 200, 'preparation: campaign published through the API');
  await button(exec.page, 'Check again').click();
  await exec.page.locator('#rows-title').waitFor();
  const s = (await apiCall('GET', '/api/schedule')).body;
  equal([s.state, s.rows.length, s.blockers.map((b) => b.code)], ['none', 0, ['APPLICATIONS_OPEN', 'NO_SHORTLISTED_APPLICATIONS']], 'the API');
  equal([await statsOnScreen(exec.page), await exec.page.locator('#schedule-state .badge').first().innerText()], [ZERO, 'No draft yet'], 'counts and state');
  const text = await exec.page.locator('section[aria-labelledby="rows-title"]').innerText();
  expect(text.includes('No shortlisted application') && text.includes('No application has been received yet.'), `rows: ${text}`);
  equal([await exec.page.locator('#windowStart').isDisabled(), await button(exec.page, 'Approve & Confirm Schedule').isDisabled(), await exec.page.locator('[data-blocker]').evaluateAll((l) => l.map((b) => b.dataset.blocker))],
    [true, true, ['APPLICATIONS_OPEN', 'NO_SHORTLISTED_APPLICATIONS']], 'nothing to generate or confirm');
  return atThreeWidths(exec.page, 'c8 campaign without applications');
});
let applicationId = null;
await check('an application received but not reviewed: still no row; the counts and the blockers say why', async () => {
  const form = new FormData();
  form.append('positionId', published.body.positions[0].id);
  form.append('email', 'studentb@clubflow.test');
  form.append('phone', '0901234502');
  form.append('motivation', 'I photograph student events and would like to help HCS.');
  for (const w of published.body.availabilityWindows) form.append('availabilityWindowIds', w.id);
  form.append('cv', new Blob([makePdf(4096)], { type: 'application/pdf' }), 'cv.pdf');
  const answer = await fetch(`${API}/api/my/applications`, { method: 'POST', headers: { Authorization: `Bearer ${TOKENS.studentB}` }, body: form });
  applicationId = (await answer.json()).id;
  equal(answer.status, 201, 'preparation: Student B applied through the API');
  await exec.page.reload();
  await exec.page.locator('#rows-title').waitFor();
  const text = await exec.page.locator('section[aria-labelledby="rows-title"]').innerText();
  expect(text.includes('1 application has been received; none is shortlisted.'), `rows: ${text}`);
  equal(await exec.page.locator('[data-blocker]').evaluateAll((l) => l.map((b) => b.dataset.blocker)), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS', 'NO_SHORTLISTED_APPLICATIONS'], 'blockers');
});
await check('shortlisted but no draft generated yet: one unassigned row with the API\'s reason, no editing before a draft, nothing to confirm', async () => {
  equal((await apiCall('PATCH', `/api/applications/${applicationId}`, { json: { screeningStatus: 'shortlisted' } })).status, 200, 'preparation: shortlisted through the API');
  await exec.page.reload();
  await exec.page.locator('.schedule-row').waitFor();
  const s = (await apiCall('GET', '/api/schedule')).body;
  equal([s.state, s.rows[0].status, s.rows[0].reasonCode], ['none', 'unassigned', 'NO_INTERVIEWER'], 'the API');
  const row = await exec.page.locator('.schedule-row').innerText();
  expect(row.includes(s.rows[0].reason), `the reason: ${row}`);
  equal([await exec.page.locator('.schedule-row button').count(), await exec.page.getByText('Generate a draft first').count(), await exec.page.locator('#confirm-note').innerText()],
    [0, 1, 'No draft has been generated yet.'], 'no editing, nothing to confirm');
  equal([await exec.page.locator('#windowStart').inputValue(), await exec.page.locator('#windowEnd').inputValue()], [s.parameters.windowStart, s.parameters.windowEnd], 'the default window of the API');
});
await check('a first draft: Generate Draft without a question (no draft to replace); the row stays unassigned with its reason, + Assign Slot says no interviewer is assigned', async () => {
  await button(exec.page, 'Generate Draft').click();
  await exec.page.getByText('Draft generated').waitFor();
  equal([await exec.page.locator('dialog[open]').count(), await exec.page.locator('#schedule-state .badge').first().innerText(), (await apiCall('GET', '/api/schedule')).body.state], [0, 'Draft', 'draft'], 'no question, a draft');
  await exec.page.locator('.schedule-row button').click();
  await exec.page.locator('#editor-title').waitFor();
  expect((await exec.page.locator('.editor').innerText()).includes('No interviewer for Photographer'), 'the editor says why no interviewer is offered');
  equal(confirms().length, 0, 'nothing confirmed');
  return atThreeWidths(exec.page, 'c8 clean first draft');
});
await exec.context.close();

say('');
say('MOCK_MODE=empty (default fixture)');
await startMock({ MOCK_MODE: 'empty' });
exec = await executivePage('/executive/schedule');
await check('an answer that lists nothing is shown as empty, not as an error: an empty message, zero counts, no row, nothing to generate, change or confirm', async () => {
  await exec.page.locator('.state-empty', { hasText: 'Nothing to schedule in this answer' }).waitFor();
  equal(await exec.page.locator('[role="alert"]').count(), 0, 'alerts shown');
  equal([await statsOnScreen(exec.page), await exec.page.locator('.schedule-row').count(), await exec.page.getByText('No rows were returned').count()], [ZERO, 0, 1], 'counts and rows');
  equal([await exec.page.locator('#windowStart').isDisabled(), await button(exec.page, 'Approve & Confirm Schedule').isDisabled(), await button(exec.page, 'Save Changes').isDisabled()], [true, true, true], 'nothing can change');
  expect((await exec.page.locator('section[aria-labelledby="blockers-title"]').innerText()).includes('The answer lists no blockers, so nothing here says what would stop confirmation.'), 'no claim that nothing blocks');
  return atThreeWidths(exec.page, 'c8 empty mode');
});
await check('Export CSV in empty mode: the server\'s file with its header line only', async () => {
  const [download] = await Promise.all([exec.page.waitForEvent('download'), button(exec.page, 'Export CSV').click()]);
  const stream = await download.createReadStream();
  const parts = [];
  for await (const part of stream) parts.push(part);
  const lines = Buffer.concat(parts).toString('utf8').replace(/^﻿/, '').split('\r\n').filter(Boolean);
  equal([download.suggestedFilename(), lines], ['clubflow-schedule.csv', ['"Application ID","Applicant","Student ID","Position","Date","Start","End","Interviewer","Room","Status"']], 'file');
  expect((await exec.page.locator('#export-message').innerText()).includes('with 0 rows'), 'the screen says 0 rows');
});
await exec.context.close();

say('');
say('MOCK_MODE=slow (default fixture): every request shows that it is under way');
await startMock({ MOCK_MODE: 'slow' });
for (const id of ['A01', 'A02']) await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } });
await apiCall('POST', '/api/campaign/close-applications');
exec = await executivePage('/executive/schedule');
await check('slow: loading, generating, checking, saving, confirming and exporting each show their state; one request each', async () => {
  const p = exec.page;
  const seen = [];
  const loading = await p.getByText('Loading the interview schedule…').count();
  await p.locator('#rows-title').waitFor({ timeout: 10000 });
  await button(p, 'Generate Draft').click();
  await inDialog(p, 'Generate Draft').click();
  await inDialog(p, 'Generating…').waitFor();
  seen.push(await inDialog(p, 'Generating…').isDisabled());
  await p.getByText('Draft generated').waitFor({ timeout: 10000 });
  await p.locator('#row-action-A06').click();
  await p.locator('#startTime').selectOption('15:00');
  await p.locator('#interviewerId').selectOption('u-int-comms');
  await p.locator('#roomId').selectOption('room-a101');
  await button(p, 'Apply and check').click();
  await button(p, 'Checking…').waitFor();
  seen.push(await button(p, 'Checking…').isDisabled()); // inside the editor's disabled fieldset
  await p.locator('#changes-message .alert').waitFor({ timeout: 10000 });
  await button(p, 'Save Changes').click();
  await button(p, 'Saving…').waitFor();
  seen.push(await button(p, 'Saving…').isDisabled());
  await p.getByText('Changes saved').waitFor({ timeout: 10000 });
  await button(p, 'Approve & Confirm Schedule').click();
  await inDialog(p, 'Approve & Confirm Schedule').click();
  await inDialog(p, 'Confirming…').waitFor();
  await inDialog(p, 'Confirming…').click({ force: true, timeout: 500 }).catch(() => {});
  await p.getByText('Schedule confirmed', { exact: true }).waitFor({ timeout: 10000 });
  await button(p, 'Export CSV').click();
  await button(p, 'Exporting…').waitFor();
  await button(p, 'Exporting…').click({ force: true, timeout: 500 }).catch(() => {});
  await p.getByText('Export downloaded').waitFor({ timeout: 10000 });
  equal([loading, seen], [1, [true, true, true]], 'loading state and busy controls');
  equal([confirms(), requestLines().filter((l) => l.startsWith('GET /api/exports/schedule')).length], [['POST /api/schedule/confirm 200'], 1], 'one confirmation, one export');
});
await exec.context.close();

say('');
say('MOCK_MODE=error');
await startMock({ MOCK_MODE: 'error' });
exec = await executivePage('/executive/schedule');
await check('error: the screen says it could not be loaded and offers Retry; Retry asks again; the session is kept (a 500 is not a sign-out)', async () => {
  const p = exec.page;
  await p.getByText('The interview schedule could not be loaded').waitFor();
  const sent = await sentDuring(p, async () => {
    await button(p, 'Retry').click();
    await p.getByText('The interview schedule could not be loaded').waitFor();
  });
  expect(kinds(sent).includes('GET /api/schedule'), `Retry sends the requests again: ${kinds(sent)}`);
  equal([new URL(p.url()).pathname, JSON.parse(await stored(p)).user.id], ['/executive/schedule', 'u-exec'], 'still signed in, same address');
  return atThreeWidths(p, 'c8 error mode');
});
await exec.context.close();

say('');
say('Failures while unsaved changes are on the screen (the mock restarted in error mode under a loaded screen)');
await startMock();
exec = await executivePage('/executive/schedule');
await check('a 500 from Save Changes, Apply and check, Generate Draft and Export CSV: every value stays, nothing is downloaded, the session is kept, no reload', async () => {
  const p = exec.page;
  await p.locator('#row-action-A05').click();
  await p.locator('#startTime').selectOption('09:20');
  await button(p, 'Apply and check').click();
  await p.locator('#changes-message .alert').waitFor();
  await mark(p);
  await startMock({ MOCK_MODE: 'error' });
  let downloads = 0;
  p.on('download', () => { downloads += 1; });

  await button(p, 'Save Changes').click();
  await p.getByText('The changes were not saved').waitFor();
  const afterSave = [(await p.locator('#row-A05').innerText()).includes('Changed, not saved'), (await p.locator('#schedule-state').innerText()).includes('1 unsaved change')];

  await p.locator('#row-action-A06').click();
  await p.locator('#startTime').selectOption('15:00');
  await p.locator('#interviewerId').selectOption('u-int-comms');
  await p.locator('#roomId').selectOption('room-a101');
  await button(p, 'Apply and check').click();
  await p.getByText('The change was not accepted').waitFor();
  const editor = [await p.locator('#startTime').inputValue(), await p.locator('#interviewerId').inputValue(), await p.locator('#roomId').inputValue()];
  await button(p, 'Cancel').click();

  await p.locator('#windowEnd').fill('11:00');
  await button(p, 'Generate Draft').click();
  await inDialog(p, 'Generate Draft').click();
  await p.getByText('No draft was generated').waitFor();
  const form = [await p.locator('#windowStart').inputValue(), await p.locator('#windowEnd').inputValue()];

  await button(p, 'Export CSV').click();
  await p.getByText('The export failed', { exact: true }).waitFor();
  equal([afterSave, editor, form, downloads], [[true, true], ['15:00', 'u-int-comms', 'room-a101'], ['09:00', '11:00'], 0], 'kept');
  equal([await sameDocument(p), new URL(p.url()).pathname, JSON.parse(await stored(p)).user.id, (await p.locator('#schedule-state').innerText()).includes('1 unsaved change')], [true, '/executive/schedule', 'u-exec', true], 'same page, still signed in, change still there');
  await startMock();
  const [download] = await Promise.all([p.waitForEvent('download'), button(p, 'Export CSV').click()]);
  equal(download.suggestedFilename(), 'clubflow-schedule.csv', 'Export CSV again, with the server back');
  return atThreeWidths(p, 'c8 failures kept');
});
await exec.context.close();
say('');
say('Requests that changed something in the last mock run, as it logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c8-c9-modes.txt');
