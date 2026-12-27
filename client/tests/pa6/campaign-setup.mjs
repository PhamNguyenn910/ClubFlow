// PA#6, F1 to F4 through the screens, on the real back end, from the PA6 demonstration dataset:
// the published campaign page (F1), who may reach the Executive's screens (F2), creating and
// publishing a campaign (F3) and the interview setup (F4). See README.md beside this file.
//
// Every change is made by pressing the app's own links, buttons and forms. The script itself only
// reads the API (GET, with a demo account's token) to compare what a screen shows with what the
// server stores. The server is the real one, started and restarted by real-backend.mjs.
import { startPa6 } from './real-backend.mjs';

const pa6 = await startPa6();
const { lib, APP, read } = pa6;
const { ACCOUNTS, atThreeWidths, check, equal, errorOf, expect, fileOf, finish, makePdf, newContext, say, sentDuring } = lib;

const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
const mainText = (page) => page.locator('main').innerText();
/** True when the text shows `part`; the club name stands in a line the style sheet writes in capitals. */
const shows = (text, part) => text.toLowerCase().includes(part.toLowerCase());
const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const changes = (sent) => kinds(sent.filter((r) => r.method !== 'GET'));
const addressOf = (page) => page.url().slice(APP.length);
const TURNED_AWAY = 'This screen is not available to your account';
/** The titles in the order the campaign page lists them: by department, departments in the order they first appear. */
const byDepartment = (positions) => [...new Set(positions.map((p) => p.department))].flatMap((d) => positions.filter((p) => p.department === d).map((p) => p.title));

// ---- one browser context per person, as the rubric asks; every /api answer a page receives is kept
const answers = []; // { who, method, path, status }
async function person(who) {
  const context = await newContext();
  context.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/api/')) answers.push({ who, method: response.request().method(), path: url.pathname, status: response.status() });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  return page;
}
async function signInHere(page, account) {
  const [email, password] = ACCOUNTS[account];
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
  await page.locator('h1').waitFor();
}
const account = (page) => page.locator('.account-name').innerText();
/** The values of the campaign form that the API also has, in the API's shape. */
const formOf = (page) => page.evaluate(() => {
  const value = (id) => document.getElementById(id).value;
  const rows = (prefix, fields) => {
    const out = [];
    for (let i = 0; document.getElementById(`${prefix}-${i}-${fields[0]}`); i += 1) out.push(Object.fromEntries(fields.map((f) => [f, value(`${prefix}-${i}-${f}`)])));
    return out;
  };
  return {
    name: value('name'), club: value('club'), description: value('description'), instructions: value('instructions'),
    opensOn: value('opensOn'), closesOn: value('closesOn'), interviewDate: value('interviewDate'),
    positions: rows('positions', ['department', 'title', 'quota', 'description', 'requirements']),
    availabilityWindows: rows('availabilityWindows', ['startTime', 'endTime']),
  };
});
/** The same values of a configuration the API answered. */
const shapeOf = (c) => ({
  name: c.name, club: c.club, description: c.description, instructions: c.instructions,
  opensOn: c.opensOn, closesOn: c.closesOn, interviewDate: c.interviewDate,
  positions: c.positions.map((p) => ({ department: p.department, title: p.title, quota: String(p.quota), description: p.description, requirements: p.requirements })),
  availabilityWindows: c.availabilityWindows.map((w) => ({ startTime: w.startTime, endTime: w.endTime })),
});
/** The interview setup form: duration, rooms, and per interviewer the positions and the spans. */
const setupOf = (page) => page.evaluate(() => ({
  slotMinutes: Number(document.querySelector('input[name="slotMinutes"]:checked').id.replace('slotMinutes-', '')),
  roomIds: [...document.querySelectorAll('input[id^="roomIds-"]:checked')].map((el) => el.id.replace('roomIds-', '')),
  interviewers: [...document.querySelectorAll('[aria-labelledby="interviewers-title"] article')].map((card, i) => ({
    name: card.querySelector('h3').textContent,
    positionIds: [...card.querySelectorAll('input[type="checkbox"]:checked')].map((el) => el.id.replace(`interviewers-${i}-positionIds-`, '')),
    availability: [...card.querySelectorAll('input[id$="-startTime"]')].map((el) => `${el.value}-${document.getElementById(el.id.replace('startTime', 'endTime')).value}`),
  })),
}));
const setupShapeOf = (s) => ({
  slotMinutes: s.slotMinutes,
  roomIds: s.rooms.filter((r) => r.selected).map((r) => r.id),
  interviewers: s.interviewers.map((i) => ({ name: i.fullName, positionIds: i.positionIds, availability: i.availability.map((a) => `${a.startTime}-${a.endTime}`) })),
});
async function saveSetup(page, { asks }) {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    if (asks) {
      await page.locator('dialog[open]').getByText('Save these changes?').waitFor();
      await inDialog(page, 'Save Changes').click();
    }
    await page.getByText('Interview setup saved').waitFor();
  });
  equal(changes(sent), ['PUT /api/interview-setup'], 'requests of Save Changes');
}

