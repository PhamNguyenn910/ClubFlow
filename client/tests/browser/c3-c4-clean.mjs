// Optional browser check of C3 and C4 from a clean start (MOCK_FIXTURE=clean): no campaign exists,
// the Executive creates one, publishes it and sets up the interviews. See README.md beside this file.
import {
  APP, apiCall, atThreeWidths, check, checkBrowserRequests, equal, errorOf, executivePage, expect, finish, focused, mark, mutationLines,
  newContext, sameDocument, say, sentDuring, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const status = (page) => page.locator('#status-title + dl').innerText();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const value = (page, id) => page.locator(`#${id}`).inputValue();
const publicCampaign = () => apiCall('GET', '/api/campaign', { token: null });

say(`C3 and C4 from a clean start (MOCK_FIXTURE=clean, mock time 2026-11-12 09:00 +07:00). App: ${APP}; mock API started by this script.`);
say(`Every address except localhost is blocked. ${new Date().toISOString()}`);
await startMock({ MOCK_FIXTURE: 'clean' });
await startApp();
const { page } = await executivePage('/executive/campaign');
await page.locator('#name').waitFor();

await check('1 Manage campaign with nothing published: an empty, editable form; draft status; nothing to discard or close', async () => {
  const copy = (await apiCall('GET', '/api/campaign/draft')).body;
  equal([copy.status, copy.locks, (await publicCampaign()).status], ['draft', { opensOn: false, closesOn: false, interviewDate: false, availabilityWindows: false, all: false }, 404], 'the API');
  equal([await value(page, 'name'), await value(page, 'club'), await value(page, 'opensOn'), await page.locator('input:disabled, textarea:disabled').count()], ['', copy.club, '', 0], 'form');
  const text = await status(page);
  for (const part of ['Draft, not published', 'Not published', 'Set when the campaign is published', 'Not published yet', 'Nothing is published yet']) expect(text.includes(part), `the status panel does not show "${part}": ${text}`);
  const main = await page.locator('main').innerText();
  expect(main.includes('No positions yet') && main.includes('No availability windows yet') && main.includes('Applications can be closed once the campaign is published and open'), 'empty messages');
  equal([await button(page, 'Close Applications').count(), await button(page, 'Discard unpublished changes').count(), await button(page, 'Discard unsaved edits').count()], [0, 0, 0], 'buttons that have nothing to act on');
  return atThreeWidths(page, 'clean c3 empty form');
});
await check('2 Interview setup before publication: a prerequisite message with a link to Manage campaign; no form and no invented data', async () => {
  const sent = await sentDuring(page, async () => {
    await page.getByRole('link', { name: 'Interview setup' }).first().click();
    await page.getByText('Publish the campaign first').waitFor();
  });
  equal(kinds(sent).sort(), ['GET /api/campaign', 'GET /api/interview-setup'], 'requests');
  equal([await page.locator('h1').innerText(), await page.locator('input').count(), await button(page, 'Save Changes').count()], ['Interview setup', 0, 0], 'screen');
  const sizes = await atThreeWidths(page, 'clean c4 prerequisite');
  await page.getByRole('link', { name: 'Go to Manage campaign' }).click();
  await page.locator('#name').waitFor();
  return sizes;
});
await check('3 Save as Draft with only a name: accepted; nothing is public', async () => {
  await mark(page);
  await page.locator('#name').fill('HCS Spring Intake 2027');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save as Draft').click();
    await page.getByText('Draft saved').waitFor();
  });
  equal([kinds(sent), sent[0].body.name, sent[0].body.opensOn, sent[0].body.positions, sent[0].body.availabilityWindows], [['PUT /api/campaign/draft'], 'HCS Spring Intake 2027', null, [], []], 'request');
  expect((await page.locator('[data-message]').innerText()).includes('Nothing is public yet'), 'the message does not say that nothing is public');
  equal([(await publicCampaign()).status, await sameDocument(page)], [404, true], 'public campaign, no reload');
});
await check('4 Preview Campaign of the incomplete draft: no request, placeholders for what is missing, one h1', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Preview Campaign').click();
    await page.getByText('Preview of unpublished form content').waitFor();
    await page.waitForTimeout(300);
  });
  const text = await page.locator('main').innerText();
  for (const part of ['HCS Spring Intake 2027', 'Description not filled in', 'Not set yet', 'No positions have been added yet', 'No availability windows have been added yet']) expect(text.includes(part), `the preview does not show "${part}"`);
  equal([sent.length, await page.locator('h1').count()], [0, 1], 'requests and h1');
  const sizes = await atThreeWidths(page, 'clean c3 preview incomplete');
  await page.getByRole('button', { name: 'Back to editing' }).first().click();
  equal(await value(page, 'name'), 'HCS Spring Intake 2027', 'name after the preview');
  return sizes;
});
await check('5 Publish Campaign while incomplete: nothing is sent; messages on the fields and on both lists; focus on the first', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Publish Campaign').click();
    await page.getByText('The campaign was not published').waitFor();
  });
  equal(sent.length, 0, 'requests');
  equal([await errorOf(page, 'description'), await errorOf(page, 'instructions'), await errorOf(page, 'opensOn'), await errorOf(page, 'closesOn'), await errorOf(page, 'interviewDate'), await page.locator('#positions-error').innerText(), await page.locator('#availabilityWindows-error').innerText()],
    ['Describe the campaign.', 'Enter the application instructions.', 'Enter the opening date.', 'Enter the closing date.', 'Enter the interview date.', 'Add at least one position.', 'Add at least 3 availability windows.'], 'messages');
  equal([await focused(page), await page.locator('#positions-add').getAttribute('aria-describedby')], ['description', 'positions-error'], 'focus and the list message');
});
await check('6 filling the form: date order, quota, duplicate, end before start and overlapping windows are caught next to their fields', async () => {
  await page.locator('#description').fill('Join the club for the spring term.');
  await page.locator('#instructions').fill('Apply for one or more positions with a PDF CV.');
  await page.locator('#opensOn').fill('2026-11-10');
  await page.locator('#closesOn').fill('2026-11-09');
  await page.locator('#interviewDate').fill('2026-11-09');
  equal([await errorOf(page, 'closesOn'), await errorOf(page, 'interviewDate')], ['The closing date must be on or after the opening date (2026-11-10).', 'The interview date must be later than the closing date (2026-11-09).'], 'date order');
  await page.locator('#closesOn').fill('2026-11-20');
  await page.locator('#interviewDate').fill('2026-11-24');
  const rows = [['Media', 'Photographer', '0', 'Takes photos at events.', 'Own camera.'], ['Media', 'photographer', 'two', 'Edits photos.', 'Editing experience.']];
  for (const [i, row] of rows.entries()) {
    await page.locator('#positions-add').click();
    for (const [j, field] of ['department', 'title', 'quota', 'description', 'requirements'].entries()) await page.locator(`#positions-${i}-${field}`).fill(row[j]);
  }
  equal([await errorOf(page, 'positions-0-quota'), await errorOf(page, 'positions-1-quota'), await errorOf(page, 'positions-1-title'), await page.locator('#positions-error').count()],
    ['The quota must be a whole number from 1 to 50.', 'The quota must be a whole number from 1 to 50.', 'Another position already has this department and title.', 0], 'positions');
  await page.locator('#positions-0-quota').fill('2');
  await page.locator('#positions-1-quota').fill('1');
  await page.locator('#positions-1-title').fill('Photo Editor');
  const windows = [['09:00', '10:00'], ['09:30', '10:30'], ['11:00', '10:45']];
  for (const [i, [start, end]] of windows.entries()) {
    await page.locator('#availabilityWindows-add').click();
    await page.locator(`#availabilityWindows-${i}-startTime`).fill(start);
    await page.locator(`#availabilityWindows-${i}-endTime`).fill(end);
  }
  equal([await errorOf(page, 'availabilityWindows-1-startTime'), await errorOf(page, 'availabilityWindows-2-endTime'), await page.locator('#availabilityWindows-error').count()],
    ['This window overlaps the window 09:00–10:00.', 'The end time must be later than the start time (11:00).', 0], 'windows');
  await page.locator('#availabilityWindows-1-startTime').fill('10:00');
  await page.locator('#availabilityWindows-1-endTime').fill('11:00');
  await page.locator('#availabilityWindows-2-endTime').fill('12:00');
  equal(await page.locator('.field-error').count(), 0, 'messages left');
});
await check('7 Publish Campaign: one POST, new rows sent with id null; the server gives the ids and the times; status and ways on are shown', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Publish Campaign').click();
    await page.getByText('Campaign published').waitFor();
  });
  equal([kinds(sent), sent[0].body.positions.map((p) => p.id), sent[0].body.availabilityWindows.map((w) => w.id), sent[0].body.positions[0].quota], [['POST /api/campaign/publish'], [null, null], [null, null, null], 2], 'request');
  const now = (await publicCampaign()).body;
  equal([now.name, now.applicationState, now.opensAt, now.closesAt, now.positions.map((p) => p.title), now.availabilityWindows.length], ['HCS Spring Intake 2027', 'open', '2026-11-10T00:00:00+07:00', '2026-11-21T00:00:00+07:00', ['Photographer', 'Photo Editor'], 3], 'public campaign');
  expect(now.positions.every((p) => /^pos-\d+$/.test(p.id)) && now.availabilityWindows.every((w) => /^win-\d+$/.test(w.id)), 'ids were not given by the server');
  const text = await status(page);
  for (const part of ['Published', 'Open', '21 Nov 2026, 00:00', '12 Nov 2026, 09:00', 'None', 'No unsaved edits']) expect(text.includes(part), `the status panel does not show "${part}": ${text}`);
  equal([await page.locator('[data-message] a').count(), await button(page, 'Close Applications').count(), await page.locator('legend', { hasText: '(new)' }).count(), await sameDocument(page)], [3, 1, 0, true], 'links, Close Applications, rows no longer new, no reload');
  return atThreeWidths(page, 'clean c3 published');
});
await check('8 a visitor who is not signed in sees the published campaign; the request carries no Authorization header', async () => {
  const context = await newContext();
  const visitor = await context.newPage();
  const sent = await sentDuring(visitor, async () => {
    await visitor.goto(`${APP}/`);
    await visitor.getByRole('heading', { name: 'Photo Editor' }).waitFor();
  });
  equal([kinds(sent), sent[0].authorization, await visitor.locator('h1').innerText()], [['GET /api/campaign'], null, 'HCS Spring Intake 2027'], 'visitor');
  await context.close();
});
await check('9 reload: the published campaign is still in the form', async () => {
  await page.reload();
  await page.locator('#name').waitFor();
  equal([await value(page, 'name'), await value(page, 'positions-1-title'), await value(page, 'availabilityWindows-2-endTime'), await value(page, 'closesOn')], ['HCS Spring Intake 2027', 'Photo Editor', '12:00', '2026-11-20'], 'form after reload');
});
const positions = (await publicCampaign()).body.positions;
await check('10 Interview setup after publication: the API\'s interviewers and rooms, the published positions, nothing selected yet', async () => {
  await mark(page);
  await page.getByRole('link', { name: 'Interview setup' }).first().click();
  await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  equal([await page.locator('[aria-labelledby="interviewers-title"] h3').allInnerTexts(), await page.locator('[aria-labelledby="rooms-title"] label').allInnerTexts()], [setup.interviewers.map((i) => i.fullName), setup.rooms.map((r) => r.name)], 'interviewers and rooms');
  equal([await page.locator('[id^="interviewers-1-positionIds-"]').evaluateAll((list) => list.map((el) => el.id.split('positionIds-')[1])), await page.locator('input[type="checkbox"]:checked').count(), await page.locator('input[type="time"]').count()], [positions.map((p) => p.id), 0, 0], 'positions offered, nothing selected, no span');
  expect((await page.locator('[aria-labelledby="day-title"]').innerText()).includes('Tue, 24 Nov 2026'), 'the interview date of the published campaign is not shown');
  equal(await sameDocument(page), true, 'navigation without a page load');
});
await check('11 Save Changes without a room: nothing is sent; the message is on the room group', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await page.locator('#roomIds-error').waitFor();
  });
  equal([sent.length, await page.locator('#roomIds-error').innerText()], [0, 'Select at least one room.'], 'request and message');
});
await check('12 rooms, positions, spans and a new slot duration are chosen and, after the question about the duration, saved in one PUT', async () => {
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  await page.locator(`#roomIds-${setup.rooms[0].id}`).check();
  await page.locator(`#roomIds-${setup.rooms[2].id}`).check();
  for (const p of positions) await page.locator(`#interviewers-0-positionIds-${p.id}`).check();
  await page.locator(`#interviewers-1-positionIds-${positions[1].id}`).check();
  for (const [i, [start, end]] of [['09:00', '12:00'], ['10:00', '11:00']].entries()) {
    await page.locator(`#interviewers-${i}-availability-add`).click();
    await page.locator(`#interviewers-${i}-availability-0-startTime`).fill(start);
    await page.locator(`#interviewers-${i}-availability-0-endTime`).fill(end);
  }
  await page.locator('#slotMinutes-15').check();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    // the slot duration differs from the stored one, so the screen asks first
    await page.locator('dialog[open]').getByText('every assignment in it is cleared').waitFor();
    await page.locator('dialog[open]').getByRole('button', { name: 'Save Changes', exact: true }).click();
    await page.getByText('Interview setup saved').waitFor();
  });
  equal(kinds(sent), ['PUT /api/interview-setup'], 'requests');
  equal(sent[0].body, {
    slotMinutes: 15,
    roomIds: [setup.rooms[0].id, setup.rooms[2].id],
    interviewers: [
      { id: setup.interviewers[0].id, positionIds: positions.map((p) => p.id), availability: [{ startTime: '09:00', endTime: '12:00' }] },
      { id: setup.interviewers[1].id, positionIds: [positions[1].id], availability: [{ startTime: '10:00', endTime: '11:00' }] },
      { id: setup.interviewers[2].id, positionIds: [], availability: [] },
    ],
  }, 'body');
});
await check('13 reload: the saved setup is shown', async () => {
  await page.reload();
  await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal([await page.locator('#slotMinutes-15').isChecked(), await page.locator('[id^="roomIds-"]:checked').count(), await page.locator('[id^="interviewers-0-positionIds-"]:checked').count(), await value(page, 'interviewers-1-availability-0-endTime')], [true, 2, 2, '11:00'], 'after reload');
  return atThreeWidths(page, 'clean c4 saved setup');
});
await check('14 a position removed from the campaign and published leaves the interviewers (the server\'s rule), and the setup screen follows', async () => {
  await page.getByRole('link', { name: 'Manage campaign' }).first().click();
  await page.locator('#name').waitFor();
  await page.locator('#positions-0-remove').click();
  await button(page, 'Publish Campaign').click();
  await page.getByText('Campaign published').waitFor();
  await page.getByRole('link', { name: 'Continue to Interview setup' }).click();
  await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal([await page.locator('[id^="interviewers-0-positionIds-"]').count(), await page.locator('[id^="interviewers-0-positionIds-"]:checked').count(), (await apiCall('GET', '/api/interview-setup')).body.interviewers[0].positionIds], [1, 1, [positions[1].id]], 'positions of the first interviewer');
});

say('');
await check('what the pages sent during the whole run', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/campaign', 'GET /api/campaign/draft', 'PUT /api/campaign/draft', 'POST /api/campaign/publish',
  'GET /api/interview-setup', 'PUT /api/interview-setup',
], null));
say('');
say('Requests that changed something, as the mock logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c3-c4-clean.txt');
