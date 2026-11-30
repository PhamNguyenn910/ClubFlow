// Optional browser check of the five findings of the review of the Phase 08 build (30 Nov 2026):
//   1. a campaign could be published with windows that hold no interview slot (C3, C4, C8);
//   2. the date of the scheduling form could not be chosen (C8);
//   3. empty answers were shown as load failures (C3, C4, C5, C8), and an empty `slots` of a
//      complete answer switched generation off (C8);
//   4. the closing date was not checked against the server's date before sending (C3);
//   5. Notifications promised one notification for every application (C11).
// and of a second review of the corrected build:
//   6. the note of Interview setup said that windows without a slot of their own hold no
//      interview, although a slot may lie across windows that touch (C4).
// and of a third review:
//   7. windows that hold a 20-minute slot of their own but no 15-minute one could not be
//      published, although 20 minutes schedules them (C3; the notes of C4 and C8 follow);
//   8. leaving the application form while it was being sent brought the applicant back to the
//      new application when the answer came (C5).
// Run on an older build (APP_URL) it shows which of them that build has. States of other steps
// are prepared through the documented API. See README.md beside this file.
import {
  APP, TOKENS, apiCall, atThreeWidths, check, equal, errorOf, executivePage, expect, fileOf, finish, makePdf, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const alerts = (page) => page.locator('[role="alert"]').count();
const slotMessage = (earliest, slot) => 'No slot duration of 15, 20 or 30 minutes gives every window an interview slot of its own. With 15 minutes, '
  + `slots are counted every 15 minutes from ${earliest}, the start of the earliest window, and this window holds none: make it cover one, for example ${slot}.`;
const campaign = (windows, extra = {}) => ({
  name: 'HCS Recruitment 2026 — Review check', club: 'HCMUS Creative Society (HCS)',
  description: 'A campaign created from nothing to check the findings of the review of the final build.',
  instructions: 'Apply for one position with a PDF CV, a motivation statement and at least three availability windows.',
  opensOn: '2026-11-12', closesOn: '2026-11-20', interviewDate: '2026-11-24',
  positions: [{ id: null, department: 'Design & Media', title: 'Visual Designer', quota: 2, description: 'Design posts.', requirements: 'A small portfolio.' }],
  availabilityWindows: windows.map(([startTime, endTime]) => ({ id: null, startTime, endTime })),
  ...extra,
});
/** Student A applies through the API for the first position, choosing every window or those `chosen` keeps. */
async function applyAsStudentA(chosen = (windows) => windows) {
  const pub = (await apiCall('GET', '/api/campaign', { token: null })).body;
  const fd = new FormData();
  fd.append('positionId', pub.positions[0].id);
  fd.append('email', 'studenta@clubflow.test');
  fd.append('phone', '+84912345678');
  fd.append('motivation', 'I would like to design posters for the club.');
  for (const w of chosen(pub.availabilityWindows)) fd.append('availabilityWindowIds', w.id);
  fd.append('cv', new Blob([makePdf(4000, 'Student A')], { type: 'application/pdf' }), 'cv.pdf');
  const r = await fetch('http://localhost:3001/api/my/applications', { method: 'POST', headers: { Authorization: `Bearer ${TOKENS.studentA}` }, body: fd });
  return { status: r.status, body: await r.json() };
}

say(`The findings of the review of the final build. App: ${APP}; the mock API is restarted by this script for each case. ${new Date().toISOString()}`);
await startApp();

say('');
say('Finding 2 — the date of the scheduling form (default fixture)');
await startMock();
let exec = await executivePage('/executive/schedule');
await check('2 the interview date is a field that can be chosen; another date is refused next to it before anything is sent, with the API\'s own words', async () => {
  const date = exec.page.locator('#date');
  await date.waitFor();
  equal([await date.getAttribute('readonly'), await date.isEditable(), await date.getAttribute('min'), await date.getAttribute('max'), await date.inputValue()],
    [null, true, '2026-11-24', '2026-11-24', '2026-11-24'], 'the date field');
  const sent = await sentDuring(exec.page, async () => {
    await date.fill('2026-11-25');
    await button(exec.page, 'Generate Draft').click();
    await exec.page.locator('#date-error').waitFor();
  });
  equal([kinds(sent), await errorOf(exec.page, 'date')], [[], 'Interviews for this campaign take place on 2026-11-24.'], 'nothing sent, the message');
  const api = await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-25', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } });
  equal([api.status, api.body.error.fields], [400, [{ field: 'date', message: 'Interviews for this campaign take place on 2026-11-24.' }]], 'the API refuses the same date');
  await date.fill('2026-11-24');
  await exec.page.locator('#date-error').waitFor({ state: 'detached' });
  return atThreeWidths(exec.page, 'review c8 date field');
});
await exec.context.close();

say('');
say('Finding 5 — the promise of Notifications (default fixture, before publication)');
const student = await signedInPage('studentA', '/applicant/notifications');
await check('5 Notifications promise one notification per application with a published final decision, none for one rejected at CV screening', async () => {
  await student.page.locator('.state-empty').waitFor();
  const text = await student.page.locator('main').innerText();
  for (const part of ['one notification for each application with a published final decision', 'an application rejected at CV screening gets none', 'An application rejected at CV screening gets none']) {
    expect(text.includes(part), `"${part}" is not on the screen: ${text}`);
  }
  expect(!text.includes('You receive one for each application when'), 'the old promise is still there');
});
await student.context.close();

say('');
say('Finding 4 — the closing date against the server\'s date');
exec = await executivePage('/executive/campaign');
await check('4 default fixture: a closing date before the date of serverTime is refused before sending, as the API refuses it', async () => {
  await exec.page.locator('#closesOn').waitFor();
  const sent = await sentDuring(exec.page, async () => {
    await exec.page.locator('#closesOn').fill('2026-11-11');
    await button(exec.page, 'Publish Campaign').click();
    await exec.page.locator('#closesOn-error').waitFor();
  });
  equal([kinds(sent), await errorOf(exec.page, 'closesOn')], [[], 'The closing date cannot be before today (2026-11-12).'], 'nothing sent, the message');
});
await exec.context.close();
await startMock({ MOCK_FIXTURE: 'clean' });
const draft = await apiCall('PUT', '/api/campaign/draft', { json: campaign([['09:00', '09:10'], ['10:00', '10:10'], ['11:00', '11:10']], { opensOn: '2026-11-02', closesOn: '2026-11-11' }) });
exec = await executivePage('/executive/campaign');
await check('4 clean fixture, never published: the working copy gives the server\'s date, so the same rule is checked before sending', async () => {
  equal([draft.status, draft.body.serverTime], [200, '2026-11-12T09:00:00+07:00'], 'the draft prepared through the API');
  await exec.page.locator('#closesOn').waitFor();
  const sent = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Publish Campaign').click();
    await exec.page.locator('#closesOn-error').waitFor();
  });
  equal([kinds(sent), await errorOf(exec.page, 'closesOn')], [[], 'The closing date cannot be before today (2026-11-12).'], 'nothing sent, the message');
});

