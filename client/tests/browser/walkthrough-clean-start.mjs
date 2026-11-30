// Phase 08: the start of the main flow from nothing (MOCK_FIXTURE=clean), through the UI only.
// One run of the mock, never restarted. The Executive creates the campaign (rows added and
// removed, Save as Draft, Preview Campaign, refused publications, Publish Campaign), a visitor sees
// it, the Executive sets up the interviews, Student A applies once, and the first application
// locks what it must lock in Manage campaign. The script only reads the API (GET) to compare.
// See README.md beside this file.
import {
  ACCOUNTS, API, APP, TOKENS, check, equal, errorOf, expect, fileOf, finish, makePdf, newContext, requestLines, save, say, sentDuring,
  startApp, startMock,
} from './lib.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const reads = [];
async function read(url, who = 'exec') {
  const token = who ? TOKENS[who] : null;
  const response = await fetch(API + url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  reads.push(`GET ${url} ${response.status}`);
  return { status: response.status, body: await response.json() };
}
const actions = [];
const act = (who, text) => actions.push(`${who.padEnd(10)} ${text}`);
const answers = [];
function track(context, label) {
  context.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/api/')) answers.push({ who: label.who, method: response.request().method(), path: url.pathname, status: response.status() });
  });
}
async function signIn(page, who) {
  const [email, password] = ACCOUNTS[who];
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
}

