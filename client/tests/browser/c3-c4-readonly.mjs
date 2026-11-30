// Optional browser check of C3 and C4 once nothing may change any more: after the interview
// schedule is confirmed (prepared through the API, because its screens belong to a later phase),
// and after applications closed by the calendar. See README.md beside this file.
import {
  APP, apiCall, atThreeWidths, browserRequests, check, equal, executivePage, expect, finish, say, sentDuring, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const value = (page, id) => page.locator(`#${id}`).inputValue();
const enabledInputs = (page) => page.locator('main input:enabled, main textarea:enabled, main select:enabled').count();
const changing = ['Save as Draft', 'Publish Campaign', 'Close Applications', 'Discard unsaved edits', 'Discard unpublished changes', 'Add position', 'Add window', 'Save Changes', 'Add availability span'];
const offered = async (page) => {
  const found = [];
  for (const name of changing) if (await button(page, name).count()) found.push(name);
  return found.concat(await page.locator('main button[id$="-remove"]').count() ? ['a Remove button'] : []);
};

say(`C3 and C4 read-only. App: ${APP}; mock API started by this script. Every address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
const { context, page: staleCampaign } = await executivePage('/executive/campaign');
await staleCampaign.locator('#name').waitFor();
const staleSetup = await context.newPage();
await staleSetup.goto(`${APP}/executive/interview-setup`);
await staleSetup.getByRole('heading', { name: 'Interviewers' }).waitFor();
// both tabs now hold a form that was loaded while everything could still change
await staleCampaign.locator('#positions-0-quota').fill('7');
await staleSetup.locator('#roomIds-room-a103').check();

say('');
say('After the schedule is confirmed');
await check('preparation through the API: shortlist, generate, adjust, close applications, confirm the schedule', async () => {
  const steps = [];
  for (const id of ['A01', 'A02']) steps.push((await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } })).status);
  steps.push((await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } })).status);
  steps.push((await apiCall('PUT', '/api/schedule/draft', { json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } })).status);
  steps.push((await apiCall('POST', '/api/campaign/close-applications')).status);
  const confirmed = await apiCall('POST', '/api/schedule/confirm');
  steps.push(confirmed.status);
  equal(steps, [200, 200, 200, 200, 200, 200], `statuses (${JSON.stringify(confirmed.body).slice(0, 200)})`);
  equal([(await apiCall('GET', '/api/campaign/draft')).body.locks.all, (await apiCall('GET', '/api/interview-setup')).body.locked], [true, true], 'locks.all and locked');
});
await check('Manage campaign, form loaded before the confirmation: Save as Draft is refused (409 SCHEDULE_CONFIRMED); the message is shown, the value stays, the current campaign can be loaded', async () => {
  const sent = await sentDuring(staleCampaign, async () => {
    await button(staleCampaign, 'Save as Draft').click();
    await staleCampaign.getByText('The draft was not saved').waitFor();
  });
  equal([kinds(sent), await value(staleCampaign, 'positions-0-quota')], [['PUT /api/campaign/draft'], '7'], 'request and kept value');
  const text = await staleCampaign.locator('[data-message]').innerText();
  expect(/confirmed/i.test(text) && text.includes('Your values are still in the form'), `message: ${text}`);
  const again = await sentDuring(staleCampaign, async () => {
    await button(staleCampaign, 'Load the current campaign').click();
    await staleCampaign.getByText('This campaign is read-only').waitFor();
  });
  equal(kinds(again).sort(), ['GET /api/campaign', 'GET /api/campaign/draft'], 'requests of loading again');
});
await check('Manage campaign opened after the confirmation: every value can be read, nothing can be changed, Preview Campaign still works', async () => {
  const page = staleCampaign;
  await page.reload();
  await page.getByText('This campaign is read-only').waitFor();
  const copy = (await apiCall('GET', '/api/campaign/draft')).body;
  equal([await enabledInputs(page), await offered(page)], [0, []], 'inputs that can be edited, buttons that change something');
  equal([await value(page, 'name'), await value(page, 'closesOn'), await value(page, 'positions-3-title'), await value(page, 'positions-0-quota'), await value(page, 'availabilityWindows-4-endTime')],
    [copy.name, copy.closesOn, copy.positions[3].title, String(copy.positions[0].quota), copy.availabilityWindows[4].endTime], 'values');
  const text = await page.locator('#status-title + dl').innerText();
  expect(/Closed early/.test(text) && /Confirmed at/.test(text) && /read-only/.test(text), `status panel: ${text}`);
  const sizes = await atThreeWidths(page, 'read-only c3 manage campaign');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Preview Campaign').click();
    await page.getByText('Preview of unpublished form content').waitFor();
    await page.getByRole('button', { name: 'Back to editing' }).first().click();
    await page.locator('#name').waitFor();
  });
  equal(sent.length, 0, 'requests of the preview');
  return sizes;
});
await check('Interview setup, form loaded before the confirmation: Save Changes is refused (409 SCHEDULE_CONFIRMED); the message is shown, the value stays, the current setup can be loaded', async () => {
  const sent = await sentDuring(staleSetup, async () => {
    await button(staleSetup, 'Save Changes').click();
    await staleSetup.getByText('The interview setup was not saved').waitFor();
  });
  equal([kinds(sent), await staleSetup.locator('#roomIds-room-a103').isChecked()], [['PUT /api/interview-setup'], true], 'request and kept value');
  expect(/confirmed/i.test(await staleSetup.locator('[data-message]').innerText()), 'the message of the API is not shown');
  await button(staleSetup, 'Load the current setup').click();
  await staleSetup.getByText('This setup is read-only').waitFor();
});
await check('Interview setup opened after the confirmation: every value can be read, nothing can be changed', async () => {
  const page = staleSetup;
  await page.reload();
  await page.getByText('This setup is read-only').waitFor();
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  equal([await enabledInputs(page), await offered(page)], [0, []], 'inputs that can be edited, buttons that change something');
  equal([await page.locator('[id^="roomIds-"]:checked').count(), await page.locator('[id^="interviewers-0-positionIds-"]:checked').count(), await value(page, 'interviewers-0-availability-0-startTime'), await page.locator(`#slotMinutes-${setup.slotMinutes}`).isChecked()],
    [setup.rooms.filter((r) => r.selected).length, setup.interviewers[0].positionIds.length, setup.interviewers[0].availability[0].startTime, true], 'values');
  return atThreeWidths(page, 'read-only c4 interview setup');
});
await check('the pages changed nothing: the only requests that were not GETs are the sign-in and the two refused saves', async () => {
  equal(browserRequests.filter((r) => r.method !== 'GET').map((r) => `${r.method} ${r.path}`), ['POST /api/auth/login', 'PUT /api/campaign/draft', 'PUT /api/interview-setup'], 'requests');
});
await staleSetup.close();