say('');
say('Finding 1 — windows that hold no interview slot (clean fixture)');
await check('1 C3: three windows of 10 minutes are refused before sending, one message at the end of each window, the API\'s words', async () => {
  await exec.page.locator('#closesOn').fill('2026-11-20');
  const sent = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Publish Campaign').click();
    await exec.page.locator('#availabilityWindows-2-endTime-error').waitFor();
  });
  equal(kinds(sent), [], 'requests');
  equal([await errorOf(exec.page, 'availabilityWindows-0-endTime'), await errorOf(exec.page, 'availabilityWindows-1-endTime'), await errorOf(exec.page, 'availabilityWindows-2-endTime')],
    [slotMessage('09:00', '09:00–09:15'), slotMessage('09:00', '10:00–10:15'), slotMessage('09:00', '11:00–11:15')], 'messages');
  const api = await apiCall('POST', '/api/campaign/publish', { json: campaign([['09:00', '09:10'], ['10:00', '10:10'], ['11:00', '11:10']]) });
  equal([api.status, api.body.error.fields.map((f) => f.message)], [400, [slotMessage('09:00', '09:00–09:15'), slotMessage('09:00', '10:00–10:15'), slotMessage('09:00', '11:00–11:15')]], 'the API refuses the same windows');
  return atThreeWidths(exec.page, 'review c3 windows without a slot');
});
await check('1 C3: windows of 15 minutes on the grid of the earliest window are published', async () => {
  for (const [i, end] of ['09:15', '10:15', '11:15'].entries()) await exec.page.locator(`#availabilityWindows-${i}-endTime`).fill(end);
  const sent = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Publish Campaign').click();
    await exec.page.getByText('Campaign published', { exact: false }).first().waitFor();
  });
  equal(kinds(sent), ['POST /api/campaign/publish'], 'requests');
  equal((await apiCall('GET', '/api/campaign', { token: null })).body.availabilityWindows.map((w) => `${w.startTime}–${w.endTime}`), ['09:00–09:15', '10:00–10:15', '11:00–11:15'], 'published windows');
});
await exec.context.close();

