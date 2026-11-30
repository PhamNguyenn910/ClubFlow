// Phase 08: the whole main flow, C1 to C11, walked once through the application's own screens.
// Default fixture, one run of the real mock in normal mode (never restarted), the six demo
// accounts, the built client behind vite preview. Every business change is made by pressing the
// app's links, buttons and forms; the script itself only reads the API (GET) to compare what the
// screens show, and checks at the end that every change the mock received came from a page.
// Direct addresses are used only to open the app at "/" for each person and, where marked
// "direct address", for a privacy check. See README.md beside this file.
import fs from 'node:fs';
import path from 'node:path';
import {
  API, APP, OUT, REPO, TOKENS, ACCOUNTS, check, equal, errorOf, expect, fileOf, finish, makePdf, newContext, requestLines,
  save, say, sentDuring, startApp, startMock,
} from './lib.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const mainText = (page) => page.locator('main').innerText();

// ---- what the script itself reads: GET only, so it cannot change anything
const reads = [];
async function read(url, who = 'exec') {
  const token = who ? TOKENS[who] : null;
  const response = await fetch(API + url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  reads.push(`GET ${url} ${response.status}`);
  return response.json();
}

// ---- the record of the run: every UI interaction, and every /api answer each page received
const actions = [];
let step = '';
function act(who, text) {
  actions.push(`${step.padEnd(4)} ${who.padEnd(12)} ${text}`);
}
const answers = []; // { step, who, method, path, search, status }
function track(context, label) {
  context.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/api/')) answers.push({ step, who: label.who, method: response.request().method(), path: url.pathname, search: url.search, status: response.status(), authorization: response.request().headers().authorization || null });
  });
}
async function shot(page, name) {
  if (OUT) await page.screenshot({ path: path.join(OUT, 'shots', `walkthrough-${name}.png`), fullPage: true });
}

/** Opens the app at "/" and signs in through the navigation's Sign in link and the form. */
async function signInFromStart(page, who, { open = true } = {}) {
  const [email, password] = ACCOUNTS[who];
  if (open) {
    act(who, 'opens the app at /');
    await page.goto(`${APP}/`);
  }
  act(who, 'clicks "Sign in" in the navigation, fills E-mail and Password, presses Sign in');
  await nav(page, 'Sign in').click();
  await page.getByLabel('E-mail').waitFor();
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
  await page.locator('h1').waitFor();
}
const navLinks = (page) => page.getByRole('navigation', { name: 'Main' }).getByRole('link').allInnerTexts();

// ---- screen readers taken from the focused checks of each step
const reviewIds = (page) => page.locator('.review-row-id').allInnerTexts();
const reviewStats = (page) => page.locator('[data-stat]').evaluateAll((list) => Object.fromEntries(list.map((dd) => [dd.dataset.stat, Number(dd.textContent)])));
const settled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy');
});
async function listAfter(page, action) {
  const answered = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/applications' && r.request().method() === 'GET');
  await action();
  await answered;
  await settled(page);
}
const apiIds = async (params) => (await read(`/api/applications?${new URLSearchParams(params)}`)).items.map((i) => i.id);
const rowsOnScreen = (page) => page.locator('.schedule-row').evaluateAll((list) => list.map((li) => {
  const dd = [...li.querySelectorAll('.schedule-row-facts dd')].map((d) => d.textContent);
  return {
    id: li.querySelector('.review-row-id').textContent,
    status: li.dataset.status,
    changed: li.textContent.includes('Changed, not saved'),
    interview: dd[3],
    reason: li.querySelector('[data-reason]') ? li.querySelector('[data-reason]').textContent.replace('Why it has no interview: ', '') : null,
    conflicts: [...li.querySelectorAll('[data-conflict]')].map((c) => `${c.dataset.conflict}:${c.dataset.with}`),
  };
}));
const scheduleStats = (page) => page.locator('.schedule-stats [data-stat]').evaluateAll((list) => Object.fromEntries(list.map((dd) => [dd.dataset.stat, Number(dd.textContent)])));
const scheduleBlockers = (page) => page.locator('#blockers-title ~ .blocker-list .blocker').evaluateAll((list) => list.map((li) => li.dataset.blocker));
const assignments = (s) => Object.fromEntries(s.rows.map((r) => [r.applicationId, r.startTime ? `${r.startTime} ${r.interviewerId} ${r.roomId}` : null]));
function countsOf(s) {
  const c = { total: s.rows.length, proposed: 0, unassigned: 0, conflict: 0, confirmed: 0 };
  for (const r of s.rows) c[r.status] += 1;
  return c;
}
function noOverlap(s, minutes, studentOf) {
  const min = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const placed = s.rows.filter((r) => r.startTime);
  return placed.every((a) => placed.every((b) => a === b
    || !(min(a.startTime) < min(b.startTime) + minutes && min(b.startTime) < min(a.startTime) + minutes)
    || (a.interviewerId !== b.interviewerId && a.roomId !== b.roomId && studentOf[a.applicationId] !== studentOf[b.applicationId])));
}
async function openEditor(page, id) {
  await page.locator(`#row-action-${id}`).click();
  await page.locator('#editor-title').waitFor();
}
async function applyAndCheck(page) {
  const answered = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/schedule/draft/check');
  await button(page, 'Apply and check').click();
  const response = await answered;
  await page.locator('#changes-message .alert').waitFor();
  await page.waitForTimeout(150);
  return response.json();
}
async function csvLines(download) {
  const stream = await download.createReadStream();
  const parts = [];
  for await (const part of stream) parts.push(part);
  return Buffer.concat(parts).toString('utf8').replace(/^﻿/, '').split('\r\n').filter(Boolean);
}
const interviewCards = (page) => page.locator('.my-application').evaluateAll((list) => list.map((li) => li.querySelector('h2 a').textContent.split(' · ')[0]));
async function openInterview(page, id) {
  await page.locator('.my-application h2 a', { hasText: `${id} · ` }).click();
  await page.locator('#outcome-title').waitFor();
}
async function submitAssessment(page, id) {
  await button(page, 'Submit Assessment').click();
  await page.locator('dialog[open]').waitFor();
  const dialog = await page.locator('dialog[open]').innerText();
  const answered = page.waitForResponse((r) => new URL(r.url()).pathname === `/api/interviews/${id}/assessment`);
  await inDialog(page, 'Submit Assessment').click();
  const status = (await answered).status();
  await page.getByText('Assessment submitted', { exact: true }).first().waitFor();
  return { dialog, status };
}
const resultCards = (page) => page.locator('.result-row').evaluateAll((list) => list.map((li) => ({ id: li.id.replace('result-', ''), decision: li.dataset.decision, outcome: li.dataset.outcome, case: li.dataset.case })));
const codes = (page, attribute) => page.locator(`[data-${attribute}]`).evaluateAll((list, a) => list.map((li) => li.dataset[a]), attribute);
async function decide(page, id, decision) {
  const label = decision === 'pass' ? 'Pass' : 'Fail';
  const reread = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET');
  await page.getByRole('button', { name: `Record ${label} for ${id}` }).click();
  await reread;
  await page.waitForFunction(() => !document.querySelector('#counts-title').textContent.includes('updating'));
  await page.getByText(`Decision recorded for ${id}: ${label}`).waitFor();
}

