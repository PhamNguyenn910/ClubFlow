// Optional browser check of C8 (Interview Scheduling) with the default fixture: the seeded draft,
// generating through the screens (shortlisting A01 and A02 first), the slot editor (Edit, Resolve,
// + Assign Slot, removal), real conflicts of each type, an assignment refused before sending, checking without
// saving, Save Changes, Discard, leaving with unsaved changes, and the CSV export of a draft.
// See README.md beside this file.
import {
  APP, apiCall, atThreeWidths, check, checkBrowserRequests, equal, errorOf, expect, finish, focused, mark, mutationLines,
  sameDocument, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const schedule = async () => (await apiCall('GET', '/api/schedule')).body;
const assignments = (s) => Object.fromEntries(s.rows.map((r) => [r.applicationId, r.startTime ? `${r.startTime} ${r.interviewerId} ${r.roomId}` : null]));
const statusesOf = (s) => Object.fromEntries(s.rows.map((r) => [r.applicationId, r.status]));
/** The rows as the screen shows them. */
const rowsOnScreen = (page) => page.locator('.schedule-row').evaluateAll((list) => list.map((li) => {
  const dd = [...li.querySelectorAll('.schedule-row-facts dd')].map((d) => d.textContent);
  return {
    id: li.querySelector('.review-row-id').textContent,
    status: li.dataset.status,
    label: li.querySelector('.schedule-row-head .badge').textContent,
    changed: li.textContent.includes('Changed, not saved'),
    interview: dd[3],
    interviewer: dd[4],
    room: dd[5],
    reason: li.querySelector('[data-reason]') ? li.querySelector('[data-reason]').textContent.replace('Why it has no interview: ', '') : null,
    conflicts: [...li.querySelectorAll('[data-conflict]')].map((c) => `${c.dataset.conflict}:${c.dataset.with}`),
    action: li.querySelector('button') ? li.querySelector('button').textContent : null,
  };
}));
const statsOnScreen = (page) => page.locator('.schedule-stats [data-stat]').evaluateAll((list) => Object.fromEntries(list.map((dd) => [dd.dataset.stat, Number(dd.textContent)])));
const blockersOnScreen = (page) => page.locator('#blockers-title ~ .blocker-list .blocker').evaluateAll((list) => list.map((li) => li.dataset.blocker));
/** The counts the screen should show, counted from the API's rows. */
function countsOf(s) {
  const c = { total: s.rows.length, proposed: 0, unassigned: 0, conflict: 0, confirmed: 0 };
  for (const r of s.rows) c[r.status] += 1;
  return c;
}
/** True when no two rows of a schedule overlap for the same applicant, interviewer or room. */
function noOverlap(s, minutes, studentOf) {
  const min = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const placed = s.rows.filter((r) => r.startTime);
  for (const a of placed) {
    for (const b of placed) {
      if (a === b) continue;
      const overlap = min(a.startTime) < min(b.startTime) + minutes && min(b.startTime) < min(a.startTime) + minutes;
      if (overlap && (a.interviewerId === b.interviewerId || a.roomId === b.roomId || studentOf[a.applicationId] === studentOf[b.applicationId])) return false;
    }
  }
  return true;
}
async function openEditor(page, id) {
  await page.locator(`#row-action-${id}`).click();
  await page.locator('#editor-title').waitFor();
}
async function choose(page, { startTime, interviewerId, roomId }) {
  if (startTime !== undefined) await page.locator('#startTime').selectOption(startTime);
  if (interviewerId !== undefined) await page.locator('#interviewerId').selectOption(interviewerId);
  if (roomId !== undefined) await page.locator('#roomId').selectOption(roomId);
}
/** Apply and check, waiting for the answer of the check and for the screen to show it. */
async function applyAndCheck(page, action = () => button(page, 'Apply and check').click()) {
  const sent = await sentDuring(page, async () => {
    const answered = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/schedule/draft/check');
    await action();
    await answered;
    await page.waitForFunction(() => !document.querySelector('#editor-title') || !/Checking/.test(document.body.innerText));
    await page.waitForTimeout(100);
  });
  return sent;
}

say(`C8 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
const studentOf = { A01: 'u-studenta', A02: 'u-studenta', A03: 's3', A04: 's4', A05: 's5', A06: 's6', A07: 's7', A08: 's8' };

say('');
say('The seeded draft');
const { context, page } = await signedInPage('exec', '/executive/schedule');
await page.locator('#rows-title').waitFor();
await check('the address opens the screen directly: title, one h1, the draft with its parameters and timestamps as the API sent them', async () => {
  const s = await schedule();
  const facts = await page.locator('section[aria-labelledby="status-title"] .facts').innerText();
  equal([await page.title(), await page.locator('h1').innerText(), await page.locator('#schedule-state .badge').first().innerText(), s.state], ['Interview Scheduling | ClubFlow', 'Interview Scheduling', 'Draft', 'draft'], 'title, h1, state');
  for (const text of ['Tue, 24 Nov 2026', '09:00–12:00', '20 minutes', '11 Nov 2026, 15:00', '11 Nov 2026, 15:20', 'Not confirmed']) expect(facts.includes(text), `"${text}" is not among the facts: ${facts}`);
  equal([await page.locator('#date').inputValue(), await page.locator('#windowStart').inputValue(), await page.locator('#windowEnd').inputValue(), await page.locator('#slotMinutes').inputValue()],
    [s.parameters.date, s.parameters.windowStart, s.parameters.windowEnd, String(s.parameters.slotMinutes)], 'the form starts with the parameters of the draft');
  // the date is a real field (rubric C8: choose the date), limited to the campaign's interview date
  equal([await page.locator('#date').getAttribute('readonly'), await page.locator('#date').isEditable(), await page.locator('#date').getAttribute('min'), await page.locator('#date').getAttribute('max')],
    [null, true, s.parameters.date, s.parameters.date], 'the date field: editable, limited to the interview date');
});
await check('the statistics are counted from the API\'s rows and add up: 4 shortlisted = 1 proposed + 1 unassigned + 2 conflict', async () => {
  const s = await schedule();
  equal(await statsOnScreen(page), countsOf(s), 'statistics');
  equal(countsOf(s), { total: 4, proposed: 1, unassigned: 1, conflict: 2, confirmed: 0 }, 'the seeded draft');
  expect((await page.locator('#counts-sum').innerText()).includes('1 proposed + 1 unassigned + 2 conflict + 0 confirmed = 4 shortlisted applications'), 'the sum');
});
await check('every row as the API sent it: the unassigned reason, and each conflict names the other application and the interviewer', async () => {
  const s = await schedule();
  const rows = await rowsOnScreen(page);
  equal(rows.map((r) => [r.id, r.status, r.label]), s.rows.map((r) => [r.applicationId, r.status, { proposed: 'Proposed', unassigned: 'Unassigned', conflict: 'Conflict' }[r.status]]), 'ids, order, statuses');
  const a06 = s.rows.find((r) => r.applicationId === 'A06');
  equal([rows[3].reason, rows[3].interview, rows[3].action], [a06.reason, 'Not assigned', '+ Assign Slot'], 'A06');
  equal([rows[0].conflicts, rows[2].conflicts, rows[0].action, rows[1].action], [['interviewer:A05'], ['interviewer:A03'], 'Resolve', 'Edit'], 'A03 and A05');
  const text = await page.locator('#row-A03').innerText();
  expect(text.includes('Vũ Thanh Trúc is also interviewing A05 at 09:00–09:20.'), 'the API message of the conflict');
});
await check('the blockers are the API\'s, in its order, each with where it is cleared; Approve & Confirm Schedule is off and says why', async () => {
  const s = await schedule();
  equal(await blockersOnScreen(page), s.blockers.map((b) => b.code), 'codes');
  equal(s.blockers.map((b) => b.code), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS'], 'the seeded blockers');
  const open = page.locator('[data-blocker="APPLICATIONS_OPEN"]');
  equal(await open.getByRole('link').getAttribute('href'), '/executive/campaign', 'applications open');
  equal(await page.locator('[data-blocker="UNREVIEWED_APPLICATIONS"]').getByRole('link').evaluateAll((l) => l.map((a) => a.getAttribute('href'))),
    ['/executive/applications?status=submitted', '/executive/applications/A01?status=submitted', '/executive/applications/A02?status=submitted'], 'unreviewed');
  equal(await page.locator('[data-blocker="UNASSIGNED_INTERVIEWS"] button').allInnerTexts(), ['+ Assign Slot to A06'], 'unassigned');
  equal(await page.locator('[data-blocker="SCHEDULE_CONFLICTS"] button').allInnerTexts(), ['Resolve A03', 'Resolve A05'], 'conflicts');
  const approve = button(page, 'Approve & Confirm Schedule');
  equal([await approve.isDisabled(), await page.locator('#confirm-note').innerText()], [true, '4 blockers stop confirmation; each is listed under “Before confirming” with where to clear it.'], 'Approve');
  return atThreeWidths(page, 'c8 seeded draft');
});
await check('Resolve from the blocker opens the editor; a check is shown as unsaved and stores nothing: savedAt stays 11 Nov 15:20; Discard goes back', async () => {
  const before = await schedule();
  await page.locator('[data-blocker="SCHEDULE_CONFLICTS"]').getByRole('button', { name: 'Resolve A05' }).click();
  await page.locator('#editor-title').waitFor();
  equal([await page.locator('#editor-title').innerText(), await focused(page), await page.locator('#startTime').inputValue(), await page.locator('#interviewerId').inputValue(), await page.locator('#roomId').inputValue()],
    ['Resolve the conflict of A05', 'editor-title', '09:00', 'u-int-design', 'room-b203'], 'editor');
  await choose(page, { startTime: '09:20' });
  const sent = await applyAndCheck(page);
  equal([kinds(sent), sent[0].body], [['POST /api/schedule/draft/check'], { rows: [{ applicationId: 'A05', startTime: '09:20', interviewerId: 'u-int-design', roomId: 'room-b203' }] }], 'the check');
  const rows = await rowsOnScreen(page);
  equal(rows.map((r) => [r.id, r.status, r.changed]), [['A03', 'proposed', false], ['A04', 'proposed', false], ['A05', 'proposed', true], ['A06', 'unassigned', false]], 'the checked draft');
  const after = await schedule();
  equal([after.savedAt, assignments(after)], [before.savedAt, assignments(before)], 'nothing stored');
  expect((await page.locator('#schedule-state').innerText()).includes('1 unsaved change'), 'the unsaved badge');
  expect((await page.locator('section[aria-labelledby="status-title"] .facts').innerText()).includes('11 Nov 2026, 15:20'), 'the saved time shown is the stored one');
  equal(await blockersOnScreen(page), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS', 'UNASSIGNED_INTERVIEWS'], 'the blockers after the change');
  await button(page, 'Discard unsaved changes').click();
  const discard = await sentDuring(page, async () => {
    await inDialog(page, 'Discard unsaved changes').click();
    await page.getByText('Unsaved changes discarded').waitFor();
  });
  equal([kinds(discard), (await rowsOnScreen(page)).map((r) => r.status)], [[], ['conflict', 'proposed', 'conflict', 'unassigned']], 'after Discard');
});

say('');
say('Generating through the screens');
await check('Application Review: A01 and A02 shortlisted in the drawer; Continue to Interview Scheduling; both are rows of their own, unassigned with the API\'s reason', async () => {
  for (const id of ['A01', 'A02']) {
    await page.goto(`${APP}/executive/applications/${id}`);
    await page.locator('#internalNote').waitFor();
    await button(page, 'Shortlist Candidate').click();
    await page.getByText('Application shortlisted').waitFor();
  }
  await page.getByRole('link', { name: 'Continue to Interview Scheduling' }).click();
  await page.waitForURL('**/executive/schedule');
  await page.locator('#rows-title').waitFor();
  const s = await schedule();
  const rows = await rowsOnScreen(page);
  equal(rows.map((r) => r.id), ['A01', 'A02', 'A03', 'A04', 'A05', 'A06'], 'rows');
  equal([rows[0].status, rows[1].status, rows[0].reason, rows[1].reason], ['unassigned', 'unassigned', s.rows[0].reason, s.rows[1].reason], 'A01 and A02');
  equal(await blockersOnScreen(page), s.blockers.map((b) => b.code), 'blockers');
});
await check('invalid parameters: an end before the start, and a window with no slot, are refused before sending with the API\'s words; the API refuses the same window; the values and the draft stay', async () => {
  const before = await schedule();
  await page.locator('#windowStart').fill('11:00');
  await page.locator('#windowEnd').fill('10:00');
  const local = await sentDuring(page, async () => {
    await button(page, 'Generate Draft').click();
    await page.locator('#windowEnd-error').waitFor();
  });
  equal([kinds(local), await errorOf(page, 'windowEnd'), await focused(page)], [[], 'The end of the time window must be later than its start (11:00).', 'windowEnd'], 'local');
  await page.locator('#windowStart').fill('13:00');
  await page.locator('#windowEnd').fill('13:30');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Generate Draft').click();
    await page.waitForFunction(() => (document.querySelector('#windowEnd-error') || {}).textContent === 'No interview slot of 20 minutes lies between 13:00 and 13:30.');
  });
  equal([kinds(sent), await page.locator('dialog[open]').count()], [[], 0], 'nothing sent, no question asked');
  equal([await errorOf(page, 'windowEnd'), await page.locator('#windowStart').inputValue(), await page.locator('#windowEnd').inputValue(), await focused(page)],
    ['No interview slot of 20 minutes lies between 13:00 and 13:30.', '13:00', '13:30', 'windowEnd'], 'the message on its field, values kept');
  const api = await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '13:00', windowEnd: '13:30', slotMinutes: 20 } });
  equal([api.status, api.body.error.fields], [400, [{ field: 'windowEnd', message: 'No interview slot of 20 minutes lies between 13:00 and 13:30.' }]], 'the API refuses the same window with the same words');
  equal(assignments(await schedule()), assignments(before), 'the draft did not change');
  return atThreeWidths(page, 'c8 generate refused');
});
await check('Generate Draft asks first (a draft exists), sends exactly date, window and duration, and shows the new draft at once: no overlap, A06 unassigned with its reason', async () => {
  await page.locator('#windowStart').fill('09:00');
  await page.locator('#windowEnd').fill('12:00');
  await mark(page);
  await button(page, 'Generate Draft').click();
  const dialogText = await page.locator('dialog[open]').innerText();
  expect(dialogText.includes('The whole draft is replaced'), 'the dialog says what is replaced');
  const sent = await sentDuring(page, async () => {
    await inDialog(page, 'Generate Draft').click();
    await page.getByText('Draft generated').waitFor();
  });
  equal([kinds(sent), sent[0].body], [['POST /api/schedule/generate', 'GET /api/interview-setup'], { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }], 'requests');
  const s = await schedule();
  equal(assignments(s), {
    A01: '09:00 u-int-content room-a101', A02: '09:20 u-int-comms room-a101', A03: '09:00 u-int-design room-b203', A04: '10:00 u-int-content room-a101', A05: '09:20 u-int-design room-b203', A06: null,
  }, 'First-Fit by the server');
  expect(noOverlap(s, 20, studentOf), 'a generated draft has no overlap');
  const rows = await rowsOnScreen(page);
  equal(rows.map((r) => [r.id, r.status, r.interview]), s.rows.map((r) => [r.applicationId, r.status, r.startTime ? `${r.startTime}–${r.endTime}` : 'Not assigned']), 'the screen shows it');
  equal([rows[5].reason, await statsOnScreen(page), await sameDocument(page), await focused(page)], [s.rows[5].reason, countsOf(s), true, 'generate-message'], 'A06, statistics, no reload, focus');
});
await check('a new slot duration: generating with 30 minutes changes every row and the setup, and Interview setup shows 30 at once; 20 again afterwards', async () => {
  await page.locator('#slotMinutes').selectOption('30');
  await button(page, 'Generate Draft').click();
  expect((await page.locator('dialog[open]').innerText()).includes('becomes 30 minutes'), 'the dialog names the new duration');
  await inDialog(page, 'Generate Draft').click();
  await page.getByText('The slot duration of the campaign is now 30 minutes').waitFor();
  const s = await schedule();
  equal([s.parameters.slotMinutes, s.slots[0], (await apiCall('GET', '/api/interview-setup')).body.slotMinutes], [30, { startTime: '09:00', endTime: '09:30' }, 30], 'server');
  expect((await rowsOnScreen(page)).every((r) => r.interview === 'Not assigned' || /^\d\d:(00|30)–\d\d:(00|30)$/.test(r.interview)), 'rows of 30 minutes');
  await page.getByRole('link', { name: 'Interview setup', exact: true }).first().click();
  await page.locator('input[name="slotMinutes"]').first().waitFor();
  const setupValue = await page.locator('input[name="slotMinutes"]:checked').getAttribute('id');
  await page.getByRole('link', { name: 'Schedule', exact: true }).first().click();
  await page.locator('#rows-title').waitFor();
  await page.locator('#slotMinutes').selectOption('20');
  await button(page, 'Generate Draft').click();
  await inDialog(page, 'Generate Draft').click();
  await page.getByText('Draft generated').waitFor();
  equal([setupValue, (await schedule()).parameters.slotMinutes], ['slotMinutes-30', 20], 'Interview setup in step (30 minutes chosen), then 20 again');
});

say('');
say('Editing by hand: Edit, Resolve, + Assign Slot, removal');
const saved = await schedule();
await check('Edit A02 onto A01\'s slot: the server marks both rows as conflict, the same applicant and the same room, each naming the other; nothing is stored', async () => {
  await openEditor(page, 'A02');
  equal([await page.locator('#editor-title').innerText(), await page.locator('#startTime').inputValue(), await page.locator('#interviewerId').inputValue(), await page.locator('#roomId').inputValue()],
    ['Edit the interview of A02', '09:20', 'u-int-comms', 'room-a101'], 'the editor starts with the assignment');
  equal(await page.locator('#interviewerId option').allInnerTexts(), ['Choose an interviewer', 'Trương Mỹ Duyên, available 09:00–11:00, 15:00–16:00'], 'only the interviewers of the position, with their availability');
  equal(await page.locator('#roomId option').allInnerTexts(), ['Choose a room', 'A101', 'B203'], 'only the selected rooms');
  const slotGroups = await page.locator('#startTime optgroup').evaluateAll((list) => list.map((g) => [g.label, g.children.length]));
  equal(slotGroups, [['Inside the windows the applicant chose', 9], ['Outside the applicant\'s windows', 6]], 'every slot of the day, in two groups');
  await choose(page, { startTime: '09:00' });
  const sent = await applyAndCheck(page);
  equal(sent[0].body, { rows: [{ applicationId: 'A02', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] }, 'the check');
  const rows = await rowsOnScreen(page);
  equal([rows[0].status, rows[0].conflicts, rows[1].status, rows[1].conflicts, rows[1].changed], ['conflict', ['applicant:A02', 'room:A02'], 'conflict', ['applicant:A01', 'room:A01'], true], 'A01 and A02');
  expect((await page.locator('#row-A01').innerText()).includes('Nguyễn Trần Bảo Anh is also scheduled for A02 at 09:00–09:20.'), 'the applicant conflict in the API\'s words');
  equal(assignments(await schedule()), assignments(saved), 'stored draft unchanged');
  equal(await focused(page), 'changes-message', 'focus on what the check did');
});
await check('a second edit (A05 onto A03\'s interviewer and room): the check sends both unsaved changes; an interviewer conflict and a room conflict appear', async () => {
  await openEditor(page, 'A05');
  await choose(page, { startTime: '09:00' });
  const sent = await applyAndCheck(page);
  equal(sent[0].body.rows.map((r) => `${r.applicationId} ${r.startTime} ${r.interviewerId} ${r.roomId}`), ['A02 09:00 u-int-comms room-a101', 'A05 09:00 u-int-design room-b203'], 'both changes in one check');
  const rows = await rowsOnScreen(page);
  equal([rows[2].id, rows[2].conflicts, rows[4].id, rows[4].conflicts], ['A03', ['interviewer:A05', 'room:A05'], 'A05', ['interviewer:A03', 'room:A03']], 'A03 and A05');
  equal([(await statsOnScreen(page)).conflict, await blockersOnScreen(page)], [4, ['APPLICATIONS_OPEN', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS']], 'statistics and blockers of the checked draft');
  equal(assignments(await schedule()), assignments(saved), 'stored draft unchanged');
  return atThreeWidths(page, 'c8 unsaved conflicts');
});
await check('an invalid assignment is not sent: the message is on the field, in the words the API uses for it, the choices stay, the list and the earlier changes are as they were', async () => {
  // Since Phase 07 the editor refuses what the returned data already shows to be invalid. The
  // server's own 400 for a screen whose data is out of date is checked in c8-corrections.mjs.
  const before = await rowsOnScreen(page);
  await openEditor(page, 'A04');
  await choose(page, { startTime: '09:00' });
  expect((await page.locator('#startTime option:checked').innerText()).includes('applicant not available'), 'the option says the applicant did not choose it');
  const local = async (field) => sentDuring(page, async () => {
    await button(page, 'Apply and check').click();
    await page.locator(`#${field}-error`).waitFor();
    await page.waitForTimeout(300);
  });
  equal(kinds(await local('startTime')), [], 'nothing was sent');
  const message = 'Lê Hoàng Gia Bảo is not available at 09:00–09:20 (chosen windows: 10:00–11:00, 11:00–12:00, 14:00–15:00).';
  equal([await errorOf(page, 'startTime'), await page.locator('#startTime').inputValue(), await focused(page)], [message, '09:00', 'startTime'], 'the message, the value, the focus');
  const direct = await apiCall('POST', '/api/schedule/draft/check', { json: { rows: [{ applicationId: 'A04', startTime: '09:00', interviewerId: 'u-int-content', roomId: 'room-a101' }] } });
  equal([direct.status, direct.body.error.code, direct.body.error.fields], [400, 'VALIDATION_FAILED', [{ field: 'rows[0].startTime', message }]], 'the API refuses the same assignment with the same words (direct request)');
  equal(await rowsOnScreen(page), before, 'the list did not change');
  await choose(page, { startTime: '11:20' });
  equal(kinds(await local('interviewerId')), [], 'nothing was sent');
  equal([await errorOf(page, 'startTime'), await errorOf(page, 'interviewerId')], [null, 'Phạm Quang Huy is not available at 11:20–11:40 (available: 09:00–11:00).'], 'one interviewer span must hold the slot');
  return atThreeWidths(page, 'c8 editor refused');
});
await check('Resolve both conflicts by moving A02 and A05 back; the conflicts disappear from every row', async () => {
  await button(page, 'Cancel').click();
  equal(await focused(page), 'row-action-A04', 'Cancel returns the focus to the row');
  await openEditor(page, 'A02');
  equal(await page.locator('#editor-title').innerText(), 'Resolve the conflict of A02', 'title');
  await choose(page, { startTime: '09:20' });
  await applyAndCheck(page);
  await openEditor(page, 'A05');
  await choose(page, { startTime: '09:20' });
  const sent = await applyAndCheck(page);
  equal(sent[0].body.rows.length, 2, 'one change per application');
  equal((await rowsOnScreen(page)).map((r) => r.status), ['proposed', 'proposed', 'proposed', 'proposed', 'proposed', 'unassigned'], 'statuses');
});
await check('+ Assign Slot gives A06 a slot outside the generation window (15:00) with the one interviewer for Event Coordinator', async () => {
  await openEditor(page, 'A06');
  equal([await page.locator('#editor-title').innerText(), await page.locator('#startTime').inputValue()], ['Assign a slot to A06', ''], 'empty editor');
  await choose(page, { startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' });
  await applyAndCheck(page);
  const a06 = (await rowsOnScreen(page)).find((r) => r.id === 'A06');
  equal([a06.status, a06.interview, a06.interviewer, a06.room, a06.changed], ['proposed', '15:00–15:20', 'Trương Mỹ Duyên', 'A101', true], 'A06');
});
await check('Remove the interview sends all three values null; A04 becomes unassigned with the API\'s reason and stays shortlisted', async () => {
  await openEditor(page, 'A04');
  const sent = await applyAndCheck(page, () => button(page, 'Remove the interview').click());
  const row = sent[0].body.rows.find((r) => r.applicationId === 'A04');
  equal(row, { applicationId: 'A04', startTime: null, interviewerId: null, roomId: null }, 'all null');
  const a04 = (await rowsOnScreen(page)).find((r) => r.id === 'A04');
  equal([a04.status, a04.reason, a04.action], ['unassigned', 'Not scheduled yet. Generate the draft or assign a slot.', '+ Assign Slot'], 'A04');
  equal((await apiCall('GET', '/api/applications/A04')).body.screening.status, 'shortlisted', 'still shortlisted');
  equal(assignments(await schedule()), assignments(saved), 'still nothing stored');
});
await check('leaving with unsaved changes asks first: Stay keeps everything; a reload asks the browser\'s own question', async () => {
  await page.getByRole('link', { name: 'Applications', exact: true }).first().click();
  await page.locator('dialog[open]').getByText('Leave Interview Scheduling?').waitFor();
  await inDialog(page, 'Stay here').click();
  let asked = null;
  page.once('dialog', (dialog) => { asked = dialog.type(); dialog.dismiss().catch(() => {}); });
  await page.reload({ timeout: 2000 }).catch(() => {});
  equal([new URL(page.url()).pathname, asked, (await rowsOnScreen(page)).filter((r) => r.changed).map((r) => r.id)], ['/executive/schedule', 'beforeunload', ['A02', 'A04', 'A05', 'A06']], 'still here, still unsaved');
});
await check('Export CSV while changes are unsaved: the file is the saved draft, as the server wrote it, and the screen says the changes are not in it', async () => {
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Export CSV').click()]);
  const text = (await download.createReadStream().then((stream) => new Promise((resolve) => { const parts = []; stream.on('data', (d) => parts.push(d)); stream.on('end', () => resolve(Buffer.concat(parts).toString('utf8'))); })));
  const lines = text.replace(/^﻿/, '').split('\r\n').filter(Boolean);
  equal([download.suggestedFilename(), lines[0]], ['clubflow-schedule.csv', '"Application ID","Applicant","Student ID","Position","Date","Start","End","Interviewer","Room","Status"'], 'name and header');
  equal(lines.slice(1).map((l) => l.split('","')[0].replace('"', '')), saved.rows.map((r) => r.applicationId), 'one line per stored row');
  expect(lines[1].includes('"Nguyễn Trần Bảo Anh"') && lines[3].includes('"Võ Trần Minh Khánh Ngọc"'), 'Vietnamese names in UTF-8');
  equal(lines[6], '"A06","Trần Đình Khánh","S241323","Event Coordinator","2026-11-24","","","","","unassigned"', 'A06 as stored: unassigned, empty time, interviewer and room');
  expect((await page.locator('#export-message').innerText()).includes('4 unsaved changes were not part of it'), 'the screen says so');
});
await check('Save Changes sends every unsaved change in one PUT and shows the stored draft: conflicts gone, A04 unassigned, A06 at 15:00; a reload shows the same', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await page.getByText('Changes saved').waitFor();
  });
  equal([kinds(sent), sent[0].body.rows.map((r) => r.applicationId)], [['PUT /api/schedule/draft'], ['A02', 'A05', 'A06', 'A04']], 'request');
  const s = await schedule();
  equal(assignments(s), { ...assignments(saved), A04: null, A06: '15:00 u-int-comms room-a101' }, 'stored');
  equal([(await rowsOnScreen(page)).filter((r) => r.changed).length, await page.locator('#schedule-state').innerText(), await focused(page)], [0, 'Draft', 'save-message'], 'no unsaved mark');
  await page.reload();
  await page.locator('#rows-title').waitFor();
  equal((await rowsOnScreen(page)).map((r) => [r.id, r.status, r.interview]), s.rows.map((r) => [r.applicationId, r.status, r.startTime ? `${r.startTime}–${r.endTime}` : 'Not assigned']), 'after a reload');
});
await check('a draft with a conflict can be saved: the conflict stays stored and blocks confirmation', async () => {
  await openEditor(page, 'A04');
  await choose(page, { startTime: '10:00', interviewerId: 'u-int-content', roomId: 'room-a101' });
  await applyAndCheck(page);
  await openEditor(page, 'A01');
  await choose(page, { startTime: '10:00', roomId: 'room-a101' });
  await applyAndCheck(page);
  await button(page, 'Save Changes').click();
  await page.getByText('Changes saved').waitFor();
  const s = await schedule();
  equal([statusesOf(s).A01, statusesOf(s).A04, s.blockers.some((b) => b.code === 'SCHEDULE_CONFLICTS')], ['conflict', 'conflict', true], 'stored with its conflict');
  equal(await button(page, 'Approve & Confirm Schedule').isDisabled(), true, 'Approve stays off');
  await page.reload();
  await page.locator('#rows-title').waitFor();
  const rows = await rowsOnScreen(page);
  equal([rows[0].conflicts, rows[3].conflicts, rows.filter((r) => r.changed).length], [['interviewer:A04', 'room:A04'], ['interviewer:A01', 'room:A01'], 0], 'after a reload, as stored');
});
await check('TEST-ONLY 500 and TEST-ONLY delay: a failed export downloads nothing and Export CSV tries again; while an export is out the button is off and a second press sends nothing', async () => {
  await page.route('**/api/exports/schedule', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'TEST-ONLY: the export failed.', fields: [], details: [] } }) }));
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await button(page, 'Export CSV').click();
  await page.getByText('The export failed', { exact: true }).waitFor();
  await page.unroute('**/api/exports/schedule');
  // The answer is held back 1 s (unchanged), so that the second press surely falls while the first request is out.
  await page.route('**/api/exports/schedule', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  let busy = null;
  const sent = await sentDuring(page, async () => {
    const done = page.waitForEvent('download');
    await button(page, 'Export CSV').click();
    await button(page, 'Exporting…').waitFor();
    busy = await button(page, 'Exporting…').isDisabled();
    await button(page, 'Exporting…').click({ force: true }); // a press on the disabled button
    await done;
  });
  await page.unroute('**/api/exports/schedule');
  equal([downloads, busy, kinds(sent)], [1, true, ['GET /api/exports/schedule']], 'nothing for the failure; one request and one file for the retry');
});
await context.close();

say('');
await check('what the pages sent during the whole run', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/schedule', 'GET /api/interview-setup', 'GET /api/campaign', 'GET /api/applications',
  'POST /api/schedule/generate', 'POST /api/schedule/draft/check', 'PUT /api/schedule/draft', 'GET /api/exports/schedule',
  'GET /api/applications/A01', 'GET /api/applications/A02', 'PATCH /api/applications/A01', 'PATCH /api/applications/A02',
  'GET /api/applications/A01/cv', 'GET /api/applications/A02/cv',
]));
say('');
say('Requests that changed something, as the mock logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c8-schedule.txt');