const applied = await applyAsStudentA();
const shortlisted = await apiCall('PATCH', `/api/applications/${applied.body.id}`, { json: { screeningStatus: 'shortlisted' } });
say(`  prepared through the API: Student A applied (${applied.status}, ${applied.body.id}) with the three windows, shortlisted (${shortlisted.status}); the setup keeps 20 minutes`);
exec = await executivePage('/executive/interview-setup');
await check('1 C4: a duration that fits no window is pointed out at once; 15 minutes fits every window', async () => {
  await exec.page.locator('#slotMinutes-20').waitFor();
  await exec.page.getByText('No 20-minute slot fits the availability windows').waitFor();
  await exec.page.locator('#slotMinutes-30').check();
  await exec.page.getByText('No 30-minute slot fits the availability windows').waitFor();
  const note = exec.page.locator('.alert').filter({ hasText: /-minute slot/ });
  const text = await note.innerText();
  for (const part of [
    'None of the availability windows (09:00–09:15, 10:00–10:15 and 11:00–11:15) can hold an interview of 30 minutes, so Generate Draft would be refused with this duration.',
    'Every window holds a slot of its own with 15 minutes.',
  ]) expect(text.includes(part), `"${part}" is not in the note: ${text}`);
  const shots = await atThreeWidths(exec.page, 'review c4 duration note');
  await exec.page.locator('#slotMinutes-15').check();
  await exec.page.waitForTimeout(200);
  equal(await note.count(), 0, 'a note with 15 minutes');
  return shots;
});
await exec.context.close();
exec = await executivePage('/executive/schedule');
await check('3 C8, normal mode: an empty `slots` is not a missing part; the screen says no 20-minute slot fits and generation stays open', async () => {
  await exec.page.getByText('No interview slot of 20 minutes fits the availability windows').waitFor();
  equal([await exec.page.getByText('Nothing to schedule in this answer').count(), await exec.page.locator('#windowStart').isDisabled(), await button(exec.page, 'Generate Draft').isDisabled()], [0, false, false], 'generation is open');
  return atThreeWidths(exec.page, 'review c8 no slot of the duration');
});
await check('1 C8: 20 minutes is refused before sending with the API\'s words; 15 minutes generates a draft with slots', async () => {
  const refused = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Generate Draft').click();
    await exec.page.locator('#windowEnd-error').waitFor();
  });
  equal([kinds(refused), await errorOf(exec.page, 'windowEnd')], [[], 'No interview slot of 20 minutes lies between 09:00 and 11:15.'], 'nothing sent, the message');
  await exec.page.locator('#slotMinutes').selectOption('15');
  const sent = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Generate Draft').click();
    await exec.page.getByText('Draft generated', { exact: true }).waitFor();
  });
  expect(kinds(sent).includes('POST /api/schedule/generate'), `no generation was sent: ${kinds(sent)}`);
  const s = (await apiCall('GET', '/api/schedule')).body;
  equal([s.parameters.slotMinutes, s.slots.map((x) => x.startTime)], [15, ['09:00', '10:00', '11:00']], 'the stored draft');
  equal(await exec.page.getByText('No interview slot of 15 minutes fits the availability windows').count(), 0, 'the note is gone');
});
await exec.context.close();