say('PA#6 F1–F4 through the screens. Real back end: Express (server/src/start.js) on PostgreSQL, in a schema of this run.');
say(`App: ${APP} (client/dist behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);
say('');

const visitor = await person('visitor');
const exec = await person('exec');
const applicant = await person('studentA');
const interviewer = await person('int-content');
const prepared = (await read('/api/campaign/draft')).body;
const ADDED = { department: 'Design & Media', title: 'Photographer', quota: '2', description: 'Photograph club events and portraits of new members.', requirements: 'Two or three sample photos; own camera not required.' };

// ================================================================ before the publication
say('Before the first publication');
await check('F1-01 a visitor is told that no campaign is published yet; nothing of the prepared draft is shown, and the API answers 404', async () => {
  await visitor.goto(`${APP}/`);
  await visitor.getByText('No campaign has been published yet').waitFor();
  const text = await mainText(visitor);
  for (const hidden of [prepared.name, ...prepared.positions.map((p) => p.title)]) expect(!text.includes(hidden), `the page shows "${hidden}" of the draft`);
  equal([await visitor.getByRole('link', { name: 'Apply' }).count(), (await read('/api/campaign', null)).status, await visitor.locator('.state-error').count()], [0, 404, 0], 'no position, 404, an empty state and not an error');
});
await check('F2-01 each role signs in in its own window; the Applicant and the Interviewer are turned away from Manage campaign and Interview setup, stay signed in, and the API refuses them too', async () => {
  await exec.goto(`${APP}/login`);
  await signInHere(exec, 'exec');
  equal(addressOf(exec), '/executive', 'the home of the Executive');
  for (const [page, who] of [[applicant, 'studentA'], [interviewer, 'int-content']]) {
    await page.goto(`${APP}/login`);
    await signInHere(page, who);
    const name = await account(page);
    for (const address of ['/executive/campaign', '/executive/interview-setup']) {
      const sent = await sentDuring(page, async () => {
        await page.goto(APP + address);
        await page.getByRole('heading', { name: TURNED_AWAY }).waitFor();
      });
      equal([kinds(sent).filter((k) => k !== 'GET /api/auth/me'), addressOf(page), await account(page)], [[], address, name], `${who} at ${address}`);
    }
    equal([(await read('/api/campaign/draft', who)).status, (await read('/api/interview-setup', who)).status], [403, 403], `the API to ${who}`);
  }
  equal([(await read('/api/campaign/draft', null)).status, (await read('/api/interview-setup', null)).status], [401, 401], 'the API without a token');
});
await check('F3-01 Manage campaign shows the prepared draft exactly as the API stores it: not published, nothing locked', async () => {
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
  equal(await formOf(exec), shapeOf(prepared), 'the form against GET /api/campaign/draft');
  const status = await exec.locator('[aria-labelledby="status-title"]').innerText();
  for (const part of ['Draft, not published', 'Not published', 'Not published yet', 'Nothing is published yet']) expect(status.includes(part), `the status lacks "${part}"`);
  equal([prepared.status, prepared.applicationState, await exec.locator('main input:disabled, main textarea:disabled').count()], ['draft', 'unpublished', 0], 'draft, nothing disabled');
});
await check('F3-02 Publish Campaign with a blank name, impossible dates or a quota of 0 is refused before anything is sent, with a message on each field; the values stay in the form', async () => {
  const refuse = async () => {
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Publish Campaign').click();
      await exec.getByText('The campaign was not published').waitFor();
    });
    equal(kinds(sent), [], 'requests of a refused publication');
  };
  await exec.locator('#name').fill('   ');
  await exec.locator('#closesOn').fill('2026-11-01');
  await exec.locator('#positions-0-quota').fill('0');
  await refuse();
  equal([await errorOf(exec, 'name'), await errorOf(exec, 'closesOn'), await errorOf(exec, 'positions-0-quota')],
    ['Enter the campaign name.', 'The closing date must be on or after the opening date (2026-11-02).', 'The quota must be a whole number from 1 to 50.'], 'messages');
  expect((await mainText(exec)).includes('3 fields need attention'), 'the summary does not count three fields');
  // a closing date before the server's date (serverTime of the working copy), then an interview on the closing date
  await exec.locator('#name').fill(prepared.name);
  await exec.locator('#positions-0-quota').fill('3');
  await exec.locator('#closesOn').fill('2026-11-11');
  await refuse();
  equal(await errorOf(exec, 'closesOn'), 'The closing date cannot be before today (2026-11-12).', 'closing before the server date');
  await exec.locator('#closesOn').fill('2026-11-20');
  await exec.locator('#interviewDate').fill('2026-11-20');
  await refuse();
  equal([await errorOf(exec, 'closesOn'), await errorOf(exec, 'interviewDate')], [null, 'The interview date must be later than the closing date (2026-11-20).'], 'interview on the closing date');
  equal([await exec.locator('#description').inputValue(), await exec.locator('#positions-3-title').inputValue(), (await read('/api/campaign', null)).status],
    [prepared.description, 'Event Coordinator', 404], 'values kept, nothing public');
  await exec.locator('#interviewDate').fill('2026-11-24');
});
await check('F3-03 rows are added and removed: a fifth position stays, a sixth position and a sixth window are added and removed again', async () => {
  await exec.locator('#positions-add').click();
  for (const [field, value] of Object.entries(ADDED)) await exec.locator(`#positions-4-${field}`).fill(value);
  await exec.locator('#positions-add').click();
  await exec.locator('#positions-5-title').fill('Row to remove');
  await exec.locator('#positions-5-remove').click();
  await exec.locator('#availabilityWindows-add').click();
  await exec.locator('#availabilityWindows-5-startTime').fill('16:00');
  await exec.locator('#availabilityWindows-5-endTime').fill('17:00');
  await exec.locator('#availabilityWindows-5-remove').click();
  const form = await formOf(exec);
  equal([form.positions.map((p) => p.title), form.availabilityWindows.length, await exec.locator('.field-error').count()],
    [[...prepared.positions.map((p) => p.title), 'Photographer'], 5, 0], 'rows');
});
const DRAFT_NOTE = ' Edited in the draft.';
await check('F3-04 Save as Draft, pressed twice, sends one request and stores the form; nothing becomes public; a reload shows the saved values', async () => {
  await exec.locator('#description').fill(prepared.description + DRAFT_NOTE);
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Save as Draft').dblclick();
    await exec.getByText('Draft saved').waitFor();
  });
  equal(changes(sent), ['PUT /api/campaign/draft'], 'requests');
  expect((await mainText(exec)).includes('Nothing is public yet'), 'the message does not say that nothing is public');
  const copy = (await read('/api/campaign/draft')).body;
  equal([copy.status, copy.description, copy.positions.map((p) => p.id), copy.positions[4].title, copy.positions[4].quota],
    ['draft', prepared.description + DRAFT_NOTE, ['pos-content', 'pos-comms', 'pos-design', 'pos-events', 'pos-5'], 'Photographer', 2], 'the stored draft');
  await visitor.getByRole('button', { name: 'Check again' }).click();
  await visitor.getByText('No campaign has been published yet').waitFor();
  equal((await read('/api/campaign', null)).status, 404, 'still nothing public');
  await exec.reload();
  await exec.locator('#name').waitFor();
  equal(await formOf(exec), shapeOf(copy), 'the form after a reload');
});
await check('F4-01 before the publication Interview setup says the campaign must be published first, and leads back to Manage campaign', async () => {
  await nav(exec, 'Interview setup').click();
  await exec.getByText('Publish the campaign first').waitFor();
  equal(await exec.locator('main input').count(), 0, 'inputs');
  await exec.getByRole('link', { name: 'Go to Manage campaign' }).click();
  await exec.locator('#name').waitFor();
});
const UNSAVED = ' Bring a portfolio if you have one.';
await check('F3-05 Preview Campaign shows what is in the form, also what is not saved; it sends nothing, saves nothing, publishes nothing; Back to editing keeps the form', async () => {
  await exec.locator('#instructions').fill(prepared.instructions + UNSAVED);
  const before = await formOf(exec);
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Preview Campaign').click();
    await exec.getByText('Preview of unpublished form content').waitFor();
  });
  equal(kinds(sent), [], 'requests of the preview');
  const text = await mainText(exec);
  for (const part of [prepared.name, prepared.club, DRAFT_NOTE.trim(), UNSAVED.trim(), 'Mon, 2 Nov 2026', 'Fri, 20 Nov 2026', 'Tue, 24 Nov 2026',
    'Content & Communications', 'Design & Media', 'Event Operations', 'Photographer', '2 places', ADDED.requirements, '09:00 – 10:00', '15:00 – 16:00'])
    expect(shows(text, part), `the preview does not show "${part}"`);
  equal(await exec.locator('.preview-frame li.position h4').allInnerTexts(), byDepartment(before.positions), 'positions of the preview, by department');
  await exec.getByRole('button', { name: 'Back to editing' }).first().click();
  await exec.locator('#name').waitFor();
  equal(await formOf(exec), before, 'the form after the preview');
  equal([(await read('/api/campaign/draft')).body.instructions, (await read('/api/campaign', null)).status], [prepared.instructions, 404], 'nothing saved, nothing public');
});

