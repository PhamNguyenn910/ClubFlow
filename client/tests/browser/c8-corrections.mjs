// Optional browser check of two corrections of Interview Scheduling made in the phase of C10 and
// C11 (see README.md beside this file):
//  - an assignment the returned data already shows to be invalid is not sent, while a valid one
//    that only overlaps another interview is still checked by the server; a real 400 still comes
//    back when the screen's data is out of date;
//  - once a change is refused with 409 SCHEDULE_CONFIRMED, the screen stays read-only.
import {
  APP, apiCall, atThreeWidths, check, equal, errorOf, expect, finish, focused, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const rowOf = (page, id) => page.locator(`#row-${id}`);
async function openEditor(page, id) {
  await page.locator(`#row-action-${id}`).click();
  await page.locator('#editor-title').waitFor();
}
async function choose(page, { startTime, interviewerId, roomId }) {
  if (startTime !== undefined) await page.locator('#startTime').selectOption(startTime);
  if (interviewerId !== undefined) await page.locator('#interviewerId').selectOption(interviewerId);
  if (roomId !== undefined) await page.locator('#roomId').selectOption(roomId);
}
/** Apply and check: what was sent, and the status the server answered the check with. */
async function applied(page) {
  let status = null;
  const sent = await sentDuring(page, async () => {
    const answered = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/schedule/draft/check');
    await button(page, 'Apply and check').click();
    status = (await answered).status();
    await page.waitForTimeout(200);
  });
  return { sent: kinds(sent), status };
}
/** The whole interview setup as the API returns it, in the shape PUT /api/interview-setup takes. */
async function setupBody(change) {
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  return change({
    slotMinutes: setup.slotMinutes,
    roomIds: setup.rooms.filter((r) => r.selected).map((r) => r.id),
    interviewers: setup.interviewers.map((i) => ({ id: i.id, positionIds: i.positionIds, availability: i.availability })),
  });
}

say(`Corrections of Interview Scheduling. App: ${APP}; mock API (default fixture) started by this script. ${new Date().toISOString()}`);
await startMock();
await startApp();

say('');
say('Known invalid assignments are not sent; valid overlaps are');
let { context, page } = await signedInPage('exec', '/executive/schedule');
await page.locator('#rows-title').waitFor();
await check('a slot outside the applicant\'s windows: refused before sending, the message on the field, the choice kept, focus on it', async () => {
  await openEditor(page, 'A04'); // A04 chose 10:00–11:00, 11:00–12:00 and 14:00–15:00
  await choose(page, { startTime: '09:00' });
  const sent = await sentDuring(page, async () => {
    await button(page, 'Apply and check').click();
    await page.locator('#startTime-error').waitFor();
    await page.waitForTimeout(300);
  });
  equal([kinds(sent), await errorOf(page, 'startTime'), await page.locator('#startTime').inputValue(), await focused(page)],
    [[], 'Lê Hoàng Gia Bảo is not available at 09:00–09:20 (chosen windows: 10:00–11:00, 11:00–12:00, 14:00–15:00).', '09:00', 'startTime'], 'nothing sent');
  expect((await page.locator('#editor-message').innerText()).includes('Nothing was sent'), 'the editor says nothing was sent');
  return atThreeWidths(page, 'c8 assignment refused before sending');
});
await check('an interviewer whose one availability span does not hold the whole slot: refused before sending', async () => {
  await choose(page, { startTime: '11:20' }); // Phạm Quang Huy is available 09:00–11:00
  const sent = await sentDuring(page, async () => {
    await button(page, 'Apply and check').click();
    await page.locator('#interviewerId-error').waitFor();
    await page.waitForTimeout(300);
  });
  equal([kinds(sent), await errorOf(page, 'startTime'), await errorOf(page, 'interviewerId'), await focused(page)],
    [[], null, 'Phạm Quang Huy is not available at 11:20–11:40 (available: 09:00–11:00).', 'interviewerId'], 'nothing sent');
});
await check('an empty choice: refused before sending with the field named', async () => {
  await choose(page, { startTime: '10:00', roomId: '' });
  const sent = await sentDuring(page, async () => {
    await button(page, 'Apply and check').click();
    await page.locator('#roomId-error').waitFor();
    await page.waitForTimeout(300);
  });
  equal([kinds(sent), await errorOf(page, 'roomId')], [[], 'Choose a room.'], 'nothing sent');
  await button(page, 'Cancel').click();
});
await check('a valid slot outside the generation window stays selectable and is checked by the server (+ Assign Slot A06 at 15:00)', async () => {
  await openEditor(page, 'A06');
  await choose(page, { startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' });
  const result = await applied(page);
  equal([result, await rowOf(page, 'A06').getAttribute('data-status')], [{ sent: ['POST /api/schedule/draft/check'], status: 200 }, 'proposed'], 'checked and proposed');
});
await check('a valid assignment whose interviewer and room are busy at that time is sent, and the server marks the overlap (A05 into A03\'s room at 09:00)', async () => {
  await openEditor(page, 'A05');
  await choose(page, { startTime: '09:00', interviewerId: 'u-int-design', roomId: 'room-a101' }); // Vũ Thanh Trúc and A101 are busy with A03 then
  const result = await applied(page);
  equal(result, { sent: ['POST /api/schedule/draft/check'], status: 200 }, 'the check was sent and answered');
  const conflicts = await page.locator('#row-A05 [data-conflict]').evaluateAll((list) => list.map((li) => `${li.dataset.conflict}:${li.dataset.with}`));
  equal([await rowOf(page, 'A05').getAttribute('data-status'), conflicts, await rowOf(page, 'A03').getAttribute('data-status')], ['conflict', ['interviewer:A03', 'room:A03'], 'conflict'], 'a real conflict');
});
await check('data out of date: a room deselected in another session is still offered here; the server refuses it with a real 400 on the field', async () => {
  const changed = await apiCall('PUT', '/api/interview-setup', { json: await setupBody((b) => ({ ...b, roomIds: ['room-a101'] })) });
  equal(changed.status, 200, 'another session: B203 is no longer selected');
  await openEditor(page, 'A04');
  await choose(page, { startTime: '10:00', interviewerId: 'u-int-content', roomId: 'room-b203' });
  const result = await applied(page);
  equal(result, { sent: ['POST /api/schedule/draft/check'], status: 400 }, 'sent, because this screen still knows B203 as selected, and refused');
  await page.locator('#roomId-error').waitFor();
  equal([await errorOf(page, 'roomId'), await page.locator('#roomId').inputValue()], ['Room B203 is not selected for this campaign.', 'room-b203'], 'the server\'s message on the field, the choice kept');
  expect((await page.locator('#editor-message').innerText()).includes('The change was not accepted'), 'the refusal is reported');
});
await context.close();

say('');
say('A screen loaded before the confirmation stays read-only after 409 SCHEDULE_CONFIRMED');
await startMock();
({ context, page } = await signedInPage('exec', '/executive/schedule'));
await page.locator('#rows-title').waitFor();
await check('a change checked before the confirmation, then the schedule confirmed through the API by another session', async () => {
  await openEditor(page, 'A06');
  await choose(page, { startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' });
  await applied(page);
  const steps = [];
  for (const id of ['A01', 'A02']) steps.push((await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } })).status);
  steps.push((await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } })).status);
  steps.push((await apiCall('PUT', '/api/schedule/draft', { json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } })).status);
  steps.push((await apiCall('POST', '/api/campaign/close-applications')).status);
  steps.push((await apiCall('POST', '/api/schedule/confirm')).status);
  equal([steps, (await apiCall('GET', '/api/schedule')).body.state], [[200, 200, 200, 200, 200, 200], 'confirmed'], 'preparation through the API');
  equal([await rowOf(page, 'A06').innerText().then((t) => t.includes('Changed, not saved')), await page.locator('.schedule-row button').count() > 0], [true, true], 'this screen still shows its draft with actions');
});
const offered = async (page) => ({
  rowActions: await page.locator('.schedule-row button').count(),
  generate: await page.locator('#windowStart').isDisabled(),
  save: await button(page, 'Save Changes').isDisabled(),
  discard: await button(page, 'Discard unsaved changes').isDisabled(),
  approve: await button(page, 'Approve & Confirm Schedule').isDisabled(),
  apply: await button(page, 'Apply and check').count(),
  export: await button(page, 'Export CSV').isDisabled(),
});
const LOCKED = { rowActions: 0, generate: true, save: true, discard: true, approve: true, apply: 0, export: false };
await check('the next change gets the real 409: every change is switched off and stays off, the unsaved change is kept for reference, viewing and export stay', async () => {
  await openEditor(page, 'A05');
  await choose(page, { startTime: '09:20' });
  const result = await applied(page);
  equal(result, { sent: ['POST /api/schedule/draft/check'], status: 409 }, 'the refused check');
  await page.getByText('The schedule was confirmed in the meantime', { exact: true }).waitFor();
  equal(await offered(page), LOCKED, 'right after the 409');
  const state = await page.locator('#schedule-state').innerText();
  expect(state.includes('Confirmed elsewhere: this view is out of date') && !state.includes('Confirmed 2'), `the old draft is not labelled as the confirmed schedule: ${state}`);
  equal([await rowOf(page, 'A06').innerText().then((t) => t.includes('Changed, not saved')), await page.locator('#startTime').inputValue()], [true, '09:20'], 'the unsaved change and the refused choice are still shown');
  expect((await page.locator('#editor-message').innerText()).includes('nothing can be changed here'), 'the editor says it is locked');
  await button(page, 'Close').click();
  equal(await offered(page), LOCKED, 'after the editor is closed');
  equal(await page.locator('#confirm-note').innerText(), 'The server says the schedule is already confirmed. Load the confirmed schedule to see it.', 'why confirmation is off');
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Export CSV').click()]);
  equal(download.suggestedFilename(), 'clubflow-schedule.csv', 'the export still works');
  return atThreeWidths(page, 'c8 locked after confirmation elsewhere');
});
await check('Load the confirmed schedule shows the server\'s confirmed rows, without asking about the unsaved change', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Load the confirmed schedule').click();
    await page.locator('.confirmed-mark').waitFor();
  });
  expect(kinds(sent).includes('GET /api/schedule'), 'the schedule was read again');
  const statuses = await page.locator('.schedule-row').evaluateAll((list) => list.map((li) => li.dataset.status));
  equal([statuses.length, statuses.every((s) => s === 'confirmed'), await page.locator('dialog[open]').count()], [6, true, 0], 'six confirmed rows, no dialog');
});
await context.close();
await finish('c8-corrections.txt');