say('');
say('Finding 3 — empty answers (MOCK_MODE=empty, default fixture)');
await startMock({ MOCK_MODE: 'empty' });
for (const [account, target, title, name] of [
  ['studentA', '/applicant/apply/pos-design', 'No positions to apply for', 'review empty c5'],
  ['exec', '/executive/campaign', 'No positions or availability windows to edit', 'review empty c3'],
  ['exec', '/executive/interview-setup', 'No rooms or interviewers to set up', 'review empty c4'],
  ['exec', '/executive/schedule', 'Nothing to schedule in this answer', 'review empty c8'],
]) {
  await check(`3 ${target}: the empty answer is an empty message ("${title}"), not an error or a warning`, async () => {
    const { context, page } = await signedInPage(account, target);
    await page.locator('.state-empty', { hasText: title }).waitFor();
    const text = await page.locator('main').innerText();
    equal([await alerts(page), /could not be loaded|came back incomplete|were not returned/.test(text)], [0, false], 'alerts, load-failure wording');
    const shots = await atThreeWidths(page, name);
    await context.close();
    return shots;
  });
}

say('');
say('Finding 6 (second review) — the note of Interview setup with windows that touch (clean fixture)');
await startMock({ MOCK_FIXTURE: 'clean' });
const touching = campaign([['09:00', '09:15'], ['09:15', '09:30'], ['10:00', '10:15']]);
const savedTouching = await apiCall('PUT', '/api/campaign/draft', { json: touching });
const publishedTouching = await apiCall('POST', '/api/campaign/publish', { json: touching });
say(`  prepared through the API: windows 09:00–09:15, 09:15–09:30 and 10:00–10:15 saved (${savedTouching.status}) and published (${publishedTouching.status}); the setup keeps 20 minutes`);
exec = await executivePage('/executive/interview-setup');
const slotNote = () => exec.page.locator('.alert').filter({ hasText: /-minute slot/ });
await check('6 C4: a slot across two windows that touch is named with both windows; the window no slot reaches is named apart', async () => {
  await exec.page.locator('#slotMinutes-20').waitFor();
  await exec.page.getByText('Some windows hold no 20-minute slot').waitFor();
  const text20 = await slotNote().innerText();
  for (const part of [
    '10:00–10:15 holds no interview of 20 minutes: an applicant who chose only such windows cannot be placed.',
    'This slot lies across windows that touch, so an applicant can be placed in it only if they chose every window it lies across:',
    '09:00–09:20: windows 09:00–09:15 and 09:15–09:30',
    'Every window holds a slot of its own with 15 minutes.',
  ]) expect(text20.includes(part), `"${part}" is not in the note: ${text20}`);
  expect(!text20.includes('so an applicant who chose only those cannot be placed'), `the old claim is still there: ${text20}`);
  await exec.page.locator('#slotMinutes-30').check();
  await exec.page.getByText('Some windows hold no 30-minute slot').waitFor();
  const text30 = await slotNote().innerText();
  for (const part of ['10:00–10:15 holds no interview of 30 minutes', '09:00–09:30: windows 09:00–09:15 and 09:15–09:30']) {
    expect(text30.includes(part), `"${part}" is not in the note: ${text30}`);
  }
  const shots = await atThreeWidths(exec.page, 'review c4 windows that touch');
  await exec.page.locator('#slotMinutes-15').check();
  await exec.page.waitForTimeout(200);
  equal(await slotNote().count(), 0, 'a note with 15 minutes');
  return shots;
});
await check('6 C4: the two other forms of the note: no slot at all with windows that touch; a slot across windows with every window reached', async () => {
  try {
    await otherFormsOfTheNote();
  } finally {
    // the next check needs the first windows again, whatever happened here
    equal((await apiCall('POST', '/api/campaign/publish', { json: touching })).status, 200, 'the first windows published again');
  }
});
async function otherFormsOfTheNote() {
  const other = campaign([['09:00', '09:15'], ['09:45', '10:00'], ['10:00', '10:15']]);
  equal((await apiCall('POST', '/api/campaign/publish', { json: other })).status, 200, 'other windows published through the API, before any application');
  await exec.page.reload();
  await exec.page.getByText('No 20-minute slot fits the availability windows').waitFor();
  let text = await slotNote().innerText();
  const none = 'None of the availability windows (09:00–09:15, 09:45–10:00 and 10:00–10:15) can hold an interview of 20 minutes, even together with the windows they touch, so Generate Draft would be refused with this duration.';
  expect(text.includes(none), `"${none}" is not in the note: ${text}`);
  const reached = campaign([['09:00', '09:15'], ['09:15', '09:30'], ['10:00', '10:30']]);
  equal((await apiCall('POST', '/api/campaign/publish', { json: reached })).status, 200, 'windows where every window is reached published');
  await exec.page.reload();
  await exec.page.locator('#slotMinutes-30').waitFor();
  await exec.page.locator('#slotMinutes-30').check();
  await exec.page.getByText('A 30-minute slot lies across windows that touch').waitFor();
  text = await slotNote().innerText();
  for (const part of ['This slot lies across windows that touch, so an applicant can be placed in it only if they chose every window it lies across:', '09:00–09:30: windows 09:00–09:15 and 09:15–09:30']) {
    expect(text.includes(part), `"${part}" is not in the note: ${text}`);
  }
  expect(!text.includes('holds no interview') && !text.includes('hold no interview'), `a window is said to hold none: ${text}`);
}
await exec.context.close();
await check('6 the mock places an applicant who chose both windows in the slot across them (30 minutes), as the note says', async () => {
  const applied = await applyAsStudentA();
  const shortlistedTouching = await apiCall('PATCH', `/api/applications/${applied.body.id}`, { json: { screeningStatus: 'shortlisted' } });
  const positionId = (await apiCall('GET', '/api/campaign', { token: null })).body.positions[0].id;
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  const put = await apiCall('PUT', '/api/interview-setup', {
    json: {
      slotMinutes: 30,
      roomIds: ['room-a101'],
      interviewers: setup.interviewers.map((i) => (i.id === 'u-int-design'
        ? { id: i.id, positionIds: [positionId], availability: [{ startTime: '09:00', endTime: '10:30' }] }
        : { id: i.id, positionIds: [], availability: [] })),
    },
  });
  const generated = await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '10:15', slotMinutes: 30 } });
  const row = (await apiCall('GET', '/api/schedule')).body.rows[0];
  equal([applied.status, shortlistedTouching.status, put.status, generated.status, row.status, row.startTime, row.endTime],
    [201, 200, 200, 200, 'proposed', '09:00', '09:30'], 'Student A, who chose the three windows, placed across 09:00–09:15 and 09:15–09:30');
});