// ---- the run
say('Phase 08 walkthrough of C1–C11 through the UI only. Default fixture, mock in normal mode, started once and never restarted.');
say(`App: ${APP} (the built client behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();

const people = {};
async function person(who) {
  const label = { who };
  const context = await newContext();
  track(context, label);
  const page = await context.newPage();
  people[who] = { context, page, label };
  return people[who];
}

// C1 ------------------------------------------------------------------------------------------
step = 'C1';
say('');
say('C1 Visitor: the published campaign, and Apply asks the visitor to sign in');
const visitorLabel = { who: 'visitor' };
const visitorContext = await newContext();
track(visitorContext, visitorLabel);
const vp = await visitorContext.newPage();
const published = await read('/api/campaign', null);
await check('C1 the public campaign shows the API\'s description, dates, instructions, departments and positions with quotas and requirements', async () => {
  act('visitor', 'opens the app at /');
  await vp.goto(`${APP}/`);
  await vp.locator('li.position').first().waitFor();
  const text = await mainText(vp);
  equal(await vp.locator('h1').innerText(), published.name, 'h1');
  for (const part of [published.description, published.instructions, '21 Nov 2026, 00:00', 'Tue, 24 Nov 2026']) expect(text.includes(part), `"${part}" is not shown`);
  const departments = [...new Set(published.positions.map((p) => p.department))];
  equal(await vp.locator('[aria-labelledby="positions-title"] h3').allInnerTexts(), departments, 'departments');
  equal(await vp.locator('li.position h4').allInnerTexts(), published.positions.map((p) => p.title), 'positions');
  for (const p of published.positions) {
    const card = await vp.locator('li.position', { has: vp.locator(`#position-${p.id}`) }).innerText();
    expect(card.includes(`${p.quota} ${p.quota === 1 ? 'place' : 'places'}`) && card.includes(p.requirements) && card.includes(p.description), `${p.id}: quota, description or requirements`);
  }
  expect(text.includes('You will be asked to sign in first.'), 'the visitor is not told that Apply asks for sign-in');
  const visitorRequests = answers.filter((a) => a.who === 'visitor');
  equal(visitorRequests.map((a) => `${a.method} ${a.path} ${a.status} ${a.authorization ? 'with' : 'without'} Authorization`), ['GET /api/campaign 200 without Authorization'], 'what the visitor\'s page asked');
  await shot(vp, 'c1-public-campaign');
  return `${published.positions.length} positions in ${departments.length} departments`;
});
await check('C1 Apply on Content Writer leads to sign-in and back: Student A, who applied already (A01), is shown that application', async () => {
  act('visitor', 'clicks Apply on Content Writer');
  await vp.locator('li.position', { has: vp.locator('#position-pos-content') }).getByRole('link', { name: 'Apply' }).click();
  await vp.waitForURL('**/login?returnTo=%2Fapplicant%2Fapply%2Fpos-content');
  act('visitor', 'fills E-mail and Password of Student A, presses Sign in');
  const [email, password] = ACCOUNTS.studentA;
  await vp.getByLabel('E-mail').fill(email);
  await vp.getByLabel('Password').fill(password);
  await vp.locator('button[type="submit"]').click();
  visitorLabel.who = 'studentA';
  await vp.waitForURL('**/applicant/applications/A01');
  await vp.getByText('You have already applied for this position').waitFor();
  equal(await vp.locator('h1').innerText(), 'Content Writer', 'the existing application');
});
people.studentA = { context: visitorContext, page: vp, label: visitorLabel };

// C2 ------------------------------------------------------------------------------------------
step = 'C2';
say('');
say('C2 Everyone: sign in with each demo account, land on the home of that role, sign out');
const HOMES = {
  exec: ['/executive', ['Campaign', 'Home', 'Manage campaign', 'Interview setup', 'Applications', 'Schedule', 'Results']],
  studentA: ['/applicant', ['Campaign', 'Home', 'My applications', 'Notifications']],
  studentB: ['/applicant', ['Campaign', 'Home', 'My applications', 'Notifications']],
  'int-content': ['/interviewer', ['Campaign', 'Home', 'My interviews']],
  'int-comms': ['/interviewer', ['Campaign', 'Home', 'My interviews']],
  'int-design': ['/interviewer', ['Campaign', 'Home', 'My interviews']],
};
for (const who of Object.keys(HOMES)) {
  await check(`C2 ${who}: signs in, lands on the home of the role with only its own screens, signs out, signs in again`, async () => {
    const p = who === 'studentA' ? people.studentA.page : (await person(who)).page;
    const me = await read('/api/auth/me', who);
    if (who === 'studentA') {
      act(who, 'clicks Home in the navigation');
      await nav(p, 'Home').click();
    } else {
      await signInFromStart(p, who);
    }
    const [home, links] = HOMES[who];
    await p.waitForURL(`**${home}`);
    equal([new URL(p.url()).pathname, await p.locator('h1').innerText(), await navLinks(p)], [home, `Welcome, ${me.fullName}`, links], 'home');
    act(who, 'presses Sign out');
    await button(p, 'Sign out').click();
    await p.waitForURL(`${APP}/`);
    await nav(p, 'Sign in').waitFor();
    equal([await button(p, 'Sign out').count(), await p.evaluate(() => sessionStorage.length + localStorage.length)], [0, 0], 'signed out: no account, nothing kept in the browser');
    await signInFromStart(p, who, { open: false });
    equal(new URL(p.url()).pathname, home, 'signed in again');
    return `${me.fullName} → ${home}`;
  });
}

// C3 ------------------------------------------------------------------------------------------
step = 'C3';
say('');
say('C3 Executive: edit the campaign, rows added and removed, Save as Draft, Preview, refused publications, Publish Campaign');
const exec = people.exec.page;
const ADDED = 'Interview times are announced in ClubFlow after the schedule is confirmed.';
const copy = await read('/api/campaign/draft');
await check('C3 Manage campaign from the navigation shows the working copy of the API', async () => {
  act('exec', 'clicks Manage campaign in the navigation');
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
  equal([await exec.locator('#name').inputValue(), await exec.locator('#description').inputValue(), await exec.locator('#closesOn').inputValue()], [copy.name, copy.description, copy.closesOn], 'form');
});
await check('C3 a position row added and removed again; the other rows keep their values', async () => {
  act('exec', 'clicks Add position, types a title in the new row, clicks its Remove');
  await exec.locator('#positions-add').click();
  await exec.locator('#positions-4-title').fill('Temporary row');
  equal(await exec.locator('input[id^="positions-"][id$="-title"]').count(), 5, 'rows after Add');
  await exec.locator('#positions-4-remove').click();
  equal([await exec.locator('input[id^="positions-"][id$="-title"]').count(), await exec.locator('#positions-3-title').inputValue()], [4, copy.positions[3].title], 'rows after Remove');
});
await check('C3 Save as Draft keeps the edited description in the working copy only; the public campaign does not change', async () => {
  act('exec', 'adds a sentence to Description, presses Save as Draft');
  await exec.locator('#description').fill(`${copy.description} ${ADDED}`);
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Save as Draft').click();
    await exec.getByText('Draft saved').waitFor();
  });
  equal(kinds(sent), ['PUT /api/campaign/draft'], 'requests');
  const [draft, pub] = [await read('/api/campaign/draft'), await read('/api/campaign', null)];
  equal([draft.description.endsWith(ADDED), draft.hasUnpublishedChanges, pub.description], [true, true, published.description], 'draft and public campaign');
});
await check('C3 Preview Campaign shows the unpublished text without a request; Back to editing keeps the form', async () => {
  act('exec', 'presses Preview Campaign, then Back to editing');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Preview Campaign').click();
    await exec.getByText('Preview of unpublished form content').waitFor();
  });
  equal([sent.length, (await mainText(exec)).includes(ADDED), await exec.locator('h1').innerText()], [0, true, copy.name], 'preview');
  await shot(exec, 'c3-preview');
  await exec.getByRole('button', { name: 'Back to editing' }).first().click();
  equal((await exec.locator('#description').inputValue()).endsWith(ADDED), true, 'description kept');
});
await check('C3 Publish Campaign without a name: refused before sending, the message at the field, the other values kept', async () => {
  act('exec', 'empties Campaign name, presses Publish Campaign');
  await exec.locator('#name').fill('');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Publish Campaign').click();
    await exec.getByText('The campaign was not published').waitFor();
  });
  equal([sent.length, await errorOf(exec, 'name'), (await exec.locator('#description').inputValue()).endsWith(ADDED)], [0, 'Enter the campaign name.', true], 'refused locally');
});
await check('C3 Publish Campaign with a closing date before the server\'s date: refused before sending (the date of serverTime), the API\'s words at the field, values kept', async () => {
  act('exec', 'types the name back, sets Closing date to 2026-11-10, presses Publish Campaign');
  await exec.locator('#name').fill(copy.name);
  await exec.locator('#closesOn').fill('2026-11-10');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Publish Campaign').click();
    await exec.locator('#closesOn-error').waitFor();
  });
  equal([kinds(sent), await errorOf(exec, 'closesOn'), await exec.locator('#name').inputValue(), (await exec.locator('#description').inputValue()).endsWith(ADDED)],
    [[], 'The closing date cannot be before today (2026-11-12).', copy.name, true], 'refused before sending');
  equal(answers.filter((a) => a.method === 'POST' && a.path === '/api/campaign/publish').map((a) => a.status), [], 'no publication sent yet');
});
await check('C3 Publish Campaign with valid values: published; the public page shows the new description', async () => {
  act('exec', `sets Closing date back to ${copy.closesOn}, presses Publish Campaign`);
  await exec.locator('#closesOn').fill(copy.closesOn);
  await button(exec, 'Publish Campaign').click();
  await exec.getByText('Campaign published').waitFor();
  const pub = await read('/api/campaign', null);
  equal([pub.description.endsWith(ADDED), pub.closesOn, pub.applicationState], [true, copy.closesOn, 'open'], 'public campaign');
  act('studentA', 'clicks Campaign in the navigation');
  await nav(vp, 'Campaign').click();
  await vp.locator('li.position').first().waitFor();
  expect((await mainText(vp)).includes(ADDED), 'the public page does not show the published description');
});