say('');
say('After applications closed by the calendar (mock started with DEMO_NOW=2026-11-21T09:00:00+07:00, the day after the closing date)');
await startMock({ DEMO_NOW: '2026-11-21T09:00:00+07:00' });
const page = staleCampaign;
await check('the closing date is locked and Close Applications is not offered; other changes are saved and published, and applications stay closed', async () => {
  await page.reload();
  await page.locator('#name').waitFor();
  const copy = (await apiCall('GET', '/api/campaign/draft')).body;
  equal([copy.applicationState, copy.closedEarly, copy.locks.closesOn, copy.locks.all], ['closed', false, true, false], 'the API');
  equal([await page.locator('#closesOn').isDisabled(), await value(page, 'closesOn'), await button(page, 'Close Applications').count()], [true, '2026-11-20', 0], 'form');
  await page.locator('#positions-0-quota').fill('5');
  const saved = await sentDuring(page, async () => {
    await button(page, 'Save as Draft').click();
    await page.getByText('Draft saved').waitFor();
  });
  equal([kinds(saved), saved[0].body.closesOn], [['PUT /api/campaign/draft'], '2026-11-20'], 'the locked date is sent with the form');
  await button(page, 'Publish Campaign').click();
  await page.getByText('Campaign published').waitFor();
  const now = (await apiCall('GET', '/api/campaign', { token: null })).body;
  equal([now.applicationState, now.closedEarly, now.closesAt, now.positions[0].quota], ['closed', false, '2026-11-21T00:00:00+07:00', 5], 'public campaign');
});
await check('TEST-ONLY intercepted working copy (a later closing date and a new name saved before the closing, never published): the form sends the closing date in effect and keeps the other pending change; the API accepts it', async () => {
  const refused = await apiCall('PUT', '/api/campaign/draft', { json: { ...configurationOf((await apiCall('GET', '/api/campaign/draft')).body), closesOn: '2026-11-25' } });
  equal([refused.status, refused.body.error.code], [409, 'CAMPAIGN_FIELD_LOCKED'], 'what the API answers when the pending date is sent unchanged');
  await page.route('**/api/campaign/draft', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const response = await route.fetch();
    const copy = await response.json();
    return route.fulfill({ response, json: { ...copy, closesOn: '2026-11-25', name: `${copy.name} (pending)`, hasUnpublishedChanges: true } });
  });
  await page.reload();
  await page.locator('#name').waitFor();
  const name = await value(page, 'name');
  equal([await value(page, 'closesOn'), name.endsWith('(pending)')], ['2026-11-20', true], 'closing date shown, pending name kept');
  expect((await page.locator('[aria-labelledby="timeline-title"]').innerText()).includes('Wed, 25 Nov 2026, which can no longer be published'), 'the form does not say what happened to the pending date');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save as Draft').click();
    await page.getByText('Draft saved').waitFor();
  });
  equal([kinds(sent), sent[0].body.closesOn, sent[0].body.name], [['PUT /api/campaign/draft'], '2026-11-20', name], 'request');
  await page.unroute('**/api/campaign/draft');
  equal((await apiCall('GET', '/api/campaign/draft')).body.name, name, 'the working copy on the server');
});

function configurationOf(copy) {
  const keys = ['name', 'club', 'description', 'instructions', 'opensOn', 'closesOn', 'interviewDate'];
  return {
    ...Object.fromEntries(keys.map((key) => [key, copy[key]])),
    positions: copy.positions.map(({ applicationCount, ...position }) => position),
    availabilityWindows: copy.availabilityWindows,
  };
}
await finish('c3-c4-readonly.txt');