say('');
say('Finding 7 (third review) — windows that hold a 20-minute slot of their own but no 15-minute one (clean fixture)');
await startMock({ MOCK_FIXTURE: 'clean' });
const twenty = campaign([['09:00', '09:20'], ['10:20', '10:40'], ['11:00', '11:20']]);
const twentyDraft = await apiCall('PUT', '/api/campaign/draft', { json: twenty });
say(`  prepared through the API: a draft with the windows of the review, 09:00–09:20, 10:20–10:40 and 11:00–11:20 (${twentyDraft.status})`);
exec = await executivePage('/executive/campaign');
await check('7 C3: the windows of the review are published from the form: nothing is refused before sending, and the API accepts them', async () => {
  await exec.page.locator('#availabilityWindows-2-endTime').waitFor();
  const sent = await sentDuring(exec.page, async () => {
    await button(exec.page, 'Publish Campaign').click();
    await exec.page.getByText('Campaign published', { exact: false }).first().waitFor();
  });
  equal(kinds(sent), ['POST /api/campaign/publish'], 'requests');
  equal(await errorOf(exec.page, 'availabilityWindows-1-endTime'), null, 'no message on the second window');
  equal((await apiCall('GET', '/api/campaign', { token: null })).body.availabilityWindows.map((w) => `${w.startTime}–${w.endTime}`), ['09:00–09:20', '10:20–10:40', '11:00–11:20'], 'published windows');
});
await exec.context.close();
await check('7 C3 through the API: three 20-minute windows that touch are published; three 10-minute windows are still refused', async () => {
  const chain = campaign([['09:00', '09:20'], ['09:20', '09:40'], ['09:40', '10:00']]);
  const short = campaign([['09:00', '09:10'], ['10:00', '10:10'], ['11:00', '11:10']]);
  const ok = await apiCall('POST', '/api/campaign/publish', { json: chain });
  const refused = await apiCall('POST', '/api/campaign/publish', { json: short });
  const back = await apiCall('POST', '/api/campaign/publish', { json: twenty });
  equal([ok.status, refused.status, refused.body.error.fields.map((f) => f.field), back.status],
    [200, 400, ['availabilityWindows[0].endTime', 'availabilityWindows[1].endTime', 'availabilityWindows[2].endTime'], 200], 'the chain published, the short windows refused, the windows of the review published again');
});
const middle = await applyAsStudentA();
const middleShortlisted = await apiCall('PATCH', `/api/applications/${middle.body.id}`, { json: { screeningStatus: 'shortlisted' } });
say(`  prepared through the API: Student A applied (${middle.status}, ${middle.body.id}) with the three windows, shortlisted (${middleShortlisted.status}); the setup keeps 20 minutes`);
exec = await executivePage('/executive/interview-setup');
const noteOf = (page) => page.locator('.alert').filter({ hasText: /-minute slot/ });
await check('7 C4: no note with 20 minutes; with 15 minutes the note names 10:20–10:40 and says that 20 minutes gives every window a slot of its own', async () => {
  await exec.page.locator('#slotMinutes-20').waitFor();
  await exec.page.waitForTimeout(200);
  equal(await noteOf(exec.page).count(), 0, 'a note with 20 minutes');
  await exec.page.locator('#slotMinutes-15').check();
  await exec.page.getByText('Some windows hold no 15-minute slot').waitFor();
  const text = await noteOf(exec.page).innerText();
  for (const part of [
    '10:20–10:40 holds no interview of 15 minutes: an applicant who chose only such windows cannot be placed.',
    'Every window holds a slot of its own with 20 minutes.',
  ]) expect(text.includes(part), `"${part}" is not in the note: ${text}`);
  return atThreeWidths(exec.page, 'review c4 twenty-minute windows');
});
await exec.context.close();
await check('7 C8: with 30 minutes no slot fits and the screen points to 20 minutes; with 20 minutes Student A is placed at 10:20–10:40, the only time of the interviewer', async () => {
  const positionId = (await apiCall('GET', '/api/campaign', { token: null })).body.positions[0].id;
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  const put = await apiCall('PUT', '/api/interview-setup', {
    json: {
      slotMinutes: 30,
      roomIds: ['room-a101'],
      interviewers: setup.interviewers.map((i) => (i.id === 'u-int-design'
        ? { id: i.id, positionIds: [positionId], availability: [{ startTime: '10:20', endTime: '10:40' }] }
        : { id: i.id, positionIds: [], availability: [] })),
    },
  });
  equal(put.status, 200, 'the setup with 30 minutes, one interviewer free from 10:20 to 10:40 and one room');
  const screen = await executivePage('/executive/schedule');
  await screen.page.getByText('No interview slot of 30 minutes fits the availability windows').waitFor();
  const note = await screen.page.locator('.alert').filter({ hasText: 'No interview slot of 30 minutes' }).innerText();
  const part = 'Choose a shorter slot duration below and generate the draft again: every window holds a slot of its own with 20 minutes.';
  expect(note.includes(part), `"${part}" is not in the note: ${note}`);
  expect(!note.includes('every window holds a slot of 15 minutes'), `the old claim is still there: ${note}`);
  const shots = await atThreeWidths(screen.page, 'review c8 twenty-minute windows');
  await screen.context.close();
  const generated = await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '11:20', slotMinutes: 20 } });
  const row = (await apiCall('GET', '/api/schedule')).body.rows[0];
  equal([generated.status, row.applicationId, row.status, row.startTime, row.endTime], [200, middle.body.id, 'proposed', '10:20', '10:40'], 'the generated row');
  return shots;
});