// C4 ------------------------------------------------------------------------------------------
step = 'C4';
say('');
say('C4 Executive: interview setup');
await check('C4 Continue to Interview setup: the API\'s interviewers (one with two positions), rooms and slot duration', async () => {
  act('exec', 'clicks Continue to Interview setup in the publication message');
  await exec.getByRole('link', { name: 'Continue to Interview setup' }).click();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  const setup = await read('/api/interview-setup');
  equal(await exec.locator('[aria-labelledby="interviewers-title"] h3').allInnerTexts(), setup.interviewers.map((i) => i.fullName), 'interviewers');
  equal(await exec.locator('[id^="interviewers-0-positionIds-"]:checked').evaluateAll((l) => l.map((e) => e.id.replace('interviewers-0-positionIds-', ''))), setup.interviewers[0].positionIds, 'positions of the first interviewer');
  expect(setup.interviewers[0].positionIds.length >= 2, 'no interviewer with two positions');
  equal(await exec.locator('[aria-labelledby="rooms-title"] label').allInnerTexts(), setup.rooms.map((r) => r.name), 'rooms');
  equal([await exec.locator('#slotMinutes-15').count(), await exec.locator('#slotMinutes-20').isChecked(), await exec.locator('#slotMinutes-30').count()], [1, setup.slotMinutes === 20, 1], 'slot durations');
});
await check('C4 a span added for Phạm Quang Huy and room A103 chosen; Save Changes stores them; a reload shows them', async () => {
  act('exec', 'clicks Add span for the second interviewer, types 14:00–15:00, ticks room A103, presses Save Changes');
  await exec.locator('#interviewers-1-availability-add').click();
  await exec.locator('#interviewers-1-availability-1-startTime').fill('14:00');
  await exec.locator('#interviewers-1-availability-1-endTime').fill('15:00');
  await exec.locator('#roomIds-room-a103').check();
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Save Changes').click();
    await exec.getByText('Interview setup saved').waitFor();
  });
  equal(kinds(sent), ['PUT /api/interview-setup'], 'requests');
  const setup = await read('/api/interview-setup');
  equal([setup.interviewers[1].availability, setup.rooms.filter((r) => r.selected).map((r) => r.id)], [[{ startTime: '09:00', endTime: '11:00' }, { startTime: '14:00', endTime: '15:00' }], ['room-a101', 'room-a103', 'room-b203']], 'stored');
  act('exec', 'reloads the page');
  await exec.reload();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal([await exec.locator('#interviewers-1-availability-1-startTime').inputValue(), await exec.locator('#roomIds-room-a103').isChecked()], ['14:00', true], 'after a reload');
});

// C5 ------------------------------------------------------------------------------------------
step = 'C5';
say('');
say('C5 Applicant (Student B): two applications, then the same position again');
const sb = people.studentB.page;
const MOTIVATION_DESIGN = 'I design posters and social posts for my faculty union and would like to make clear, accessible visuals for HCS events.';
const MOTIVATION_EVENTS = 'I helped run two orientation days and enjoy planning rooms, schedules and volunteers so that events start on time.';
async function applyFor(positionId) {
  act('studentB', `clicks Campaign, then Apply on ${positionId}`);
  await nav(sb, 'Campaign').click();
  await sb.locator('li.position').first().waitFor();
  await sb.locator('li.position', { has: sb.locator(`#position-${positionId}`) }).getByRole('link', { name: 'Apply' }).click();
}
let first = null;
let second = null;
await check('C5 Apply for Visual Designer: the student fields come from the account; a valid form creates A09', async () => {
  await applyFor('pos-design');
  await sb.locator('#motivation').waitFor();
  const me = await read('/api/auth/me', 'studentB');
  equal([await sb.locator('#fullName').inputValue(), await sb.locator('#studentId').inputValue(), await sb.locator('#faculty').inputValue(), await sb.locator('#email').inputValue(), await sb.locator('#fullName').getAttribute('readonly')],
    [me.fullName, me.studentId, me.faculty, me.email, ''], 'student information');
  act('studentB', 'writes the statement, ticks windows 09:00–10:00, 10:00–11:00, 14:00–15:00, chooses a 60 KB PDF, presses Submit application');
  await sb.locator('#motivation').fill(MOTIVATION_DESIGN);
  for (const id of ['win-1', 'win-2', 'win-4']) await sb.locator(`#window-${id}`).check();
  await sb.locator('#cv').setInputFiles(fileOf('huynh-le-minh-quan-design.pdf', makePdf(60 * 1024, 'CV of Huynh Le Minh Quan')));
  await sb.getByText('It is a PDF within the limit').waitFor();
  const sent = await sentDuring(sb, async () => {
    await button(sb, 'Submit application').click();
    await sb.getByText('Application submitted').waitFor();
  });
  equal(kinds(sent).filter((k) => !k.startsWith('GET')), ['POST /api/my/applications'], 'requests');
  first = (await read('/api/my/applications', 'studentB')).items[0];
  equal([first.id, first.positionId, first.availabilityWindowIds, new URL(sb.url()).pathname], ['A09', 'pos-design', ['win-1', 'win-2', 'win-4'], '/applicant/applications/A09'], 'created');
});
await check('C5 a second position (Event Coordinator) is a separate application, A10', async () => {
  await applyFor('pos-events');
  await sb.locator('#motivation').waitFor();
  act('studentB', 'writes the statement, ticks windows 11:00–12:00, 14:00–15:00, 15:00–16:00, chooses an 80 KB PDF, presses Submit application');
  await sb.locator('#motivation').fill(MOTIVATION_EVENTS);
  for (const id of ['win-3', 'win-4', 'win-5']) await sb.locator(`#window-${id}`).check();
  await sb.locator('#cv').setInputFiles(fileOf('huynh-le-minh-quan-events.pdf', makePdf(80 * 1024, 'CV of Huynh Le Minh Quan, events')));
  await sb.getByText('It is a PDF within the limit').waitFor();
  await button(sb, 'Submit application').click();
  await sb.getByText('Application submitted').waitFor();
  const items = (await read('/api/my/applications', 'studentB')).items;
  second = items[1];
  equal([items.length, second.id, second.positionId, new URL(sb.url()).pathname], [2, 'A10', 'pos-events', '/applicant/applications/A10'], 'created');
});
await check('C5 Apply for Visual Designer again opens A09; nothing is sent', async () => {
  const sent = await sentDuring(sb, async () => {
    await applyFor('pos-design');
    await sb.waitForURL('**/applicant/applications/A09');
    await sb.getByText('You have already applied for this position').waitFor();
  });
  equal([sent.filter((r) => r.method !== 'GET').length, await sb.locator('h1').innerText()], [0, 'Visual Designer'], 'existing application');
});