// ================================================================ publication
say('');
say('The first publication');
let published = null;
await check('F3-06 Publish Campaign, pressed twice, sends one request; the campaign is published and open, and the server gave the new position its id', async () => {
  const form = await formOf(exec);
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Publish Campaign').dblclick();
    await exec.getByText('Campaign published').waitFor();
  });
  equal(changes(sent), ['POST /api/campaign/publish'], 'requests');
  published = (await read('/api/campaign', null)).body;
  equal(shapeOf(published), form, 'the public campaign against the form that was published');
  equal([published.applicationState, published.closesAt, published.positions.map((p) => p.id), published.closedEarly],
    ['open', '2026-11-21T00:00:00+07:00', ['pos-content', 'pos-comms', 'pos-design', 'pos-events', 'pos-5'], false], 'state');
  const status = await exec.locator('[aria-labelledby="status-title"]').innerText();
  for (const part of ['Published', 'Open', '21 Nov 2026, 00:00']) expect(status.includes(part), `the status lacks "${part}"`);
  equal(addressOf(exec), '/executive/campaign', 'still on Manage campaign');
});
await check('F1-02 the visitor now sees the campaign: description, dates, instructions, departments, positions with quotas and requirements, as the API answers them; 360, 768 and 1280 px', async () => {
  await visitor.getByRole('button', { name: 'Check again' }).click();
  await visitor.locator('li.position').first().waitFor();
  const text = await mainText(visitor);
  for (const part of [published.club, published.description, published.instructions, 'Applications open', '2 Nov 2026, 00:00', '21 Nov 2026, 00:00', 'Tue, 24 Nov 2026'])
    expect(shows(text, part), `the page does not show "${part}"`);
  equal([await visitor.locator('h1').innerText(), await visitor.locator('section.department > h3').allInnerTexts()],
    [published.name, [...new Set(published.positions.map((p) => p.department))]], 'name and departments');
  const cards = await visitor.locator('li.position').allInnerTexts();
  equal(await visitor.locator('li.position h4').allInnerTexts(), byDepartment(published.positions), 'positions, by department');
  for (const p of published.positions) {
    const card = cards.find((c) => c.includes(p.title));
    expect(card && card.includes(`${p.quota} places`) && card.includes(p.description) && card.includes(p.requirements) && card.includes('Apply'), `${p.title}: ${card}`);
  }
  for (const internal of ['Draft', 'int-content@clubflow.test', 'Phạm Quang Huy', 'A101', 'Not saved']) expect(!text.includes(internal), `the public page shows "${internal}"`);
  return atThreeWidths(visitor, 'pa6 public campaign');
});
await check('F1-03 Apply asks the visitor to sign in and comes back to the form of that position; opening the form creates no application', async () => {
  await visitor.locator('li.position', { has: visitor.locator('#position-pos-content') }).getByRole('link', { name: 'Apply' }).click();
  await visitor.waitForURL('**/login?returnTo=%2Fapplicant%2Fapply%2Fpos-content');
  expect((await mainText(visitor)).includes('Sign in to continue to the screen you asked for.'), 'the sign-in screen does not say why');
  await signInHere(visitor, 'studentA');
  await visitor.locator('#motivation').waitFor();
  equal([addressOf(visitor), await visitor.locator('h1').innerText(), (await read('/api/my/applications', 'studentA')).body.items], ['/applicant/apply/pos-content', 'Apply for Content Writer', []], 'the form');
});
await check('F2-02 Apply is for applicants only: an Interviewer sees no Apply link and is turned away from the form address; so is the Executive', async () => {
  await interviewer.goto(`${APP}/`);
  await interviewer.locator('li.position').first().waitFor();
  equal([await interviewer.getByRole('link', { name: 'Apply' }).count(), (await mainText(interviewer)).includes('Applications are sent from an applicant account.')], [0, true], 'the public page for an Interviewer');
  for (const page of [interviewer, exec]) {
    const name = await account(page);
    await page.goto(`${APP}/applicant/apply/pos-content`);
    await page.getByRole('heading', { name: TURNED_AWAY }).waitFor();
    equal(await account(page), name, 'still signed in');
  }
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
});
await check('F1-04 a draft saved after the publication stays the Executive\'s: the public page does not change until it is published; Discard unpublished changes restores the working copy', async () => {
  await exec.locator('#name').fill('Renamed in the working copy only');
  await button(exec, 'Save as Draft').click();
  await exec.getByText('Draft saved').waitFor();
  expect((await mainText(exec)).includes('The public campaign has not changed.'), 'the message does not say that the public campaign has not changed');
  await interviewer.goto(`${APP}/`);
  await interviewer.locator('li.position').first().waitFor();
  equal([await interviewer.locator('h1').innerText(), (await read('/api/campaign', null)).body.name, (await read('/api/campaign/draft')).body.hasUnpublishedChanges], [published.name, published.name, true], 'public name');
  await exec.reload();
  await exec.locator('#name').waitFor();
  equal(await exec.locator('#name').inputValue(), 'Renamed in the working copy only', 'the draft after a reload');
  expect((await exec.locator('[aria-labelledby="status-title"]').innerText()).includes('Yes: the saved working copy differs from the public campaign'), 'the status does not say that the working copy differs');
  await button(exec, 'Discard unpublished changes').click();
  await inDialog(exec, 'Discard unpublished changes').click();
  await exec.getByText('Unpublished changes discarded').waitFor();
  const copy = (await read('/api/campaign/draft')).body;
  equal([await exec.locator('#name').inputValue(), copy.name, copy.hasUnpublishedChanges], [published.name, published.name, false], 'after discarding');
});

