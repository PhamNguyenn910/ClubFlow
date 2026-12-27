// PA#6, F8 and F9 through the screens, on the real back end: the Executive generates the draft,
// reads every row with its status, reason or overlap, edits, resolves, assigns, saves, exports,
// is refused the confirmation while something blocks it, confirms once, and finds everything
// read-only afterwards. The last checks ask the API directly, as valid demo accounts, what it
// refuses after the confirmation, and look at the schedule as an applicant and an interviewer.
//
// The starting point is prepared with real requests (stage.mjs): three shortlisted applications
// of two students, a fourth that First-Fit cannot place, and a fifth that is not reviewed yet.
// From there on every change of the F8 and F9 checks is made on the screens.
import fs from 'node:fs';
import { openStage, scheduleRows } from './stage.mjs';

const stage = await openStage();
const { lib, pa6, APP, read, send, done, applyAs, prepare, signedIn, open, settled, addressOf, button, inDialog, changes, picture } = stage;
const { check, equal, expect, say, sentDuring, focused, errorOf } = lib;

const apiRows = async () => (await read('/api/schedule')).body.rows;
const short = (rows) => rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime || '-'} ${r.interviewerId || '-'} ${r.roomId || '-'}`);
const stat = async (page, key) => Number(await page.locator(`.schedule-stats [data-stat="${key}"]`).innerText());
const blockersOn = (page) => page.locator('[data-blocker]').evaluateAll((list) => list.map((li) => li.dataset.blocker));
/** Opens the slot editor of a row, makes the choices and presses Apply and check; answers the editor's title. */
async function editRow(page, id, { startTime, interviewerId, roomId }) {
  await page.locator(`#row-action-${id}`).click();
  await page.locator('#editor-title').waitFor();
  const title = await page.locator('#editor-title').innerText();
  if (startTime) await page.locator('#startTime').selectOption(startTime);
  if (interviewerId) await page.locator('#interviewerId').selectOption(interviewerId);
  if (roomId) await page.locator('#roomId').selectOption(roomId);
  await button(page, 'Apply and check').click();
  await page.locator('#changes-message .alert').getByText(`${id}: change checked, not saved yet`).waitFor();
  return title;
}
async function saveChanges(page) {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await page.getByText('Changes saved').waitFor();
  });
  return changes(sent);
}

say('PA#6 F8 and F9 through the screens. Real back end: Express on PostgreSQL, a schema of this run.');
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);
say('');