// C6 ------------------------------------------------------------------------------------------
step = 'C6';
say('');
say('C6 Applicant: My applications, one row per application, only their own');
await check('C6 Student B: A09 and A10 as two rows, submitted; A09 opens with its statement and CV', async () => {
  act('studentB', 'clicks My applications in the navigation');
  await nav(sb, 'My applications').click();
  await sb.locator('.my-application').nth(1).waitFor();
  const cards = await sb.locator('.my-application').allInnerTexts();
  equal(await sb.locator('.my-application-title').allInnerTexts(), ['Visual Designer', 'Event Coordinator'], 'rows');
  expect(cards[0].includes('A09') && cards[1].includes('A10') && cards.every((c) => c.includes('Submitted')), `rows: ${cards.join(' | ')}`);
  act('studentB', 'clicks Visual Designer');
  await sb.getByRole('link', { name: 'Visual Designer' }).click();
  await sb.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
  equal([(await mainText(sb)).includes(MOTIVATION_DESIGN), await sb.locator('h1').innerText()], [true, 'Visual Designer'], 'A09');
});
await check('C6 Student A: A01 and A02 as two rows of their own; nothing of Student B', async () => {
  act('studentA', 'clicks My applications in the navigation');
  await nav(vp, 'My applications').click();
  await vp.locator('.my-application').nth(1).waitFor();
  const cards = await vp.locator('.my-application').allInnerTexts();
  equal(await vp.locator('.my-application-title').allInnerTexts(), ['Content Writer', 'Communications Officer'], 'rows');
  expect(cards[0].includes('A01') && cards[1].includes('A02') && !cards.join(' ').includes('A09'), `rows: ${cards.join(' | ')}`);
});
await check('C6 direct address (privacy check): Student B opening A01 is told it is not theirs; no CV is asked for', async () => {
  act('studentB', 'direct address /applicant/applications/A01 (privacy check)');
  const sent = await sentDuring(sb, async () => {
    await sb.goto(`${APP}/applicant/applications/A01`);
    await sb.locator('.state-empty, .state-error').first().waitFor();
  });
  equal([await sb.locator('h1').innerText(), sent.some((r) => r.path.endsWith('/cv'))], ['This application is not available to you', false], 'refused');
  act('studentB', 'clicks My applications in the navigation');
  await nav(sb, 'My applications').click();
  await sb.locator('.my-application').first().waitFor();
});

// C7 ------------------------------------------------------------------------------------------
step = 'C7';
say('');
say('C7 Executive: Application Review');
await check('C7 statistics, search, status filter and order follow the API', async () => {
  act('exec', 'clicks Applications in the navigation');
  await nav(exec, 'Applications').click();
  await exec.locator('.review-row').first().waitFor();
  await settled(exec);
  const stats = Object.fromEntries((await read('/api/applications')).stats.map((s) => [s.key, s.count]));
  equal([await reviewStats(exec), stats], [stats, { applications: 10, applicants: 8, submitted: 4, shortlisted: 4, rejected: 2 }], 'statistics');
  act('exec', 'types "bao anh" in Search');
  await listAfter(exec, () => exec.locator('#q').pressSequentially('bao anh', { delay: 30 }));
  equal([await reviewIds(exec), await apiIds({ q: 'bao anh' })], [['A01', 'A02'], ['A01', 'A02']], 'search');
  act('exec', 'empties Search, chooses Status: Submitted, then Order: applicant name');
  await listAfter(exec, () => exec.locator('#q').fill(''));
  await listAfter(exec, () => exec.locator('#status').selectOption('submitted'));
  equal(await reviewIds(exec), await apiIds({ status: 'submitted' }), 'status filter');
  await listAfter(exec, () => exec.locator('#sort').selectOption('applicantName'));
  const ordered = await apiIds({ status: 'submitted', sort: 'applicantName' });
  equal([await reviewIds(exec), [...ordered].sort()], [ordered, ['A01', 'A02', 'A09', 'A10']], 'order');
});
await check('C7 the drawer beside the list: A01 with its CV and statement; Save note; Shortlist Candidate changes A01 only', async () => {
  act('exec', 'clicks row A01');
  await exec.locator('#row-A01').click();
  await exec.locator('#internalNote').waitFor();
  await exec.locator('.cv-viewer object').waitFor();
  const detail = await read('/api/applications/A01');
  expect((await exec.locator('.drawer').innerText()).includes(detail.motivation), 'the statement is not in the drawer');
  act('exec', 'types an internal note, presses Save note');
  await exec.locator('#internalNote').fill('Strong writing sample. Private to the Executive.');
  await button(exec, 'Save note').click();
  await exec.getByText('Internal note saved').waitFor();
  act('exec', 'presses Shortlist Candidate');
  await button(exec, 'Shortlist Candidate').click();
  await exec.getByText('Application shortlisted').waitFor();
  await settled(exec);
  const [a01, a02] = [await read('/api/applications/A01'), await read('/api/applications/A02')];
  equal([a01.screening.status, a01.screening.internalNote, a02.screening.status, a02.screening.internalNote], ['shortlisted', 'Strong writing sample. Private to the Executive.', 'submitted', ''], 'A01 and A02');
  await shot(exec, 'c7-drawer-a01');
});
await check('C7 Shortlist Candidate on A02; closing the drawer keeps the search parameters and the list', async () => {
  act('exec', 'clicks row A02, presses Shortlist Candidate');
  await exec.locator('#row-A02').click();
  await exec.locator('.drawer #drawer-title:has-text("Application A02")').waitFor();
  await button(exec, 'Shortlist Candidate').click();
  await exec.getByText('Application shortlisted').waitFor();
  await settled(exec);
  equal([(await read('/api/applications/A01')).screening.status, (await read('/api/applications/A02')).screening.status], ['shortlisted', 'shortlisted'], 'A01 and A02');
  act('exec', 'clicks Close application A02');
  await exec.getByRole('link', { name: 'Close application A02' }).click();
  await exec.waitForURL((url) => url.pathname === '/executive/applications');
  await settled(exec);
  equal([new URL(exec.url()).search, await exec.locator('#status').inputValue(), await exec.locator('#sort').inputValue(), await reviewIds(exec), await exec.locator('.drawer').count()],
    ['?status=submitted&sort=applicantName', 'submitted', 'applicantName', await apiIds({ status: 'submitted', sort: 'applicantName' }), 0], 'after closing');
});
await check('C7 A09 shortlisted; A10 rejected with a message after the question', async () => {
  act('exec', 'clicks row A09, presses Shortlist Candidate');
  await exec.locator('#row-A09').click();
  await exec.locator('.drawer #drawer-title:has-text("Application A09")').waitFor();
  await button(exec, 'Shortlist Candidate').click();
  await exec.getByText('Application shortlisted').waitFor();
  await settled(exec);
  act('exec', 'clicks row A10, types a message for the applicant, presses Reject, then Reject in the dialog');
  await exec.locator('#row-A10').click();
  await exec.locator('.drawer #drawer-title:has-text("Application A10")').waitFor();
  await exec.locator('#screeningMessage').fill('Thank you for applying. We could not shortlist this application this time.');
  await button(exec, 'Reject').click();
  await exec.locator('dialog[open]').getByText('Your message for the applicant is sent with it.').waitFor();
  await inDialog(exec, 'Reject').click();
  await exec.getByText('Application rejected').waitFor();
  await settled(exec);
  const [a09, a10] = [await read('/api/applications/A09'), await read('/api/applications/A10')];
  equal([a09.screening.status, a10.screening.status, a10.screening.message], ['shortlisted', 'rejected', 'Thank you for applying. We could not shortlist this application this time.'], 'A09 and A10');
  act('exec', 'clicks Close application A10');
  await exec.getByRole('link', { name: 'Close application A10' }).click();
  await exec.waitForURL((url) => url.pathname === '/executive/applications');
  equal(new URL(exec.url()).search, '?status=submitted&sort=applicantName', 'search parameters kept');
});
await check('C7 every status again: statistics, pages and the CSV export of all applications follow the API', async () => {
  act('exec', 'chooses Status: All');
  await listAfter(exec, () => exec.locator('#status').selectOption(''));
  equal(await reviewStats(exec), { applications: 10, applicants: 8, submitted: 0, shortlisted: 7, rejected: 3 }, 'statistics');
  act('exec', 'clicks Next page, then Page 1');
  await listAfter(exec, () => exec.locator('.pagination').getByRole('link', { name: 'Next page' }).click());
  equal(await reviewIds(exec), await apiIds({ sort: 'applicantName', page: 2 }), 'page 2');
  await listAfter(exec, () => exec.locator('.pagination').getByRole('link', { name: 'Page 1' }).click());
  act('exec', 'presses Export CSV');
  const [download] = await Promise.all([exec.waitForEvent('download'), button(exec, 'Export CSV').click()]);
  const lines = await csvLines(download);
  equal([download.suggestedFilename(), lines.slice(1).map((l) => l.split(',')[0].replaceAll('"', ''))], ['clubflow-applications.csv', await apiIds({ sort: 'applicantName', pageSize: 50 })], 'the file');
  expect(lines.some((l) => l.includes('"Huỳnh Lê Minh Quân"')) && !lines.join('').includes('Strong writing sample'), 'names or notes in the file');
  save('walkthrough-applications.csv', `${lines.join('\n')}\n`);
  return `${lines.length - 1} rows`;
});
await check('C7 Continue to Interview Scheduling opens the schedule', async () => {
  act('exec', 'clicks Continue to Interview Scheduling');
  await exec.getByRole('link', { name: 'Continue to Interview Scheduling' }).click();
  await exec.waitForURL('**/executive/schedule');
  await exec.locator('#rows-title').waitFor();
});