say('');
say('Finding 8 (third review) — leaving the application form while it is sent (MOCK_MODE=slow, default fixture)');
await startMock({ MOCK_MODE: 'slow' });
/** Fills the form, sends it, and opens Notifications from the menu while the answer is awaited. */
async function sendAndLeave(page, status) {
  await page.locator('#motivation').fill('I take photos for my class and want to learn layout with the design team.');
  for (const id of ['win-1', 'win-2', 'win-3']) await page.locator(`#window-${id}`).check();
  await page.locator('#cv').setInputFiles(fileOf('cv.pdf', makePdf(60 * 1024, 'CV for the third review')));
  await page.getByText('It is a PDF within the limit').waitFor();
  const answered = page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/api/my/applications', { timeout: 15000 });
  await button(page, 'Submit application').click();
  await button(page, 'Submitting…').waitFor({ timeout: 1500 });
  await page.getByRole('link', { name: 'Notifications', exact: true }).first().click();
  await page.waitForURL('**/applicant/notifications');
  const answer = await answered;
  await page.waitForTimeout(2500); // time enough to be moved, if the answer still moved the applicant
  equal([answer.status(), new URL(page.url()).pathname, await page.getByText('Application submitted').count()], [status, '/applicant/notifications', 0], 'the answer, where the applicant is');
  return answer;
}
const leaving = await signedInPage('studentB', '/applicant/apply/pos-design');
await check('8 C5: an application sent before leaving for Notifications is created, and the applicant stays on Notifications', async () => {
  await leaving.page.locator('#motivation').waitFor({ timeout: 10000 });
  const answer = await sendAndLeave(leaving.page, 201);
  const id = (await answer.json()).id;
  const mine = await fetch('http://localhost:3001/api/my/applications', { headers: { Authorization: `Bearer ${TOKENS.studentB}` } }).then((r) => r.json());
  const items = Array.isArray(mine) ? mine : mine.items;
  equal(items.filter((a) => a.id === id).map((a) => a.positionId), ['pos-design'], 'the application exists');
  await leaving.page.goto(`${APP}/applicant/applications`);
  await leaving.page.locator('.my-application').filter({ hasText: id }).first().waitFor({ timeout: 10000 });
});
await check('8 C5: the same when the answer is 409 DUPLICATE_APPLICATION: the applicant stays on Notifications', async () => {
  await leaving.page.goto(`${APP}/applicant/apply/pos-events`);
  await leaving.page.locator('#motivation').waitFor({ timeout: 10000 });
  const fd = new FormData();
  fd.append('positionId', 'pos-events');
  fd.append('email', 'studentb@clubflow.test');
  fd.append('phone', '+84912345678');
  fd.append('motivation', 'Sent first from another tab.');
  for (const id of ['win-1', 'win-2', 'win-3']) fd.append('availabilityWindowIds', id);
  fd.append('cv', new Blob([makePdf(4000, 'Student B')], { type: 'application/pdf' }), 'cv.pdf');
  const first = await fetch('http://localhost:3001/api/my/applications', { method: 'POST', headers: { Authorization: `Bearer ${TOKENS.studentB}` }, body: fd });
  equal(first.status, 201, 'the application sent first, as from another tab');
  const answer = await sendAndLeave(leaving.page, 409);
  equal((await answer.json()).error.code, 'DUPLICATE_APPLICATION', 'the code of the answer');
});
await leaving.context.close();

await finish('review-fixes.txt');
