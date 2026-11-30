// Optional browser check of C9 (Approve & Confirm Schedule) with the default fixture. Every
// blocker is produced and cleared through the screens: applications open, a campaign change saved
// but not published, applications not reviewed, interviews unassigned and in conflict. A real
// 409 CONFIRMATION_BLOCKED comes from a second tab. Then the confirmation itself, the confirmed
// schedule, the read-only screens (opened before and after it), the CSV and what applicants see.
// See README.md beside this file.
import {
  APP, apiCall, atThreeWidths, check, checkBrowserRequests, equal, expect, finish, focused, mutationLines, requestLines,
  say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const schedule = async () => (await apiCall('GET', '/api/schedule')).body;
const blockersOnScreen = (page) => page.locator('#blockers-title ~ .blocker-list .blocker').evaluateAll((list) => list.map((li) => li.dataset.blocker));
const statuses = (page) => page.locator('.schedule-row').evaluateAll((list) => list.map((li) => `${li.querySelector('.review-row-id').textContent} ${li.dataset.status}`));
const confirms = () => requestLines().filter((line) => line.startsWith('POST /api/schedule/confirm'));
async function toSchedule(page) {
  await page.getByRole('link', { name: 'Schedule', exact: true }).first().click();
  await page.locator('#rows-title').waitFor();
}
/** One change in the slot editor, checked by the server. */
async function assign(page, id, { startTime, interviewerId, roomId }) {
  await page.locator(`#row-action-${id}`).click();
  await page.locator('#editor-title').waitFor();
  if (startTime) await page.locator('#startTime').selectOption(startTime);
  if (interviewerId) await page.locator('#interviewerId').selectOption(interviewerId);
  if (roomId) await page.locator('#roomId').selectOption(roomId);
  const answered = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/schedule/draft/check');
  await button(page, 'Apply and check').click();
  await answered;
  await page.locator('#changes-message .alert').waitFor();
}
async function saveChanges(page) {
  await button(page, 'Save Changes').click();
  await page.getByText('Changes saved').waitFor();
}
async function csvOf(download) {
  const stream = await download.createReadStream();
  const parts = [];
  for await (const part of stream) parts.push(part);
  return Buffer.concat(parts).toString('utf8').replace(/^﻿/, '').split('\r\n').filter(Boolean);
}

say(`C9 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
const { context, page } = await signedInPage('exec', '/executive/campaign');
await page.locator('#description').waitFor();

say('');
say('Every blocker, produced and cleared through the screens');
await check('a campaign change saved as a draft in Manage campaign adds UNPUBLISHED_CAMPAIGN_CHANGES to the four blockers of the seeded draft', async () => {
  await page.locator('#description').fill(`${await page.locator('#description').inputValue()} Saved as a draft, not published yet.`);
  await button(page, 'Save as Draft').click();
  await page.getByText('Draft saved', { exact: true }).waitFor();
  await toSchedule(page);
  const codes = (await schedule()).blockers.map((b) => b.code);
  equal([await blockersOnScreen(page), codes], [codes, ['APPLICATIONS_OPEN', 'UNPUBLISHED_CAMPAIGN_CHANGES', 'UNREVIEWED_APPLICATIONS', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS']], 'blockers');
  equal(await page.locator('[data-blocker="UNPUBLISHED_CAMPAIGN_CHANGES"]').getByRole('link').getAttribute('href'), '/executive/campaign', 'where it is cleared');
  equal([await button(page, 'Approve & Confirm Schedule').isDisabled(), confirms().length], [true, 0], 'no confirmation possible, none sent');
  return atThreeWidths(page, 'c9 five blockers');
});
await check('Resolve A05 and + Assign Slot A06 (15:00), then Save Changes: the conflict and the unassigned blockers go', async () => {
  await assign(page, 'A05', { startTime: '09:20' });
  await assign(page, 'A06', { startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' });
  await saveChanges(page);
  equal(await blockersOnScreen(page), ['APPLICATIONS_OPEN', 'UNPUBLISHED_CAMPAIGN_CHANGES', 'UNREVIEWED_APPLICATIONS'], 'blockers');
});
await check('Review A01 from the blocker: the drawer opens in Application Review filtered on submitted; A01 and A02 shortlisted there become two rows to assign', async () => {
  await page.locator('[data-blocker="UNREVIEWED_APPLICATIONS"]').getByRole('link', { name: 'Review A01' }).click();
  await page.waitForURL('**/executive/applications/A01?status=submitted');
  for (const id of ['A01', 'A02']) {
    if (id === 'A02') {
      await page.locator('#row-A02').click();
      await page.locator('.drawer #drawer-title:has-text("Application A02")').waitFor();
    }
    await page.locator('#internalNote').waitFor();
    await button(page, 'Shortlist Candidate').click();
    await page.getByText('Application shortlisted').waitFor();
  }
  await toSchedule(page);
  equal([await blockersOnScreen(page), (await schedule()).blockers.find((b) => b.code === 'UNASSIGNED_INTERVIEWS').ids], [['APPLICATIONS_OPEN', 'UNPUBLISHED_CAMPAIGN_CHANGES', 'UNASSIGNED_INTERVIEWS'], ['A01', 'A02']], 'blockers');
});
await check('+ Assign Slot to A01 and A02 from the blocker, one after the other for the same student; Save Changes', async () => {
  await page.locator('[data-blocker="UNASSIGNED_INTERVIEWS"]').getByRole('button', { name: '+ Assign Slot to A01' }).click();
  await page.locator('#editor-title').waitFor();
  await page.locator('#startTime').selectOption('09:00');
  await page.locator('#interviewerId').selectOption('u-int-content');
  await page.locator('#roomId').selectOption('room-b203');
  await button(page, 'Apply and check').click();
  await page.locator('#changes-message .alert').waitFor();
  await assign(page, 'A02', { startTime: '09:20', interviewerId: 'u-int-comms', roomId: 'room-a101' });
  await saveChanges(page);
  equal(await blockersOnScreen(page), ['APPLICATIONS_OPEN', 'UNPUBLISHED_CAMPAIGN_CHANGES'], 'blockers');
  equal(await statuses(page), ['A01 proposed', 'A02 proposed', 'A03 proposed', 'A04 proposed', 'A05 proposed', 'A06 proposed'], 'rows');
});
await check('the campaign blockers are cleared in Manage campaign: Publish Campaign, then Close Applications; nothing blocks confirmation any more', async () => {
  await page.locator('[data-blocker="UNPUBLISHED_CAMPAIGN_CHANGES"]').getByRole('link').click();
  await page.locator('#description').waitFor();
  await button(page, 'Publish Campaign').click();
  await page.getByText('Campaign published', { exact: true }).waitFor();
  await button(page, 'Close Applications').click();
  await inDialog(page, 'Close Applications').click();
  await page.getByText('Applications closed', { exact: true }).waitFor();
  await toSchedule(page);
  const s = await schedule();
  equal([s.blockers, await page.locator('#blockers-title + p').innerText(), await button(page, 'Approve & Confirm Schedule').isDisabled()], [[], 'Nothing blocks confirmation.', false], 'ready');
  equal(confirms().length, 0, 'nothing was confirmed on the way');
});

say('');
say('A confirmation refused because the screen is out of date');
const other = await context.newPage();
await check('TWO TABS: a campaign change saved in another tab after this screen loaded: Approve & Confirm Schedule is refused by the server (409 CONFIRMATION_BLOCKED) with its blocker', async () => {
  await other.goto(`${APP}/executive/campaign`);
  await other.locator('#description').waitFor();
  await other.locator('#description').fill(`${await other.locator('#description').inputValue()} A second change, saved in another tab.`);
  await button(other, 'Save as Draft').click();
  await other.getByText('Draft saved', { exact: true }).waitFor();
  equal(await blockersOnScreen(page), [], 'this tab still shows no blocker');
  await button(page, 'Approve & Confirm Schedule').click();
  const sent = await sentDuring(page, async () => {
    await inDialog(page, 'Approve & Confirm Schedule').click();
    await page.getByText('The schedule was not confirmed: something blocks it now').waitFor();
  });
  equal([kinds(sent), sent[0].body], [['POST /api/schedule/confirm'], null], 'one POST with no body');
  equal([await page.locator('#confirm-message [data-blocker]').evaluateAll((l) => l.map((li) => li.dataset.blocker)), (await schedule()).state, await focused(page)],
    [['UNPUBLISHED_CAMPAIGN_CHANGES'], 'draft', 'confirm-message'], 'the blocker of error.details, nothing confirmed, focus');
  expect((await page.locator('#confirm-message').innerText()).includes('The campaign has saved changes that are not published.'), 'the API message of the blocker');
  return atThreeWidths(page, 'c9 confirmation refused');
});
await check('the other tab discards its unpublished change; Load the latest schedule shows that nothing blocks confirmation again', async () => {
  await button(other, 'Discard unpublished changes').click();
  await inDialog(other, 'Discard unpublished changes').click();
  await other.getByText('Unpublished changes discarded', { exact: true }).waitFor();
  await button(page, 'Load the latest schedule').first().click();
  await page.locator('#rows-title').waitFor();
  equal([await blockersOnScreen(page), await button(page, 'Approve & Confirm Schedule').isDisabled()], [[], false], 'ready again');
});

say('');
say('Confirming');
// Screens opened before the confirmation, each holding something not saved.
const staleCampaign = other;
await staleCampaign.reload();
await staleCampaign.locator('#description').waitFor();
await staleCampaign.locator('#description').fill('Typed before the confirmation and not saved.');
const staleSetup = await context.newPage();
await staleSetup.goto(`${APP}/executive/interview-setup`);
await staleSetup.locator('#roomIds-room-a103').waitFor();
await staleSetup.locator('#roomIds-room-a103').check();
const staleReview = await context.newPage();
await staleReview.goto(`${APP}/executive/applications/A03`);
await staleReview.locator('#internalNote').waitFor();
await staleReview.locator('#internalNote').fill('A note typed before the confirmation.');
const staleSchedule = await context.newPage();
await staleSchedule.goto(`${APP}/executive/schedule`);
await staleSchedule.locator('#rows-title').waitFor();
await assign(staleSchedule, 'A04', { startTime: '10:20' });

await check('Approve & Confirm Schedule shows the summary first, then one POST with no body; the confirmed schedule is shown at once, read-only', async () => {
  const before = await schedule();
  await button(page, 'Approve & Confirm Schedule').click();
  const summary = await page.locator('dialog[open]').innerText();
  for (const text of ['6 interviews on Tue, 24 Nov 2026, in slots of 20 minutes', '6 proposed, no conflict, none unassigned', 'read-only']) expect(summary.includes(text), `the summary lacks "${text}": ${summary}`);
  const dialogSizes = await atThreeWidths(page, 'c9 confirmation summary');
  const sent = await sentDuring(page, async () => {
    await inDialog(page, 'Approve & Confirm Schedule').click();
    await page.getByText('Schedule confirmed', { exact: true }).waitFor();
  });
  equal([kinds(sent), sent[0].body], [['POST /api/schedule/confirm'], null], 'one POST with no body');
  const s = await schedule();
  equal([s.state, s.rows.map((r) => `${r.applicationId} ${r.startTime}`), before.rows.map((r) => `${r.applicationId} ${r.startTime}`)], ['confirmed', before.rows.map((r) => `${r.applicationId} ${r.startTime}`), before.rows.map((r) => `${r.applicationId} ${r.startTime}`)], 'the stored draft was confirmed as it was');
  equal(await statuses(page), s.rows.map((r) => `${r.applicationId} confirmed`), 'every row Confirmed');
  const state = await page.locator('#schedule-state').innerText();
  expect(state.includes('Confirmed') && state.includes('12 Nov 2026, 09:00'), `the state shows Confirmed and confirmedAt: ${state}`);
  equal([
    await page.locator('#windowStart').count(), await button(page, 'Generate Draft').count(), await page.locator('.schedule-row button').count(), await button(page, 'Save Changes').count(),
    await button(page, 'Approve & Confirm Schedule').count(), await button(page, 'Export CSV').count(), await focused(page),
  ], [0, 0, 0, 0, 0, 1, 'confirm-message'], 'no generation, no editing, no saving, no second confirmation; the export stays');
  return `${dialogSizes}${await atThreeWidths(page, 'c9 confirmed')}`;
});
await check('the confirmed schedule survives a reload and a direct address; Continue to Final Results leads to the next stage', async () => {
  await page.reload();
  await page.locator('#rows-title').waitFor();
  equal([(await statuses(page)).every((s) => s.endsWith('confirmed')), await page.locator('#blockers-title').count()], [true, 0], 'after a reload');
  await page.goto(`${APP}/executive/schedule`);
  await page.locator('#rows-title').waitFor();
  await page.getByRole('link', { name: 'Continue to Final Results' }).click();
  await page.waitForURL('**/executive/results');
  await page.locator('#results-title').waitFor();
  equal([await page.locator('h1').innerText(), await page.locator('.result-row').count()], ['Final Results', 6], 'the next screen: Final Results with the six confirmed interviews');
});
await check('Export CSV of the confirmed schedule: the server\'s file, six rows marked confirmed, UTF-8 names', async () => {
  await page.goto(`${APP}/executive/schedule`);
  await page.locator('#rows-title').waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Export CSV').click()]);
  const lines = await csvOf(download);
  equal([download.suggestedFilename(), lines.length, lines.slice(1).every((l) => l.endsWith('"confirmed"'))], ['clubflow-schedule.csv', 7, true], 'file');
  equal(lines[1], '"A01","Nguyễn Trần Bảo Anh","S241001","Content Writer","2026-11-24","09:00","09:20","Phạm Quang Huy","B203","confirmed"', 'A01');
});

say('');
say('The other screens after the confirmation');
await check('STALE Interview Scheduling with an unsaved change: Save Changes is refused (409 SCHEDULE_CONFIRMED); the change stays visible; the confirmed schedule can be loaded', async () => {
  const sent = await sentDuring(staleSchedule, async () => {
    await button(staleSchedule, 'Save Changes').click();
    await staleSchedule.getByText('The schedule was confirmed in the meantime').waitFor();
  });
  equal([kinds(sent), (await staleSchedule.locator('#row-A04').innerText()).includes('Changed, not saved')], [['PUT /api/schedule/draft'], true], 'refused, kept');
  expect((await staleSchedule.locator('#save-message').innerText()).includes('The interview schedule is confirmed.'), 'the API message');
  await button(staleSchedule, 'Load the confirmed schedule').click();
  await staleSchedule.locator('#rows-title').waitFor();
  equal((await statuses(staleSchedule)).every((s) => s.endsWith('confirmed')), true, 'now the confirmed schedule');
});
await check('STALE Manage campaign: Save as Draft is refused with the API\'s message and the typed value stays; reloaded, the campaign is read-only', async () => {
  await button(staleCampaign, 'Save as Draft').click();
  await staleCampaign.getByText('The draft was not saved').waitFor();
  equal(await staleCampaign.locator('#description').inputValue(), 'Typed before the confirmation and not saved.', 'kept');
  await staleCampaign.reload();
  await staleCampaign.getByText('This campaign is read-only').waitFor();
  equal([await button(staleCampaign, 'Save as Draft').count(), await button(staleCampaign, 'Publish Campaign').count()], [0, 0], 'read-only');
});
await check('STALE Interview setup: Save Changes is refused and the ticked room stays; reloaded, the setup is read-only', async () => {
  await button(staleSetup, 'Save Changes').click();
  await staleSetup.getByText('The interview setup was not saved').waitFor();
  equal(await staleSetup.locator('#roomIds-room-a103').isChecked(), true, 'kept');
  await staleSetup.reload();
  await staleSetup.getByText('This setup is read-only').waitFor();
  equal(await button(staleSetup, 'Save Changes').count(), 0, 'read-only');
});
await check('STALE Application Review: Save note is refused and the note stays; opened again, screening is read-only and the CV still opens', async () => {
  await button(staleReview, 'Save note').click();
  await staleReview.getByText('The note was not saved').waitFor();
  equal(await staleReview.locator('#internalNote').inputValue(), 'A note typed before the confirmation.', 'kept');
  await staleReview.reload();
  await staleReview.getByText('Screening is read-only').waitFor();
  await staleReview.locator('.cv-viewer object').waitFor();
  equal([await button(staleReview, 'Shortlist Candidate').count(), await button(staleReview, 'Reject').count()], [0, 0], 'read-only');
});
await check('the pages sent exactly one confirmation that was accepted, after the one refused by the other tab\'s change', async () => {
  equal(confirms(), ['POST /api/schedule/confirm 409', 'POST /api/schedule/confirm 200'], 'confirmations');
});
await context.close();

say('');
say('What applicants see');
await check('Student A sees A01 and A02 as two interviews of their own, with date, time, room and interviewer; nothing of other applicants', async () => {
  const student = await signedInPage('studentA', '/applicant/applications');
  const p = student.page;
  await p.locator('.my-application').first().waitFor();
  const cards = await p.locator('.my-application').allInnerTexts();
  equal(cards.length, 2, 'two applications');
  expect(cards[0].includes('A01') && cards[0].includes('Interview scheduled') && cards[1].includes('A02') && cards[1].includes('Interview scheduled'), 'both scheduled');
  await p.goto(`${APP}/applicant/applications/A01`);
  await p.locator('.stage-list').waitFor();
  const a01 = await p.locator('.stage-list').innerText();
  await p.goto(`${APP}/applicant/applications/A02`);
  await p.locator('.stage-list').waitFor();
  const a02 = await p.locator('.stage-list').innerText();
  expect(a01.includes('Tue, 24 Nov 2026, 09:00–09:20, room B203, with Phạm Quang Huy.'), `A01: ${a01}`);
  expect(a02.includes('Tue, 24 Nov 2026, 09:20–09:40, room A101, with Trương Mỹ Duyên.'), `A02: ${a02}`);
  await p.goto(`${APP}/applicant/applications/A03`);
  await p.getByText('This application belongs to another applicant').waitFor();
  await student.context.close();
});

say('');
await check('what the pages sent during the whole run', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/schedule', 'GET /api/interview-setup', 'GET /api/campaign', 'GET /api/campaign/draft', 'GET /api/applications',
  'PUT /api/campaign/draft', 'POST /api/campaign/publish', 'POST /api/campaign/close-applications', 'PUT /api/interview-setup',
  'POST /api/schedule/draft/check', 'PUT /api/schedule/draft', 'POST /api/schedule/confirm', 'GET /api/exports/schedule', 'GET /api/results',
  ...['A01', 'A02', 'A03'].flatMap((id) => [`GET /api/applications/${id}`, `GET /api/applications/${id}/cv`, `PATCH /api/applications/${id}`]),
  'GET /api/my/applications', 'GET /api/my/applications/A01', 'GET /api/my/applications/A02', 'GET /api/my/applications/A03',
], null));
say('');
say('Requests that changed something, as the mock logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c9-confirm.txt');