// C8 ------------------------------------------------------------------------------------------
step = 'C8';
say('');
say('C8 Executive: Interview Scheduling');
const studentOf = { A01: 'u-studenta', A02: 'u-studenta', A03: 's3', A04: 's4', A05: 's5', A06: 's6', A09: 'u-studentb' };
let generated = null;
await check('C8 the seeded draft and the new shortlisted rows: statuses, the conflict, the unassigned reasons and the counts are the API\'s', async () => {
  const s = await read('/api/schedule');
  const rows = await rowsOnScreen(exec);
  equal(rows.map((r) => `${r.id} ${r.status}`), s.rows.map((r) => `${r.applicationId} ${r.status}`), 'rows');
  equal([await scheduleStats(exec), countsOf(s).total], [countsOf(s), 7], 'counts');
  const a03 = rows.find((r) => r.id === 'A03');
  equal([a03.status, a03.conflicts], ['conflict', ['interviewer:A05']], 'the seeded conflict');
  equal(rows.find((r) => r.id === 'A06').reason, s.rows.find((r) => r.applicationId === 'A06').reason, 'A06 reason');
  equal(await scheduleBlockers(exec), s.blockers.map((b) => b.code), 'blockers');
  return `blockers: ${s.blockers.map((b) => b.code).join(', ')}`;
});
await check('C8 Generate Draft (09:00–12:00, 20 minutes) after the question: the server\'s draft, no overlap, A06 unassigned with its reason', async () => {
  act('exec', 'sets the window 09:00–12:00 and 20 minutes, presses Generate Draft, then Generate Draft in the dialog');
  await exec.locator('#windowStart').fill('09:00');
  await exec.locator('#windowEnd').fill('12:00');
  await exec.locator('#slotMinutes').selectOption('20');
  await button(exec, 'Generate Draft').click();
  expect((await exec.locator('dialog[open]').innerText()).includes('The whole draft is replaced'), 'the question');
  const sent = await sentDuring(exec, async () => {
    await inDialog(exec, 'Generate Draft').click();
    await exec.getByText('Draft generated').waitFor();
  });
  equal([kinds(sent)[0], sent[0].body], ['POST /api/schedule/generate', { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }], 'request');
  generated = await read('/api/schedule');
  const rows = await rowsOnScreen(exec);
  equal(rows.map((r) => `${r.id} ${r.status} ${r.interview}`), generated.rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime ? `${r.startTime}–${r.endTime}` : 'Not assigned'}`), 'rows');
  expect(noOverlap(generated, 20, studentOf), 'the generated draft overlaps');
  const a06 = generated.rows.find((r) => r.applicationId === 'A06');
  equal([a06.status, rows.find((r) => r.id === 'A06').reason], ['unassigned', a06.reason], 'A06');
  return JSON.stringify(assignments(generated));
});
await check('C8 Edit A02 onto A01\'s time and room: the server marks both rows as conflict (same applicant, same room), naming each other', async () => {
  const a01 = generated.rows.find((r) => r.applicationId === 'A01');
  act('exec', `clicks Edit on A02, chooses ${a01.startTime} and A01's room, presses Apply and check`);
  await openEditor(exec, 'A02');
  await exec.locator('#startTime').selectOption(a01.startTime);
  await exec.locator('#roomId').selectOption(a01.roomId);
  const answer = await applyAndCheck(exec);
  const rows = await rowsOnScreen(exec);
  const [r1, r2] = [rows.find((r) => r.id === 'A01'), rows.find((r) => r.id === 'A02')];
  equal([r1.status, r1.conflicts.sort(), r2.status, r2.conflicts.sort(), r2.changed], ['conflict', ['applicant:A02', 'room:A02'], 'conflict', ['applicant:A01', 'room:A01'], true], 'A01 and A02');
  equal(answer.rows.filter((r) => ['A01', 'A02'].includes(r.applicationId)).map((r) => r.status), ['conflict', 'conflict'], 'the check answer');
  equal(assignments(await read('/api/schedule')), assignments(generated), 'nothing stored by the check');
  await shot(exec, 'c8-conflict');
});
await check('C8 Resolve A02 back to its slot; + Assign Slot gives A06 15:00 with Trương Mỹ Duyên in A101', async () => {
  const a02 = generated.rows.find((r) => r.applicationId === 'A02');
  act('exec', `clicks Resolve on A02, chooses ${a02.startTime} and its room again, presses Apply and check`);
  await openEditor(exec, 'A02');
  equal(await exec.locator('#editor-title').innerText(), 'Resolve the conflict of A02', 'editor');
  await exec.locator('#startTime').selectOption(a02.startTime);
  await exec.locator('#roomId').selectOption(a02.roomId);
  await applyAndCheck(exec);
  act('exec', 'clicks + Assign Slot on A06, chooses 15:00, Trương Mỹ Duyên and A101, presses Apply and check');
  await openEditor(exec, 'A06');
  equal(await exec.locator('#editor-title').innerText(), 'Assign a slot to A06', 'editor');
  await exec.locator('#startTime').selectOption('15:00');
  await exec.locator('#interviewerId').selectOption('u-int-comms');
  await exec.locator('#roomId').selectOption('room-a101');
  await applyAndCheck(exec);
  const rows = await rowsOnScreen(exec);
  equal(rows.map((r) => r.status), rows.map(() => 'proposed'), 'every row proposed');
  equal(rows.find((r) => r.id === 'A06').interview, '15:00–15:20', 'A06');
});
await check('C8 an invalid assignment is refused before sending (A04 at 09:00, outside its windows); Cancel keeps the list', async () => {
  act('exec', 'clicks Edit on A04, chooses 09:00, presses Apply and check, then Cancel');
  const before = await rowsOnScreen(exec);
  await openEditor(exec, 'A04');
  await exec.locator('#startTime').selectOption('09:00');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Apply and check').click();
    await exec.locator('#startTime-error').waitFor();
    await exec.waitForTimeout(300);
  });
  equal([sent.length, (await errorOf(exec, 'startTime')).includes('is not available at 09:00–09:20')], [0, true], 'refused locally');
  await button(exec, 'Cancel').click();
  equal(await rowsOnScreen(exec), before, 'the list');
});
await check('C8 Save Changes stores the draft; a reload shows it; Export CSV is the stored draft', async () => {
  act('exec', 'presses Save Changes');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Save Changes').click();
    await exec.getByText('Changes saved').waitFor();
  });
  equal(kinds(sent)[0], 'PUT /api/schedule/draft', 'request');
  const s = await read('/api/schedule');
  equal(assignments(s), { ...assignments(generated), A06: '15:00 u-int-comms room-a101' }, 'stored');
  act('exec', 'reloads the page');
  await exec.reload();
  await exec.locator('#rows-title').waitFor();
  equal((await rowsOnScreen(exec)).map((r) => `${r.id} ${r.status} ${r.interview}`), s.rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime}–${r.endTime}`), 'after a reload');
  act('exec', 'presses Export CSV');
  const [download] = await Promise.all([exec.waitForEvent('download'), button(exec, 'Export CSV').click()]);
  const lines = await csvLines(download);
  equal([download.suggestedFilename(), lines.slice(1).map((l) => l.split('","').slice(0, 1).concat(l.split('","').slice(5, 7)).join(' ').replaceAll('"', ''))],
    ['clubflow-schedule.csv', s.rows.map((r) => `${r.applicationId} ${r.startTime} ${r.endTime}`)], 'the file');
  save('walkthrough-schedule-draft.csv', `${lines.join('\n')}\n`);
  equal([await scheduleBlockers(exec), s.blockers.map((b) => b.code)], [['APPLICATIONS_OPEN'], ['APPLICATIONS_OPEN']], 'the one blocker left');
});

// C9 ------------------------------------------------------------------------------------------
step = 'C9';
say('');
say('C9 Executive: Approve & Confirm Schedule (and the C5 case of a campaign closed while a form is open)');
await check('C9 refused while applications are open: Approve & Confirm Schedule is off and the blocker says where to clear it', async () => {
  equal([await button(exec, 'Approve & Confirm Schedule').isDisabled(), await exec.locator('[data-blocker="APPLICATIONS_OPEN"]').getByRole('link').getAttribute('href')], [true, '/executive/campaign'], 'blocked');
  expect((await exec.locator('#confirm-note').innerText()).includes('1 blocker'), 'the note');
});
const MOTIVATION_COMMS = 'I answer questions in my class group every day and would like to keep HCS members informed with friendly announcements.';
await check('C5 a form open while the Executive closes applications: 409 CAMPAIGN_CLOSED, every value kept', async () => {
  await applyFor('pos-comms');
  await sb.locator('#motivation').waitFor();
  act('studentB', 'fills the form for Communications Officer (statement, three windows, a 70 KB PDF) without submitting');
  await sb.locator('#motivation').fill(MOTIVATION_COMMS);
  for (const id of ['win-1', 'win-2', 'win-3']) await sb.locator(`#window-${id}`).check();
  await sb.locator('#cv').setInputFiles(fileOf('huynh-le-minh-quan-comms.pdf', makePdf(70 * 1024, 'CV of Huynh Le Minh Quan, communications')));
  await sb.getByText('It is a PDF within the limit').waitFor();
  act('exec', 'clicks the link of the blocker "applications open", presses Close Applications, then Close Applications in the dialog');
  await exec.locator('[data-blocker="APPLICATIONS_OPEN"]').getByRole('link').click();
  await exec.locator('#name').waitFor();
  await button(exec, 'Close Applications').click();
  await exec.locator('dialog[open]').getByText('This cannot be undone').waitFor();
  await inDialog(exec, 'Close Applications').click();
  await exec.getByText('Applications closed', { exact: true }).waitFor();
  act('studentB', 'presses Submit application');
  await button(sb, 'Submit application').click();
  await sb.getByText('Applications are closed: the application was not sent').waitFor();
  const held = await sb.locator('#cv').evaluate((input) => (input.files.length ? [input.files[0].name, input.files[0].size] : null));
  equal([await sb.locator('#motivation').inputValue(), await sb.locator('[id^="window-"]:checked').evaluateAll((l) => l.map((e) => e.id)), held],
    [MOTIVATION_COMMS, ['window-win-1', 'window-win-2', 'window-win-3'], ['huynh-le-minh-quan-comms.pdf', 70 * 1024]], 'kept');
  equal([answers.filter((a) => a.method === 'POST' && a.path === '/api/my/applications').map((a) => a.status), (await read('/api/my/applications', 'studentB')).items.length], [[201, 201, 409], 2], 'answers and applications');
});
await check('C9 nothing blocks confirmation; the summary first, then one confirmation; the schedule is Confirmed and read-only', async () => {
  act('exec', 'clicks Schedule in the navigation');
  await nav(exec, 'Schedule').click();
  await exec.locator('#rows-title').waitFor();
  equal([await exec.locator('#blockers-title + p').innerText(), await button(exec, 'Approve & Confirm Schedule').isDisabled()], ['Nothing blocks confirmation.', false], 'ready');
  act('exec', 'presses Approve & Confirm Schedule, reads the summary, presses Approve & Confirm Schedule in the dialog');
  await button(exec, 'Approve & Confirm Schedule').click();
  const summary = await exec.locator('dialog[open]').innerText();
  for (const text of ['7 interviews on Tue, 24 Nov 2026, in slots of 20 minutes', '7 proposed, no conflict, none unassigned']) expect(summary.includes(text), `the summary lacks "${text}": ${summary}`);
  const sent = await sentDuring(exec, async () => {
    await inDialog(exec, 'Approve & Confirm Schedule').click();
    await exec.getByText('Schedule confirmed', { exact: true }).waitFor();
  });
  equal(kinds(sent)[0], 'POST /api/schedule/confirm', 'request');
  const s = await read('/api/schedule');
  equal([s.state, (await rowsOnScreen(exec)).map((r) => r.status)], ['confirmed', s.rows.map(() => 'confirmed')], 'confirmed');
  equal([await exec.locator('#windowStart').count(), await button(exec, 'Generate Draft').count(), await exec.locator('.schedule-row button').count(), await button(exec, 'Save Changes').count(), await button(exec, 'Export CSV').count()],
    [0, 0, 0, 0, 1], 'no generation, no editing; the export stays');
  expect((await exec.locator('#schedule-state').innerText()).includes('Confirmed'), 'the Confirmed state');
  await shot(exec, 'c9-confirmed');
});
await check('C9 the campaign and the interview setup are read-only after the confirmation', async () => {
  act('exec', 'clicks Manage campaign, then Interview setup in the navigation');
  await nav(exec, 'Manage campaign').click();
  await exec.getByText('This campaign is read-only').waitFor();
  equal([await button(exec, 'Save as Draft').count(), await button(exec, 'Publish Campaign').count()], [0, 0], 'campaign');
  await nav(exec, 'Interview setup').click();
  await exec.getByText('This setup is read-only').waitFor();
  equal(await button(exec, 'Save Changes').count(), 0, 'setup');
});
await check('C9/C6 Student A sees two interviews, each on its own application, with the API\'s date, time, room and interviewer', async () => {
  act('studentA', 'clicks My applications, then Content Writer, All my applications, Communications Officer');
  await nav(vp, 'My applications').click();
  await vp.locator('.my-application').nth(1).waitFor();
  const cards = await vp.locator('.my-application').allInnerTexts();
  expect(cards.every((c) => c.includes('Interview scheduled')), `rows: ${cards.join(' | ')}`);
  const items = (await read('/api/my/applications', 'studentA')).items;
  const lines = [];
  for (const [i, title] of ['Content Writer', 'Communications Officer'].entries()) {
    await vp.getByRole('link', { name: title }).click();
    await vp.locator('.stage-list').waitFor();
    const iv = items[i].interview;
    const line = `Tue, 24 Nov 2026, ${iv.startTime}–${iv.endTime}, room ${iv.roomName}, with ${iv.interviewerName}.`;
    expect((await vp.locator('.stage-list').innerText()).includes(line), `${items[i].id}: "${line}" is not shown`);
    lines.push(`${items[i].id}: ${line}`);
    await vp.getByRole('link', { name: 'All my applications' }).click();
    await vp.locator('.my-application').nth(1).waitFor();
  }
  return lines.join('; ');
});