say('Phase 08 clean start through the UI only: MOCK_FIXTURE=clean, mock in normal mode, started once and never restarted.');
say(`App: ${APP} (the built client behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock({ MOCK_FIXTURE: 'clean' });
await startApp();

const visitorLabel = { who: 'visitor' };
const visitorContext = await newContext();
track(visitorContext, visitorLabel);
const vp = await visitorContext.newPage();
const execLabel = { who: 'exec' };
const execContext = await newContext();
track(execContext, execLabel);
const ep = await execContext.newPage();

await check('nothing is published yet: the public page says so; the Executive signs in from it and lands on the Executive home', async () => {
  act('visitor', 'opens the app at /');
  await vp.goto(`${APP}/`);
  await vp.getByText('No campaign has been published yet').waitFor();
  equal([await vp.locator('li.position').count(), (await read('/api/campaign', null)).status], [0, 404], 'no campaign');
  act('exec', 'opens the app at /, clicks Sign in, signs in');
  await ep.goto(`${APP}/`);
  await nav(ep, 'Sign in').click();
  await signIn(ep, 'exec');
  equal(new URL(ep.url()).pathname, '/executive', 'home');
});
await check('C3 Manage campaign: an empty form; Save as Draft with only a name; Preview Campaign shows what is missing', async () => {
  act('exec', 'clicks Manage campaign, types the name, presses Save as Draft, then Preview Campaign and Back to editing');
  await nav(ep, 'Manage campaign').click();
  await ep.locator('#name').waitFor();
  equal([await ep.locator('#name').inputValue(), await ep.locator('#opensOn').inputValue()], ['', ''], 'empty form');
  await ep.locator('#name').fill('HCS Spring Intake 2027');
  await button(ep, 'Save as Draft').click();
  await ep.getByText('Draft saved').waitFor();
  equal([(await read('/api/campaign/draft')).body.name, (await read('/api/campaign', null)).status], ['HCS Spring Intake 2027', 404], 'draft saved, nothing public');
  await button(ep, 'Preview Campaign').click();
  await ep.getByText('Preview of unpublished form content').waitFor();
  const text = await ep.locator('main').innerText();
  for (const part of ['HCS Spring Intake 2027', 'Description not filled in', 'No positions have been added yet']) expect(text.includes(part), `the preview does not show "${part}"`);
  await ep.getByRole('button', { name: 'Back to editing' }).first().click();
});
await check('C3 Publish Campaign while incomplete: nothing is sent; messages on the fields and the lists', async () => {
  act('exec', 'presses Publish Campaign');
  const sent = await sentDuring(ep, async () => {
    await button(ep, 'Publish Campaign').click();
    await ep.getByText('The campaign was not published').waitFor();
  });
  equal([sent.length, await errorOf(ep, 'description'), await ep.locator('#positions-error').innerText(), await ep.locator('#availabilityWindows-error').innerText()],
    [0, 'Describe the campaign.', 'Add at least one position.', 'Add at least 3 availability windows.'], 'messages');
});
await check('C3 the details, three positions with one removed again, five windows with one removed again', async () => {
  act('exec', 'fills Description, Instructions and the three dates; adds three positions and removes the third; adds five windows and removes the fifth');
  await ep.locator('#description').fill('Join HCS for the spring term: writing, design and events for the student community.');
  await ep.locator('#instructions').fill('Apply for one or more positions. Each application needs a PDF CV, a short statement and three availability windows.');
  await ep.locator('#opensOn').fill('2026-11-10');
  await ep.locator('#closesOn').fill('2026-11-20');
  await ep.locator('#interviewDate').fill('2026-11-24');
  const rows = [
    ['Content & Communications', 'Content Writer', '3', 'Write announcements and member stories.', 'Clear Vietnamese writing.'],
    ['Design & Media', 'Visual Designer', '2', 'Design posters and social posts.', 'A small portfolio.'],
    ['Temporary', 'Row to remove', '1', 'Removed before publishing.', 'None.'],
  ];
  for (const [i, row] of rows.entries()) {
    await ep.locator('#positions-add').click();
    for (const [j, field] of ['department', 'title', 'quota', 'description', 'requirements'].entries()) await ep.locator(`#positions-${i}-${field}`).fill(row[j]);
  }
  await ep.locator('#positions-2-remove').click();
  for (const [i, [start, end]] of [['09:00', '10:00'], ['10:00', '11:00'], ['11:00', '12:00'], ['14:00', '15:00'], ['15:00', '16:00']].entries()) {
    await ep.locator('#availabilityWindows-add').click();
    await ep.locator(`#availabilityWindows-${i}-startTime`).fill(start);
    await ep.locator(`#availabilityWindows-${i}-endTime`).fill(end);
  }
  await ep.locator('#availabilityWindows-4-remove').click();
  equal([await ep.locator('input[id^="positions-"][id$="-title"]').count(), await ep.locator('input[id^="availabilityWindows-"][id$="-startTime"]').count(), await ep.locator('.field-error').count()], [2, 4, 0], 'rows and messages');
});
await check('C3 impossible dates: a closing date before the opening date, and one before the server\'s date (from the working copy\'s serverTime), are refused before sending', async () => {
  act('exec', 'sets Closing date to 2026-11-09, presses Publish Campaign; then 2026-11-11, presses Publish Campaign');
  await ep.locator('#closesOn').fill('2026-11-09');
  const local = await sentDuring(ep, async () => {
    await button(ep, 'Publish Campaign').click();
    await ep.getByText('The campaign was not published').waitFor();
  });
  equal([local.length, await errorOf(ep, 'closesOn')], [0, 'The closing date must be on or after the opening date (2026-11-10).'], 'refused locally');
  await ep.locator('#closesOn').fill('2026-11-11');
  const sent = await sentDuring(ep, async () => {
    await button(ep, 'Publish Campaign').click();
    await ep.locator('#closesOn-error').waitFor();
  });
  equal([kinds(sent), await errorOf(ep, 'closesOn'), await ep.locator('#positions-1-title').inputValue()], [[], 'The closing date cannot be before today (2026-11-12).', 'Visual Designer'], 'refused before sending, values kept');
});
let published = null;
await check('C3 Publish Campaign: the server gives the ids; a visitor sees the campaign', async () => {
  act('exec', 'sets Closing date to 2026-11-20, presses Publish Campaign');
  await ep.locator('#closesOn').fill('2026-11-20');
  await button(ep, 'Publish Campaign').click();
  await ep.getByText('Campaign published').waitFor();
  published = (await read('/api/campaign', null)).body;
  equal([published.name, published.applicationState, published.positions.map((p) => p.title), published.availabilityWindows.length], ['HCS Spring Intake 2027', 'open', ['Content Writer', 'Visual Designer'], 4], 'public campaign');
  act('visitor', 'clicks Campaign in the navigation');
  await nav(vp, 'Campaign').click();
  await vp.locator('li.position').first().waitFor();
  equal([await vp.locator('h1').innerText(), await vp.locator('li.position h4').allInnerTexts()], ['HCS Spring Intake 2027', ['Content Writer', 'Visual Designer']], 'the public page');
});
await check('C4 Interview setup: rooms, positions (one interviewer with both), a span each; Save Changes; a reload shows it', async () => {
  act('exec', 'clicks Continue to Interview setup; ticks A101 and B203; gives each interviewer positions and a span 09:00–11:00; presses Save Changes');
  await ep.getByRole('link', { name: 'Continue to Interview setup' }).click();
  await ep.getByRole('heading', { name: 'Interviewers' }).waitFor();
  const setup = (await read('/api/interview-setup')).body;
  equal([setup.interviewers.length, setup.rooms.filter((r) => r.selected).length, await ep.locator('input[type="checkbox"]:checked').count()], [3, 0, 0], 'nothing chosen yet');
  const [content, design] = published.positions.map((p) => p.id);
  const want = { 'u-int-comms': [content, design], 'u-int-content': [content], 'u-int-design': [design] };
  await ep.locator('#roomIds-room-a101').check();
  await ep.locator('#roomIds-room-b203').check();
  for (const [i, person] of setup.interviewers.entries()) {
    for (const id of want[person.id]) await ep.locator(`#interviewers-${i}-positionIds-${id}`).check();
    await ep.locator(`#interviewers-${i}-availability-add`).click();
    await ep.locator(`#interviewers-${i}-availability-0-startTime`).fill('09:00');
    await ep.locator(`#interviewers-${i}-availability-0-endTime`).fill('11:00');
  }
  await button(ep, 'Save Changes').click();
  await ep.getByText('Interview setup saved').waitFor();
  const stored = (await read('/api/interview-setup')).body;
  equal([stored.rooms.filter((r) => r.selected).map((r) => r.id), Object.fromEntries(stored.interviewers.map((p) => [p.id, p.positionIds])), stored.slotMinutes], [['room-a101', 'room-b203'], want, 20], 'stored');
  act('exec', 'reloads the page');
  await ep.reload();
  await ep.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal([await ep.locator('#roomIds-room-b203').isChecked(), await ep.locator('#interviewers-0-availability-0-endTime').inputValue()], [true, '11:00'], 'after a reload');
});
await check('C5 Student A applies for Content Writer from the public page, through sign-in: the first application, A01', async () => {
  const content = published.positions[0].id;
  act('visitor', 'clicks Apply on Content Writer, signs in as Student A, fills the form, presses Submit application');
  await vp.locator('li.position', { has: vp.locator(`#position-${content}`) }).getByRole('link', { name: 'Apply' }).click();
  await vp.waitForURL(`**/login?returnTo=%2Fapplicant%2Fapply%2F${content}`);
  await signIn(vp, 'studentA');
  visitorLabel.who = 'studentA';
  await vp.locator('#motivation').waitFor();
  await vp.locator('#motivation').fill('I write for my faculty newsletter and would like to tell member stories for HCS.');
  const windows = published.availabilityWindows.slice(0, 3).map((w) => w.id);
  for (const id of windows) await vp.locator(`#window-${id}`).check();
  await vp.locator('#cv').setInputFiles(fileOf('nguyen-tran-bao-anh.pdf', makePdf(90 * 1024, 'CV of Nguyen Tran Bao Anh')));
  await vp.getByText('It is a PDF within the limit').waitFor();
  await button(vp, 'Submit application').click();
  await vp.getByText('Application submitted').waitFor();
  const mine = (await read('/api/my/applications', 'studentA')).body.items;
  equal([mine.map((a) => a.id), mine[0].positionId, mine[0].availabilityWindowIds, new URL(vp.url()).pathname], [['A01'], content, windows, '/applicant/applications/A01'], 'created');
});
await check('C3 after the first application: opening date, interview date and windows are locked, the position cannot be removed (the API\'s locks)', async () => {
  act('exec', 'clicks Manage campaign in the navigation');
  await nav(ep, 'Manage campaign').click();
  await ep.locator('#name').waitFor();
  const copy = (await read('/api/campaign/draft')).body;
  equal(copy.locks, { opensOn: true, closesOn: false, interviewDate: true, availabilityWindows: true, all: false }, 'locks of the API');
  equal([await ep.locator('#opensOn').isDisabled(), await ep.locator('#closesOn').isDisabled(), await ep.locator('#interviewDate').isDisabled(),
    await ep.locator('input[type="time"]:disabled').count(), await ep.locator('#availabilityWindows-add').count(), await ep.locator('#positions-0-remove').count(), await ep.locator('#positions-1-remove').count()],
  [true, false, true, 8, 0, 0, 1], 'the form');
  expect((await ep.locator('[aria-labelledby="positions-title"] .lock-note').first().innerText()).startsWith('1 application received'), 'the lock note');
});
await check('every change the mock received came from a page; the script sent GETs only', async () => {
  const fromMock = requestLines().filter((l) => !l.startsWith('GET ')).sort();
  const fromPages = answers.filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.path} ${a.status}`).sort();
  equal(fromMock, fromPages, 'changes');
  return `${fromMock.length} changes, all from the pages; ${reads.length} read-only GETs by the script`;
});
save('walkthrough-clean-ui-actions.txt', `UI interactions of the clean-start walkthrough, in order:\n${actions.join('\n')}\n`);
save('walkthrough-clean-mock-log.txt', `The mock's request log (MOCK_FIXTURE=clean, one process):\n${requestLines().join('\n')}\n`);
await finish('walkthrough-clean-start.txt');