// ================================================================ interview setup
say('');
say('Interview setup');
await check('F4-02 Interview setup shows what the API stores: the interview date of the campaign, 20 minutes, rooms A101 and B203, three interviewers with their spans and no position yet', async () => {
  await nav(exec, 'Interview setup').click();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  const stored = (await read('/api/interview-setup')).body;
  equal(await setupOf(exec), setupShapeOf(stored), 'the form against GET /api/interview-setup');
  equal([stored.slotMinutes, stored.rooms.filter((r) => r.selected).map((r) => r.name), stored.interviewers.map((i) => i.positionIds.length), stored.rooms.length],
    [20, ['A101', 'B203'], [0, 0, 0], 4], 'the prepared setup');
  expect((await mainText(exec)).includes('Tue, 24 Nov 2026'), 'the interview date of the campaign is not shown');
  equal(await exec.locator('#interviewers-0-positionIds-pos-content').locator('xpath=ancestor::fieldset[1]').locator('label').allInnerTexts(),
    published.positions.map((p) => `${p.title} (${p.department})`), 'the positions offered are the published ones');
  equal([await exec.locator('#slotMinutes-15').count(), await exec.locator('#slotMinutes-20').count(), await exec.locator('#slotMinutes-30').count(), await exec.locator('input[name="slotMinutes"]').count()], [1, 1, 1, 3], 'the three durations');
});
await check('F4-03 a setup without a room, or with a span that ends before it starts, is refused before anything is sent, with a message on each', async () => {
  await exec.locator('#roomIds-room-a101').uncheck();
  await exec.locator('#roomIds-room-b203').uncheck();
  await exec.locator('#interviewers-1-availability-0-endTime').fill('08:00');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Save Changes').click();
    await exec.getByText('The interview setup was not saved').waitFor();
  });
  equal([kinds(sent), await exec.locator('#roomIds-error').innerText(), await errorOf(exec, 'interviewers-1-availability-0-endTime')],
    [[], 'Select at least one room.', 'The end time must be later than the start time (09:00).'], 'refused locally');
  await exec.locator('#roomIds-room-a101').check();
  await exec.locator('#roomIds-room-b203').check();
  await exec.locator('#interviewers-1-availability-0-endTime').fill('11:00');
});
const WANTED = {
  slotMinutes: 30,
  roomIds: ['room-a101', 'room-a103'],
  interviewers: [
    { name: 'Trương Mỹ Duyên', positionIds: ['pos-comms', 'pos-events'], availability: ['09:00-11:00', '15:00-16:00'] },
    { name: 'Phạm Quang Huy', positionIds: ['pos-content'], availability: ['09:00-12:00'] },
    { name: 'Vũ Thanh Trúc', positionIds: ['pos-design', 'pos-5'], availability: ['09:00-10:00', '15:00-16:00'] },
  ],
};
await check('F4-04 positions (one interviewer with two), spans changed, added and removed, a room swapped and 30 minutes: Save Changes asks first, sends one request, and the API stores exactly the form', async () => {
  for (const [i, ids] of [[0, ['pos-comms', 'pos-events']], [1, ['pos-content']], [2, ['pos-design', 'pos-5']]])
    for (const id of ids) await exec.locator(`#interviewers-${i}-positionIds-${id}`).check();
  await exec.locator('#interviewers-1-availability-0-endTime').fill('12:00'); // a span extended
  await exec.locator('#interviewers-2-availability-add').click(); // a span added
  await exec.locator('#interviewers-2-availability-2-startTime').fill('15:00');
  await exec.locator('#interviewers-2-availability-2-endTime').fill('16:00');
  await exec.locator('#interviewers-2-availability-1-remove').click(); // 14:00–15:00 taken away
  await exec.locator('#roomIds-room-a103').check();
  await exec.locator('#roomIds-room-b203').uncheck();
  await exec.locator('#slotMinutes-30').check();
  equal(await setupOf(exec), WANTED, 'the form before saving');
  await saveSetup(exec, { asks: true }); // a room, a span and the duration change what a draft schedule could hold
  const stored = (await read('/api/interview-setup')).body;
  equal([setupShapeOf(stored), (await read('/api/schedule')).body.parameters.slotMinutes], [WANTED, 30], 'stored, and the same duration in the schedule');
});
await check('F4-05 the saved setup is still there after a reload and after leaving the screen and coming back', async () => {
  await exec.reload();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal(await setupOf(exec), WANTED, 'after a reload');
  await nav(exec, 'Home').click();
  await exec.waitForURL(`${APP}/executive`);
  await nav(exec, 'Interview setup').click();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal(await setupOf(exec), WANTED, 'after another screen');
});
await check('F4-06 one slot duration at a time: 15 minutes, then 20 minutes, each stored for the campaign and read back by the schedule', async () => {
  for (const minutes of [15, 20]) {
    await exec.locator(`#slotMinutes-${minutes}`).check();
    await saveSetup(exec, { asks: true });
    await exec.reload();
    await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
    equal([(await setupOf(exec)).slotMinutes, (await read('/api/interview-setup')).body.slotMinutes, (await read('/api/schedule')).body.parameters.slotMinutes],
      [minutes, minutes, minutes], `${minutes} minutes`);
  }
  WANTED.slotMinutes = 20;
});
await check('F4-07 the server is stopped and started again on the same database: the campaign and the setup are read back from PostgreSQL, and the Executive is still signed in', async () => {
  const before = { campaign: (await read('/api/campaign', null)).body, setup: (await read('/api/interview-setup')).body };
  await pa6.restart();
  equal({ campaign: (await read('/api/campaign', null)).body, setup: (await read('/api/interview-setup')).body }, before, 'the API after the restart');
  await exec.reload();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal([await setupOf(exec), await account(exec)], [WANTED, 'Đỗ Ngọc Minh Thư'], 'the screen after the restart');
  await interviewer.goto(`${APP}/`);
  await interviewer.locator('li.position').first().waitFor();
  equal(await interviewer.locator('h1').innerText(), published.name, 'the public page after the restart');
});