// C10 -----------------------------------------------------------------------------------------
step = 'C10';
say('');
say('C10 Interviewers: their own interviews, the CVs of those only, one assessment each');
const C_A01 = 'Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.';
const C_A02 = 'Friendly and well prepared, but the sample announcements were unclear about dates and places.';
const C_A04 = `Bài phỏng vấn diễn ra đúng giờ; ứng viên trình bày rõ ràng về kinh nghiệm viết bản tin cho khoa. ${'The applicant described three newsletter issues in detail, explained how sources were checked, and answered follow-up questions about tone for first-year students calmly and precisely. '.repeat(6)}Needs guidance on shorter formats.`;
const C_A09 = 'Portfolio shows consistent layouts and readable colour choices; discussed accessibility of event banners with care.';
await check('C10 Phạm Quang Huy (int-content): A01 and A04 only; A01 assessed with scores and a recommendation, A04 with the written part only', async () => {
  const p = people['int-content'].page;
  act('int-content', 'clicks My interviews in the navigation');
  await nav(p, 'My interviews').click();
  await p.locator('.my-application').first().waitFor();
  const mine = (await read('/api/interviews', 'int-content')).items.map((i) => i.applicationId);
  equal([await interviewCards(p), mine], [mine, ['A01', 'A04']], 'the list');
  act('int-content', 'clicks A01, reads the CV, writes the assessment, gives 5/4/5 and Recommend pass, presses Submit Assessment twice (form and dialog)');
  await openInterview(p, 'A01');
  await p.locator('.cv-viewer object').waitFor();
  await p.locator('#comments').fill(C_A01);
  await p.locator('#positionFitScore').fill('5');
  await p.locator('#communicationScore').fill('4');
  await p.locator('#motivationScore').fill('5');
  await p.locator('#recommendation-pass').check();
  const a01 = await submitAssessment(p, 'A01');
  equal(a01.status, 201, 'A01');
  act('int-content', 'clicks My interviews, then A04, writes a long assessment without scores, submits it');
  await nav(p, 'My interviews').click();
  await p.locator('.my-application').first().waitFor();
  await openInterview(p, 'A04');
  await p.locator('#comments').fill(C_A04);
  const a04 = await submitAssessment(p, 'A04');
  expect(a04.dialog.includes('No score given.') && a04.dialog.includes('No recommendation.'), `the dialog: ${a04.dialog}`);
  const [d01, d04] = [await read('/api/interviews/A01', 'int-content'), await read('/api/interviews/A04', 'int-content')];
  equal([d01.outcome, d01.assessment.recommendation, d01.assessment.positionFitScore, d04.outcome, d04.assessment.positionFitScore, d04.assessment.recommendation, d04.assessment.comments.length],
    ['completed', 'pass', 5, 'completed', null, null, C_A04.length], 'stored');
  await shot(p, 'c10-a04-long-assessment');
  return `A04 comments: ${C_A04.length} characters`;
});
await check('C10 Trương Mỹ Duyên (int-comms): A02 and A06; A02 assessed (Recommend fail), A06 recorded as a no-show with a note after a question', async () => {
  const p = people['int-comms'].page;
  act('int-comms', 'clicks My interviews in the navigation');
  await nav(p, 'My interviews').click();
  await p.locator('.my-application').first().waitFor();
  equal(await interviewCards(p), ['A02', 'A06'], 'the list');
  act('int-comms', 'clicks A02, writes the assessment, gives 2/3/4 and Recommend fail, submits it');
  await openInterview(p, 'A02');
  await p.locator('#comments').fill(C_A02);
  await p.locator('#positionFitScore').fill('2');
  await p.locator('#communicationScore').fill('3');
  await p.locator('#motivationScore').fill('4');
  await p.locator('#recommendation-fail').check();
  equal((await submitAssessment(p, 'A02')).status, 201, 'A02');
  act('int-comms', 'clicks My interviews, then A06, types a note, presses Mark A06 as no-show, then Record no-show');
  await nav(p, 'My interviews').click();
  await p.locator('.my-application').first().waitFor();
  await openInterview(p, 'A06');
  await p.locator('#outcome-note-A06').fill('Did not attend and did not answer the reminder call.');
  await button(p, 'Mark A06 as no-show').click();
  expect((await p.locator('dialog[open]').innerText()).includes('Record A06 as a no-show?'), 'the question');
  await inDialog(p, 'Record no-show').click();
  await p.getByText('Outcome of A06 recorded: No-show').waitFor();
  equal([(await read('/api/interviews/A06', 'int-comms')).outcome, await p.locator('#comments').count()], ['no_show', 0], 'A06');
});
await check('C10 Vũ Thanh Trúc (int-design): A03 marked completed without an assessment, A09 assessed (written part only), A05 left pending', async () => {
  const p = people['int-design'].page;
  act('int-design', 'clicks My interviews in the navigation');
  await nav(p, 'My interviews').click();
  await p.locator('.my-application').first().waitFor();
  equal(await interviewCards(p), ['A03', 'A05', 'A09'], 'the list');
  act('int-design', 'clicks A03, presses Mark A03 completed');
  await openInterview(p, 'A03');
  await button(p, 'Mark A03 completed').click();
  await p.getByText('Outcome of A03 recorded: Completed').waitFor();
  act('int-design', 'clicks My interviews, then A09, writes the assessment, submits it');
  await nav(p, 'My interviews').click();
  await p.locator('.my-application').first().waitFor();
  await openInterview(p, 'A09');
  await p.locator('.cv-viewer object').waitFor();
  await p.locator('#comments').fill(C_A09);
  equal((await submitAssessment(p, 'A09')).status, 201, 'A09');
  const [d03, d05, d09] = [await read('/api/interviews/A03', 'int-design'), await read('/api/interviews/A05', 'int-design'), await read('/api/interviews/A09', 'int-design')];
  equal([d03.outcome, d03.assessment.submittedAt, d05.outcome, d09.outcome, d09.assessment.comments], ['completed', null, 'pending', 'completed', C_A09], 'stored');
});
await check('C10 direct address (privacy check): Vũ Thanh Trúc opening A01 is refused and no CV of A01 is asked for', async () => {
  const p = people['int-design'].page;
  act('int-design', 'direct address /interviewer/interviews/A01 (privacy check)');
  const sent = await sentDuring(p, async () => {
    await p.goto(`${APP}/interviewer/interviews/A01`);
    await p.locator('.state-empty, .state-error').first().waitFor();
  });
  equal([sent.some((r) => r.path === '/api/applications/A01/cv'), answers.filter((a) => a.who === 'int-design' && a.path === '/api/interviews/A01').map((a) => a.status)], [false, [403]], 'refused');
});