await stage.run('schedule-confirm.txt', async () => {
  const { ids } = await prepare('shortlisted', { positions: { 'u-int-comms': ['pos-comms', 'pos-events'], 'u-int-content': ['pos-content'] } });
  const [a01, a02, a03] = ids;
  // free from 11:00 only, and the one interviewer for Event Coordinator is free until 11:00 and from 15:00
  const a04 = (await applyAs('studentB', 'pos-events', { windows: ['win-3', 'win-4', 'win-5'], fileName: 'cv-events.pdf' })).id;
  await done('exec', 'PATCH', `applications/${a04}`, { screeningStatus: 'shortlisted' });
  const a05 = (await applyAs('studentEmpty', 'pos-comms', { fileName: 'cv-not-reviewed.pdf' })).id; // stays submitted
  const exec = await signedIn('exec', '/executive/schedule');

  await check('SCH-01 before a draft: the form holds the interview date, the whole of the availability windows and 20 minutes; the four shortlisted applications are rows without an interview; nothing can be confirmed', async () => {
    equal([await exec.locator('#date').inputValue(), await exec.locator('#windowStart').inputValue(), await exec.locator('#windowEnd').inputValue(), await exec.locator('#slotMinutes').inputValue()], ['2026-11-24', '09:00', '16:00', '20'], 'the form');
    const rows = await scheduleRows(exec);
    equal(rows.map((r) => [r.id, r.status, r.interview, r.action]), [a01, a02, a03, a04].map((id) => [id, 'unassigned', 'Not assigned', null]), 'the rows');
    equal(await button(exec, 'Approve & Confirm Schedule').isDisabled(), true, 'Approve & Confirm Schedule is off');
    equal((await read('/api/schedule')).body.state, 'none', 'the API');
  });

  await check('SCH-02 a time window whose end is before its start, and one that holds no slot, are refused on the field and nothing is sent; the values stay', async () => {
    for (const [from, until, message] of [['10:00', '09:00', 'The end of the time window must be later than its start (10:00).'], ['09:05', '09:15', null]]) {
      await exec.locator('#windowStart').fill(from);
      await exec.locator('#windowEnd').fill(until);
      const sent = await sentDuring(exec, async () => {
        await button(exec, 'Generate Draft').click();
        await exec.locator('#windowEnd-error').waitFor();
      });
      equal(changes(sent), [], `requests for ${from}–${until}`);
      const shown = await errorOf(exec, 'windowEnd');
      if (message) equal(shown, message, `the message for ${from}–${until}`);
      else expect(/No interview slot of 20 minutes/.test(shown), `the message for ${from}–${until}: ${shown}`);
      equal([await exec.locator('#windowStart').inputValue(), await exec.locator('#windowEnd').inputValue(), await exec.locator('#windowEnd').getAttribute('aria-invalid')], [from, until, 'true'], 'the values stay and the field is marked');
    }
    equal((await read('/api/schedule')).body.state, 'none', 'no draft was stored');
  });

  let generated = [];
  await check('SCH-03 Generate Draft for 09:00–12:00 in slots of 20 minutes: one request, and every row as the server placed it: three Proposed, one Unassigned with its reason; the counts add up; a reload shows the same', async () => {
    await exec.locator('#windowStart').fill('09:00');
    await exec.locator('#windowEnd').fill('12:00');
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Generate Draft').click();
      await exec.getByText('Draft generated').waitFor();
    });
    equal([changes(sent), sent.find((r) => r.method === 'POST').body], [['POST /api/schedule/generate'], { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }], 'the request');
    generated = await apiRows();
    equal(short(generated), [`${a01} proposed 09:00 u-int-content room-a101`, `${a02} proposed 09:20 u-int-comms room-a101`, `${a03} proposed 09:20 u-int-content room-b203`, `${a04} unassigned - - -`], 'the stored draft');
    const onScreen = async () => (await scheduleRows(exec)).map((r) => [r.id, r.status, r.interview, r.interviewer, r.room, r.reason, r.action]);
    const expected = [
      [a01, 'proposed', '09:00–09:20', 'Phạm Quang Huy', 'A101', null, 'Edit'],
      [a02, 'proposed', '09:20–09:40', 'Trương Mỹ Duyên', 'A101', null, 'Edit'],
      [a03, 'proposed', '09:20–09:40', 'Phạm Quang Huy', 'B203', null, 'Edit'],
      [a04, 'unassigned', 'Not assigned', 'Not assigned', 'Not assigned', 'NO_COMMON_TIME', '+ Assign Slot'],
    ];
    equal(await onScreen(), expected, 'the rows on the screen');
    const reason = (await scheduleRows(exec))[3].reasonText;
    expect(reason.includes(generated[3].reason) && generated[3].reason.startsWith('No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator'), `the reason of ${a04}: ${reason}`);
    equal([await stat(exec, 'total'), await stat(exec, 'proposed'), await stat(exec, 'unassigned'), await stat(exec, 'conflict'), await stat(exec, 'confirmed')], [4, 3, 1, 0, 0], 'the counts');
    await exec.reload();
    await exec.locator('#rows-title').waitFor();
    await settled(exec);
    equal(await onScreen(), expected, 'the rows after a reload');
    await picture(exec, 'sch-03-draft-generated');
  });

  await check(`SCH-04 Edit the second interview onto 09:00 in B203 with its own interviewer: the editor takes the focus, the check marks both interviews of the student as Conflict, each naming the other, and stores nothing`, async () => {
    await exec.locator(`#row-action-${a02}`).click();
    await exec.locator('#editor-title').waitFor();
    equal([await exec.locator('#editor-title').innerText(), await focused(exec)], [`Edit the interview of ${a02}`, 'editor-title'], 'the editor and the focus');
    equal(await exec.locator('#interviewerId option').allInnerTexts(), ['Choose an interviewer', 'Trương Mỹ Duyên, available 09:00–11:00, 15:00–16:00'], 'only the interviewer of the position is offered');
    expect((await exec.locator('#interviewerId-hint').innerText()).includes('Chosen: Trương Mỹ Duyên, available 09:00–11:00, 15:00–16:00.'), 'the chosen interviewer is not written out under the select');
    await exec.locator('#startTime').selectOption('09:00');
    await exec.locator('#roomId').selectOption('room-b203');
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Apply and check').click();
      await exec.locator('#changes-message .alert').getByText(`${a02}: change checked, not saved yet`).waitFor();
    });
    equal(changes(sent), ['POST /api/schedule/draft/check'], 'the request');
    const rows = await scheduleRows(exec);
    equal(rows.map((r) => [r.id, r.status, r.conflicts]), [[a01, 'conflict', [`applicant:${a02}`]], [a02, 'conflict', [`applicant:${a01}`]], [a03, 'proposed', []], [a04, 'unassigned', []]], 'the rows on the screen');
    equal([rows[1].badges.includes('Changed, not saved'), rows[0].action, rows[1].action], [true, 'Resolve', 'Resolve'], 'the changed row is marked, and both rows offer Resolve');
    for (const [id, other] of [[a01, a02], [a02, a01]]) {
      expect((await exec.locator(`#row-${id}`).innerText()).includes(`Nguyễn Trần Bảo Anh is also scheduled for ${other} at 09:00–09:20.`), `the row of ${id} does not say what it overlaps`);
    }
    equal([await stat(exec, 'proposed'), await stat(exec, 'unassigned'), await stat(exec, 'conflict')], [1, 1, 2], 'the counts after the check');
    equal(short(await apiRows()), short(generated), 'the stored draft is unchanged');
    await picture(exec, 'sch-04-conflict-checked');
  });

  await check('SCH-05 Save Changes stores the conflict with one request; after a reload both rows are still Conflict, and the confirmation is blocked by a blocker that names both applications and leads to each of them', async () => {
    equal(await saveChanges(exec), ['PUT /api/schedule/draft'], 'the request');
    await exec.reload();
    await exec.locator('#rows-title').waitFor();
    await settled(exec);
    equal((await scheduleRows(exec)).map((r) => [r.id, r.status]), [[a01, 'conflict'], [a02, 'conflict'], [a03, 'proposed'], [a04, 'unassigned']], 'the rows after a reload');
    const stored = (await read('/api/schedule')).body;
    equal(stored.blockers.map((b) => [b.code, b.ids]), [['APPLICATIONS_OPEN', []], ['UNREVIEWED_APPLICATIONS', [a05]], ['UNASSIGNED_INTERVIEWS', [a04]], ['SCHEDULE_CONFLICTS', [a01, a02]]], 'the blockers of the API');
    equal(await blockersOn(exec), stored.blockers.map((b) => b.code), 'the blockers on the screen, in the same order');
    const conflict = exec.locator('[data-blocker="SCHEDULE_CONFLICTS"]');
    expect((await conflict.innerText()).includes(`Applications: ${a01}, ${a02}`), `the conflict blocker does not name both: ${await conflict.innerText()}`);
    equal(await conflict.getByRole('button').allInnerTexts(), [`Resolve ${a01}`, `Resolve ${a02}`], 'a way to each application');
    equal(await exec.locator('[data-blocker="UNASSIGNED_INTERVIEWS"]').getByRole('button').allInnerTexts(), [`+ Assign Slot to ${a04}`], 'a way to the unassigned application');
    equal([await button(exec, 'Approve & Confirm Schedule').isDisabled(), /blocker/.test(await exec.locator('#confirm-note').innerText())], [true, true], 'Approve & Confirm Schedule is off and says why');
    await picture(exec, 'sch-05-conflict-saved-and-blockers');
  });

  await check('SCH-06 Resolve from the blocker opens the editor of that row; moved back to 09:20 in A101 the conflict is gone from both rows, and Save Changes stores it', async () => {
    await exec.locator('[data-blocker="SCHEDULE_CONFLICTS"]').getByRole('button', { name: `Resolve ${a02}`, exact: true }).click();
    await exec.locator('#editor-title').waitFor();
    equal(await exec.locator('#editor-title').innerText(), `Resolve the conflict of ${a02}`, 'the editor');
    await exec.locator('#startTime').selectOption('09:20');
    await exec.locator('#roomId').selectOption('room-a101');
    await button(exec, 'Apply and check').click();
    await exec.locator('#changes-message .alert').getByText(`${a02}: change checked, not saved yet`).waitFor();
    equal((await scheduleRows(exec)).map((r) => [r.id, r.status, r.conflicts]), [[a01, 'proposed', []], [a02, 'proposed', []], [a03, 'proposed', []], [a04, 'unassigned', []]], 'the rows after the check');
    equal(await saveChanges(exec), ['PUT /api/schedule/draft'], 'the request');
    equal(short(await apiRows()), short(generated), 'the stored draft');
  });

  await check('SCH-07 + Assign Slot gives the unassigned application a slot outside the generation window: 15:00 with the one interviewer for its position; a slot the applicant did not choose is refused on the field and nothing is sent', async () => {
    await exec.locator(`#row-action-${a04}`).click();
    await exec.locator('#editor-title').waitFor();
    equal(await exec.locator('#editor-title').innerText(), `Assign a slot to ${a04}`, 'the editor');
    await exec.locator('#startTime').selectOption('09:00'); // the applicant is free from 11:00
    await exec.locator('#interviewerId').selectOption('u-int-comms');
    await exec.locator('#roomId').selectOption('room-a101');
    const refused = await sentDuring(exec, async () => {
      await button(exec, 'Apply and check').click();
      await exec.locator('#startTime-error').waitFor();
    });
    equal(changes(refused), [], 'requests of the refused choice');
    expect((await errorOf(exec, 'startTime')).includes('is not available at 09:00–09:20'), `the message: ${await errorOf(exec, 'startTime')}`);
    await exec.locator('#startTime').selectOption('15:00');
    await button(exec, 'Apply and check').click();
    await exec.locator('#changes-message .alert').getByText(`${a04}: change checked, not saved yet`).waitFor();
    equal(await saveChanges(exec), ['PUT /api/schedule/draft'], 'the request');
    equal(short(await apiRows()).slice(3), [`${a04} proposed 15:00 u-int-comms room-a101`], 'the stored row');
    equal([await stat(exec, 'proposed'), await stat(exec, 'unassigned'), await stat(exec, 'conflict')], [4, 0, 0], 'the counts');
  });

  await check('SCH-08 Export CSV downloads the saved draft as the server writes it: four lines with Vietnamese names, date and times, and nothing of a change that is only checked', async () => {
    await editRow(exec, a03, { startTime: '10:00' }); // checked, not saved
    const [download] = await Promise.all([exec.waitForEvent('download'), button(exec, 'Export CSV').click()]);
    const file = await download.path();
    const withoutMark = (csv) => csv.replace(/^\uFEFF/, ''); // the byte-order mark, which a text reader may or may not keep
    const text = withoutMark(fs.readFileSync(file, 'utf8'));
    equal(download.suggestedFilename(), 'clubflow-schedule.csv', 'the file name');
    equal(text, withoutMark((await read('/api/exports/schedule')).body), 'the file is what GET /api/exports/schedule answers');
    const lines = text.trim().split(/\r?\n/);
    equal(lines.length, 5, 'a heading and four rows');
    expect(lines[1].includes('"Nguyễn Trần Bảo Anh"') && lines[1].includes('"2026-11-24","09:00","09:20","Phạm Quang Huy","A101","proposed"'), `the first row: ${lines[1]}`);
    expect(lines[3].includes('"09:20","09:40"') && !text.includes('10:00'), 'the checked change of the third row is in the file');
    expect((await exec.locator('#export-message, #export-note').allInnerTexts()).join(' ').includes('not'), 'the screen does not say that unsaved changes are not in the file');
    await button(exec, 'Discard unsaved changes').click();
    await inDialog(exec, 'Discard unsaved changes').click();
    await exec.getByText('Unsaved changes discarded').waitFor();
    equal((await scheduleRows(exec))[2].interview, '09:20–09:40', 'the third row after the discard');
  });

  await check(`SCH-09 the confirmation is still refused: applications are open and one application is not reviewed; its blocker names it and leads to it in Application Review, where it is rejected`, async () => {
    equal(await blockersOn(exec), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS'], 'the blockers');
    const blocker = exec.locator('[data-blocker="UNREVIEWED_APPLICATIONS"]');
    expect((await blocker.innerText()).includes(`Applications: ${a05}`), `the blocker does not name ${a05}`);
    await blocker.getByRole('link', { name: `Review ${a05}`, exact: true }).click();
    await exec.locator('#internalNote').waitFor();
    equal([addressOf(exec), (await exec.locator('#drawer-title').innerText()).split('\n')[0]], [`/executive/applications/${a05}?status=submitted`, `Application ${a05}`], 'the application is open in Application Review');
    await button(exec, 'Reject').click();
    await inDialog(exec, 'Reject').click();
    await exec.getByText('Application rejected').waitFor();
    equal((await read(`/api/applications/${a05}`)).body.screening.status, 'rejected', 'the stored screening');
    // the API refuses the confirmation too, and stores nothing
    const before = short(await apiRows());
    const answer = await send('exec', 'POST', 'schedule/confirm');
    equal([answer.status, answer.body.error.code, answer.body.error.details.map((d) => d.code)], [409, 'CONFIRMATION_BLOCKED', ['APPLICATIONS_OPEN']], 'POST /api/schedule/confirm');
    equal([short(await apiRows()), (await read('/api/schedule')).body.state], [before, 'draft'], 'the schedule after the refusal');
  });

  // a second window of the Executive, opened before the confirmation: the stale tab of SCH-12
  const stale = await signedIn('exec', '/executive/schedule');

  await check('SCH-10 applications are closed in Manage campaign; then nothing blocks: the summary is shown first, a double click confirms once, and the schedule is Confirmed and read-only, after a reload too', async () => {
    await open(exec, '/executive/campaign');
    await button(exec, 'Close Applications').click();
    await inDialog(exec, 'Close Applications').click();
    await exec.getByText('Applications closed', { exact: true }).waitFor();
    await open(exec, '/executive/schedule');
    equal([await blockersOn(exec), await button(exec, 'Approve & Confirm Schedule').isEnabled()], [[], true], 'nothing blocks');
    await button(exec, 'Approve & Confirm Schedule').click();
    const summary = await exec.locator('dialog[open]').innerText();
    for (const part of ['4 interviews on Tue, 24 Nov 2026, in slots of 20 minutes', '4 proposed, no conflict, none unassigned', 'read-only']) expect(summary.includes(part), `the summary lacks "${part}": ${summary}`);
    const sent = await sentDuring(exec, async () => {
      await inDialog(exec, 'Approve & Confirm Schedule').dblclick();
      await exec.getByText('Schedule confirmed', { exact: true }).waitFor();
      await settled(exec);
    });
    equal(changes(sent), ['POST /api/schedule/confirm'], 'requests of the double click');
    const readOnly = async () => [(await scheduleRows(exec)).map((r) => r.status), await button(exec, 'Generate Draft').count(), await exec.locator('.schedule-row button').count(), await button(exec, 'Save Changes').count(), await button(exec, 'Approve & Confirm Schedule').count()];
    const expected = [['confirmed', 'confirmed', 'confirmed', 'confirmed'], 0, 0, 0, 0];
    equal([(await read('/api/schedule')).body.state, await readOnly()], ['confirmed', expected], 'confirmed');
    await exec.reload();
    await exec.locator('#rows-title').waitFor();
    await settled(exec);
    equal([await readOnly(), await stat(exec, 'confirmed')], [expected, 4], 'after a reload');
    await picture(exec, 'sch-10-confirmed-read-only');
  });

  await check('SCH-11 after the confirmation the API refuses every change of the campaign, the setup and the schedule from the Executive account with 409 SCHEDULE_CONFIRMED, and the schedule stays as it was', async () => {
    const before = (await read('/api/schedule')).body;
    const campaign = (await read('/api/campaign/draft')).body;
    const setup = (await read('/api/interview-setup')).body;
    const row = { applicationId: a02, startTime: '10:00', interviewerId: 'u-int-comms', roomId: 'room-b203' };
    const attempts = {
      'generate again': ['POST', 'schedule/generate', { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 30 }],
      'check a change': ['POST', 'schedule/draft/check', { rows: [row] }],
      'save a change': ['PUT', 'schedule/draft', { rows: [row] }],
      'confirm again': ['POST', 'schedule/confirm'],
      'save the campaign': ['PUT', 'campaign/draft', { ...campaign, name: 'Another name' }],
      'save the interview setup': ['PUT', 'interview-setup', { slotMinutes: 30, roomIds: setup.rooms.filter((r) => r.selected).map((r) => r.id), interviewers: setup.interviewers.map(({ id, positionIds, availability }) => ({ id, positionIds, availability })) }],
      'change a screening decision': ['PATCH', `applications/${a01}`, { screeningStatus: 'rejected' }],
    };
    for (const [what, [method, pathname, body]] of Object.entries(attempts)) {
      const answer = await send('exec', method, pathname, body);
      equal([answer.status, answer.body.error && answer.body.error.code], [409, 'SCHEDULE_CONFIRMED'], what);
    }
    equal((await read('/api/schedule')).body, before, 'the schedule after the refusals');
    equal((await read('/api/interview-setup')).body.slotMinutes, 20, 'the slot duration after the refusals');
  });

  await check('SCH-12 a window that was opened before the confirmation still offers the draft: its change is refused by the server with a message, the choice stays visible, and Load the latest schedule shows the confirmed schedule', async () => {
    equal((await scheduleRows(stale)).map((r) => r.status), ['proposed', 'proposed', 'proposed', 'proposed'], 'the stale window');
    await stale.locator(`#row-action-${a02}`).click();
    await stale.locator('#editor-title').waitFor();
    await stale.locator('#startTime').selectOption('10:00');
    const sent = await sentDuring(stale, async () => {
      await button(stale, 'Apply and check').click();
      await stale.getByText('The change was not accepted').waitFor();
    });
    equal(changes(sent), ['POST /api/schedule/draft/check'], 'the request');
    expect((await stale.locator('main').innerText()).includes('confirmed'), 'the screen does not say that the schedule is confirmed');
    equal(await stale.locator('#startTime').inputValue(), '10:00', 'the choice stays');
    await stale.getByRole('button', { name: /Load the (latest|confirmed) schedule/ }).first().click();
    await stale.locator('.schedule-row[data-status="confirmed"]').first().waitFor();
    equal((await scheduleRows(stale)).map((r) => [r.status, r.interview]), [['confirmed', '09:00–09:20'], ['confirmed', '09:20–09:40'], ['confirmed', '09:20–09:40'], ['confirmed', '15:00–15:20']], 'the confirmed schedule in that window');
  });

  await check('SCH-13 the applicant and the interviewer, each in a window of their own: Student A reads two interviews of their own, the interviewer their own list; neither can open Interview Scheduling, by its address or through the API', async () => {
    const student = await signedIn('studentA', '/applicant/applications');
    await student.locator('.my-application').nth(1).waitFor();
    const cards = await student.locator('.my-application').allInnerTexts();
    expect(cards.length === 2 && cards.every((c) => c.includes('Interview scheduled')), `My applications of Student A: ${cards.join(' | ')}`);
    expect(!cards.join(' ').includes('Huỳnh Lê Minh Quân') && !cards.join(' ').includes(a03), 'Student A sees something of Student B');
    const interviewer = await signedIn('int-comms', '/interviewer/interviews');
    await interviewer.locator('.my-application').first().waitFor();
    equal((await interviewer.locator('.my-application-title').allInnerTexts()).map((t) => t.split(' · ')[0]), [a02, a04], 'the interviews of Trương Mỹ Duyên');
    for (const [page, account] of [[student, 'studentA'], [interviewer, 'int-comms']]) {
      const sent = await sentDuring(page, async () => {
        await page.goto(`${APP}/executive/schedule`);
        await page.getByText('This screen is not available to your account').waitFor();
      });
      expect(!sent.some((r) => r.path.startsWith('/api/schedule')), `${account}: the screen asked for the schedule`);
      for (const pathname of ['schedule', 'exports/schedule']) equal((await send(account, 'GET', pathname)).status, 403, `${account} GET /api/${pathname}`);
    }
  });
});