// ================================================================ the first application and the closing
say('');
say('The first application, a refusal by the server, and Close Applications');
await check('F3-07 a form opened before the first application sends a locked field: the server answers 409, its message is shown on that field, the values stay and the screen does not move', async () => {
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
  equal(await exec.locator('#interviewDate').isDisabled(), false, 'the interview date before the first application');
  // meanwhile Student A sends the first application from the form opened in F1-03
  await visitor.locator('#motivation').fill('I write for my faculty newsletter and would like to tell member stories for the club.');
  for (const id of ['win-1', 'win-2', 'win-3']) await visitor.locator(`#window-${id}`).check();
  await visitor.locator('#cv').setInputFiles(fileOf('sample-cv.pdf', makePdf(40 * 1024, 'Sample CV for the PA6 checks')));
  await visitor.getByText('It is a PDF within the limit').waitFor();
  await button(visitor, 'Submit application').click();
  await visitor.getByText('Application submitted').waitFor();
  equal((await read('/api/my/applications', 'studentA')).body.items.map((a) => [a.id, a.positionId]), [['A01', 'pos-content']], 'the first application');
  // the Executive's form does not know yet
  await exec.locator('#interviewDate').fill('2026-11-25');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Publish Campaign').click();
    await exec.getByText('The campaign was not published').waitFor();
  });
  equal(changes(sent), ['POST /api/campaign/publish'], 'the request was sent');
  equal(answers.filter((a) => a.who === 'exec' && a.path === '/api/campaign/publish').map((a) => a.status), [200, 409], 'the answers to the two publications');
  equal([await errorOf(exec, 'interviewDate'), await exec.locator('#interviewDate').inputValue(), addressOf(exec), (await read('/api/campaign', null)).body.interviewDate],
    ['The interview date is locked because the campaign has received applications.', '2026-11-25', '/executive/campaign', '2026-11-24'], 'the refusal on the field');
  expect((await mainText(exec)).includes('Your values are still in the form.'), 'the message does not say that the values are kept');
  // loaded again, the form shows the locks of the API
  await exec.reload();
  await exec.locator('#name').waitFor();
  const locks = (await read('/api/campaign/draft')).body.locks;
  equal([locks, await exec.locator('#opensOn').isDisabled(), await exec.locator('#closesOn').isDisabled(), await exec.locator('#interviewDate').isDisabled(),
    await exec.locator('#availabilityWindows-add').count(), await exec.locator('#positions-0-remove').count(), await exec.locator('#positions-1-remove').count()],
  [{ opensOn: true, closesOn: false, interviewDate: true, availabilityWindows: true, all: false }, true, false, true, 0, 0, 1], 'the locks');
});
await check('F3-08 Close Applications asks first and sends one request; the public page says closed, no Apply is offered, and a publication afterwards does not reopen', async () => {
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Close Applications').click();
    await exec.locator('dialog[open]').getByText('This cannot be undone').waitFor();
    await inDialog(exec, 'Close Applications').click();
    await exec.getByText('Applications closed', { exact: true }).waitFor();
  });
  equal(changes(sent), ['POST /api/campaign/close-applications'], 'requests');
  const closed = (await read('/api/campaign', null)).body;
  equal([closed.applicationState, closed.closedEarly, closed.closesOn], ['closed', true, '2026-11-12'], 'the public campaign');
  await interviewer.goto(`${APP}/`);
  await interviewer.locator('li.position').first().waitFor();
  const text = await mainText(interviewer);
  for (const part of ['Applications closed', 'Closed before the planned date', 'Applications are closed.']) expect(text.includes(part), `the public page lacks "${part}"`);
  await visitor.goto(`${APP}/applicant/apply/pos-comms`);
  await visitor.getByText('Applications are closed', { exact: true }).waitFor();
  equal([await visitor.locator('#motivation').count(), await exec.getByRole('button', { name: 'Close Applications' }).count(), await exec.locator('#closesOn').isDisabled()], [0, 0, true], 'no form, no second closing, the closing date locked');
  // publishing another change keeps the closing as it is
  await exec.locator('#description').fill(`${closed.description} Edited after the closing.`);
  await button(exec, 'Publish Campaign').click();
  await exec.getByText('Campaign published').waitFor();
  const after = (await read('/api/campaign', null)).body;
  equal([after.applicationState, after.closesAt, after.description.endsWith('Edited after the closing.')], ['closed', closed.closesAt, true], 'still closed after a publication');
  await pa6.restart();
  equal((await read('/api/campaign', null)).body.applicationState, 'closed', 'still closed after a restart of the server');
});

say('');
await check('the answers that were not 2xx are the refusals this run asked for: 404 while nothing was published, and the one 409 of F3-07', async () => {
  const refused = [...new Set(answers.filter((a) => a.status >= 400).map((a) => `${a.method} ${a.path} ${a.status}`))].sort();
  equal(refused, ['GET /api/campaign 404', 'POST /api/campaign/publish 409'], 'refusals');
  const sentChanges = answers.filter((a) => a.method !== 'GET' && a.path !== '/api/auth/login');
  return `${answers.length} answers to the pages; ${sentChanges.length} changes, all sent by a page: ${[...new Set(sentChanges.map((a) => `${a.method} ${a.path}`))].join(', ')}`;
});

await pa6.stop();
await finish('campaign-setup.txt');