// C11 -----------------------------------------------------------------------------------------
step = 'C11';
say('');
say('C11 Executive, then Applicants: decisions, publication, the result on each application and the notifications');
await check('C11 Final Results: one card per confirmed application; the blockers and the warning are the API\'s', async () => {
  act('exec', 'clicks Results in the navigation');
  await nav(exec, 'Results').click();
  await exec.locator('#results-title').waitFor();
  const api = await read('/api/results');
  equal((await resultCards(exec)).map((c) => c.id), api.items.map((i) => i.applicationId), 'cards');
  equal(api.items.map((i) => i.applicationId), ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A09'], 'the API');
  equal([await codes(exec, 'blocker'), await codes(exec, 'warning')], [api.blockers.map((b) => b.code), api.warnings.map((w) => w.code)], 'blockers and warnings');
  equal([api.blockers.map((b) => `${b.code} ${b.ids.join(',')}`), api.warnings.map((w) => `${w.code} ${w.ids.join(',')}`)],
    [['MISSING_DECISIONS A01,A02,A03,A04,A05,A06,A09', 'UNPROCESSED_INTERVIEWS A05'], ['MISSING_ASSESSMENTS A03']], 'the API');
  equal(await button(exec, 'Publish Results').isDisabled(), true, 'Publish Results is off');
});
await check('C11 the Executive records A05 completed with a note; the warning now names A03 and A05', async () => {
  act('exec', 'types a note on A05, presses Mark A05 completed');
  await exec.locator('#outcome-note-A05').fill('Interview took place; the interviewer has not recorded it.');
  const reread = exec.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET');
  await button(exec, 'Mark A05 completed').click();
  await reread;
  await exec.getByText('Outcome of A05 recorded: Completed').waitFor();
  const api = await read('/api/results');
  equal([api.blockers.map((b) => b.code), api.warnings.map((w) => `${w.code} ${w.ids.join(',')}`)], [['MISSING_DECISIONS'], ['MISSING_ASSESSMENTS A03,A05']], 'the API');
});
await check('C11 decisions, each changing only its own application: A01 Pass and A02 Fail stay apart', async () => {
  act('exec', 'presses Record Pass for A01');
  await decide(exec, 'A01', 'pass');
  let api = await read('/api/results');
  equal(api.items.filter((i) => ['A01', 'A02'].includes(i.applicationId)).map((i) => i.decision), ['pass', null], 'after A01');
  act('exec', 'presses Record Fail for A02');
  await decide(exec, 'A02', 'fail');
  api = await read('/api/results');
  equal(api.items.filter((i) => ['A01', 'A02'].includes(i.applicationId)).map((i) => i.decision), ['pass', 'fail'], 'after A02');
  act('exec', 'presses Record Pass for A03, Pass for A04, Fail for A05, Fail for A06, Pass for A09');
  for (const [id, d] of [['A03', 'pass'], ['A04', 'pass'], ['A05', 'fail'], ['A06', 'fail'], ['A09', 'pass']]) await decide(exec, id, d);
  api = await read('/api/results');
  equal([api.items.map((i) => `${i.applicationId} ${i.decision}`), api.blockers], [['A01 pass', 'A02 fail', 'A03 pass', 'A04 pass', 'A05 fail', 'A06 fail', 'A09 pass'], []], 'decisions');
  equal(await reviewStats(exec), { total: 7, decided: 7, undecided: 0, pass: 4, fail: 3, pending: 0, assessed: 4, missing: 2, absent: 1 }, 'statistics');
});
await check('C11 before publication Student A sees no result and no notification', async () => {
  act('studentA', 'clicks My applications, then Notifications');
  await nav(vp, 'My applications').click();
  await vp.locator('.my-application').nth(1).waitFor();
  const cards = await vp.locator('.my-application').allInnerTexts();
  expect(cards.every((c) => c.includes('Not published yet') && !c.includes('Passed') && !c.includes('Not selected')), `rows: ${cards.join(' | ')}`);
  await nav(vp, 'Notifications').click();
  await vp.locator('.state-empty').waitFor();
  equal((await read('/api/notifications', 'studentA')).items, [], 'the API');
});
await check('C11 Publish Results: the summary with the warning, one publication; then read-only, after a reload too', async () => {
  act('exec', 'presses Publish Results, reads the summary, presses Publish Results in the dialog');
  await button(exec, 'Publish Results').click();
  const dialog = await exec.locator('dialog[open]').innerText();
  for (const part of ['7 applications: 4 pass, 3 fail.', 'Warning: 2 completed interviews have no assessment. Publication is still allowed. (A03, A05)']) expect(dialog.includes(part), `"${part}" missing from: ${dialog}`);
  const sent = await sentDuring(exec, async () => {
    await inDialog(exec, 'Publish Results').click();
    await exec.locator('#publish-message').getByText('Results published', { exact: true }).waitFor();
  });
  equal(kinds(sent)[0], 'POST /api/results/publish', 'request');
  const controls = () => exec.evaluate(() => [...document.querySelectorAll('button')]
    .filter((b) => /^(Record Pass|Record Fail|Mark .* completed|Mark .* as no-show|Publish Results)/.test(b.textContent.trim()) && !b.disabled && !b.closest('dialog:not([open])')).length);
  equal([await controls(), (await read('/api/results')).publishedAt], [0, '2026-11-25T09:00:00+07:00'], 'published, read-only');
  act('exec', 'reloads the page');
  await exec.reload();
  await exec.locator('#results-title').waitFor();
  equal(await controls(), 0, 'read-only after a reload');
  await shot(exec, 'c11-published');
});
await check('C11 Student A: two notifications, each opening its own application with its own result', async () => {
  const api = (await read('/api/notifications', 'studentA')).items;
  equal(api.map((n) => n.applicationId), ['A01', 'A02'], 'the API');
  act('studentA', 'clicks Notifications, Open application A01, Back, Open application A02');
  await nav(vp, 'Notifications').click();
  await vp.locator('.notification').nth(1).waitFor();
  equal(await vp.locator('.notification h2').allInnerTexts(), api.map((n) => n.title), 'titles');
  await shot(vp, 'c11-notifications-student-a');
  const seen = [];
  for (const [id, label] of [['A01', 'Passed'], ['A02', 'Not selected']]) {
    await vp.getByRole('link', { name: `Open application ${id}` }).click();
    await vp.locator('.stage-list').waitFor();
    equal([new URL(vp.url()).pathname, (await vp.locator('.page-intro .badge').allInnerTexts()).at(-1)], [`/applicant/applications/${id}`, label], id);
    seen.push(`${id} ${label}`);
    await vp.goBack();
    await vp.locator('.notification').first().waitFor();
  }
  const mine = (await read('/api/my/applications', 'studentA')).items.map((i) => `${i.id} ${i.finalResult.decision}`);
  equal(mine, ['A01 pass', 'A02 fail'], 'the API');
  return seen.join(', ');
});
await check('C11 Student B: one notification (A09 Passed); A10 stays rejected at CV screening, without a notification', async () => {
  act('studentB', 'clicks Notifications, Open application A09; then My applications, Event Coordinator');
  await nav(sb, 'Notifications').click();
  await sb.locator('.notification').first().waitFor();
  const api = (await read('/api/notifications', 'studentB')).items;
  equal([api.map((n) => n.applicationId), await sb.locator('.notification').count()], [['A09'], 1], 'notifications');
  await sb.getByRole('link', { name: 'Open application A09' }).click();
  await sb.locator('.stage-list').waitFor();
  equal((await sb.locator('.page-intro .badge').allInnerTexts()).at(-1), 'Passed', 'A09');
  await nav(sb, 'My applications').click();
  await sb.getByRole('link', { name: 'Event Coordinator' }).click();
  await sb.locator('.stage-list').waitFor();
  equal((await sb.locator('.page-intro .badge').allInnerTexts()).at(-1), 'Rejected at CV screening', 'A10');
});

// the record -----------------------------------------------------------------------------------
step = 'end';
say('');
say('What the mock received, and from whom');
const CONTRACT = fs.readFileSync(path.join(REPO, 'docs/api/README.md'), 'utf8').split('## 8. Endpoints')[1].split('## 9.')[0]
  .split('\n').map((line) => line.match(/^\| (GET|POST|PUT|PATCH|DELETE) \| `([^`]+)` \|/)).filter(Boolean)
  .map((m) => ({ method: m[1], path: m[2], pattern: new RegExp(`^${m[2].replace(/:[A-Za-z]+/g, '[^/]+')}$`) }));
const endpointOf = (method, url) => CONTRACT.find((e) => e.method === method && e.pattern.test(url.split('?')[0]));
await check('every request the mock received is an endpoint of the contract table (docs/api/README.md section 8)', async () => {
  const lines = requestLines();
  const outside = lines.filter((line) => { const [method, url] = line.split(' '); return !endpointOf(method, url); });
  equal(outside, [], 'requests outside the contract');
  const used = {};
  for (const line of lines) {
    const [method, url, status] = line.split(' ');
    const e = endpointOf(method, url);
    const key = `${e.method} ${e.path}`;
    used[key] = used[key] || {};
    used[key][status] = (used[key][status] || 0) + 1;
  }
  const table = CONTRACT.map((e) => `${`${e.method} ${e.path}`.padEnd(48)} ${used[`${e.method} ${e.path}`] ? Object.entries(used[`${e.method} ${e.path}`]).map(([s, n]) => `${s}×${n}`).join(' ') : 'not used'}`);
  save('walkthrough-endpoints.txt', `Endpoints of docs/api/README.md section 8, with the status codes the mock answered during the walkthrough (pages and the script's read-only GETs together):\n${table.join('\n')}\n`);
  return `${lines.length} requests, ${Object.keys(used).length} of ${CONTRACT.length} endpoints used`;
});
await check('every change the mock received came from a page: its non-GET lines are exactly the pages\' non-GET requests; the script sent GETs only', async () => {
  const fromMock = requestLines().filter((l) => !l.startsWith('GET ')).map((l) => l.replace(/\?.*? /, ' ')).sort();
  const fromPages = answers.filter((a) => a.method !== 'GET').map((a) => `${a.method} ${a.path} ${a.status}`).sort();
  equal(fromMock, fromPages, 'changes');
  expect(reads.every((r) => r.startsWith('GET ')), 'the script sent something other than GET');
  return `${fromMock.length} changes, all from the pages; ${reads.length} read-only GETs by the script`;
});
await check('every request of a signed-in page carried the Bearer token of its own account; only the public campaign went without one, while signed out', async () => {
  const wrong = answers.filter((a) => a.path !== '/api/auth/login' && a.who !== 'visitor'
    && !(a.authorization === `Bearer ${TOKENS[a.who]}` || (a.path === '/api/campaign' && a.authorization === null)));
  equal(wrong.map((a) => `${a.step} ${a.who} ${a.method} ${a.path} ${a.authorization}`), [], 'requests without the token of their account');
  const bare = answers.filter((a) => a.path === '/api/campaign' && a.authorization === null);
  const logins = answers.filter((a) => a.path === '/api/auth/login').length;
  return `${answers.length - bare.length - logins} requests with the account's token, ${logins} sign-ins, ${bare.length} GET /api/campaign without a token: ${bare.map((a) => `${a.step} ${a.who}`).join(', ')}`;
});
await check('the answers that were not 2xx are the expected refusals of the flow', async () => {
  const refused = answers.filter((a) => a.status >= 400).map((a) => `${a.step} ${a.who} ${a.method} ${a.path} ${a.status}`);
  equal(refused, ['C6 studentB GET /api/my/applications/A01 403', 'C9 studentB POST /api/my/applications 409', 'C10 int-design GET /api/interviews/A01 403'], 'refusals');
  return refused.join('; ');
});
const pageLines = answers.map((a) => `${a.step.padEnd(4)} ${a.who.padEnd(12)} ${a.method} ${a.path}${a.search} ${a.status}${a.authorization ? '' : ' (no Authorization header)'}`);
save('walkthrough-ui-actions.txt', `UI interactions of the walkthrough, in order (step, account, what was done):\n${actions.join('\n')}\n`);
save('walkthrough-page-requests.txt', `Every /api answer the pages received, in order (step, account, request, status; every request carried Authorization: Bearer unless marked):\n${pageLines.join('\n')}\n`);
save('walkthrough-mock-log.txt', `The mock's request log of the whole run (one mock process, never restarted; pages and the script's read-only GETs):\n${requestLines().join('\n')}\n`);
say(`UI interactions recorded: ${actions.length}; page requests: ${answers.length}; mock log lines: ${requestLines().length}`);
await finish('walkthrough-c1-c11.txt');
