// Phase 08 audit of every path in the Routes table of FRONTEND.md, on a freshly started mock
// (default fixture), as the rubric's grading run describes it: each path opened signed out (to
// sign-in and back), opened directly at 360, 768 and 1280 px, reloaded, and opened by another
// role; the sign-in form; an unknown path; a 403 of the API keeping the session. The path that
// exists only after C9 is opened before C9 (a message) and after it, the confirmation being
// prepared through the documented API (labelled below), with long texts added the same way.
// The rendered HTML of each screen is saved for the W3C checker. See README.md beside this file.
import fs from 'node:fs';
import path from 'node:path';
import {
  ACCOUNTS, APP, REPO, TOKENS, WIDTHS, apiCall, atThreeWidths, check, equal, expect, finish, newContext, prepareConfirmed, save, say, startApp, startMock,
} from './lib.mjs';

const ROUTES = [
  { path: '/', who: null },
  { path: '/login', who: null },
  { path: '/executive', who: 'exec' },
  { path: '/applicant', who: 'studentA' },
  { path: '/interviewer', who: 'int-content' },
  { path: '/executive/campaign', who: 'exec' },
  { path: '/executive/interview-setup', who: 'exec' },
  { path: '/applicant/apply/pos-design', who: 'studentA' },
  { path: '/applicant/applications', who: 'studentA' },
  { path: '/applicant/applications/A01', who: 'studentA' },
  { path: '/executive/applications', who: 'exec' },
  { path: '/executive/applications/A01', who: 'exec' },
  { path: '/executive/schedule', who: 'exec' },
  { path: '/interviewer/interviews', who: 'int-content' },
  { path: '/interviewer/interviews/A01', who: 'int-content', afterC9: true },
  { path: '/executive/results', who: 'exec' },
  { path: '/applicant/notifications', who: 'studentA' },
];
const OTHER = { exec: 'studentA', studentA: 'int-content', 'int-content': 'exec' };
/** The screen has its h1 and nothing is loading any more (no spinner, no list marked busy). */
async function ready(page) {
  await page.locator('h1').waitFor();
  await page.waitForFunction(() => !document.querySelector('.spinner, [aria-busy="true"]'), null, { timeout: 10000 });
  await page.waitForTimeout(150);
}

async function signIn(page, who) {
  const [email, password] = ACCOUNTS[who];
  const form = await page.evaluate(() => ({
    text: document.querySelectorAll('main input[type="email"], main input[type="text"]').length,
    password: document.querySelectorAll('main input[type="password"]').length,
    submit: document.querySelectorAll('main button[type="submit"], main input[type="submit"]').length,
  }));
  equal(form, { text: 1, password: 1, submit: 1 }, 'the sign-in form: one e-mail or text input, one password input, one submit button');
  await page.locator('main input[type="email"], main input[type="text"]').fill(email);
  await page.locator('main input[type="password"]').fill(password);
  await page.locator('main button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
}
const consoleLines = (page) => page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth > document.documentElement.clientWidth]);
const landmarks = (page) => page.evaluate(() => ({
  header: document.querySelectorAll('header').length,
  nav: [...document.querySelectorAll('nav')].map((n) => n.getAttribute('aria-label')).join('|'),
  main: document.querySelectorAll('main').length,
  headings: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => h.offsetParent !== null).map((h) => `${h.tagName.toLowerCase()} ${h.textContent.trim().slice(0, 40)}`),
  labels: [...document.querySelectorAll('main label')].map((l) => l.textContent.trim().slice(0, 30)),
  buttons: [...document.querySelectorAll('main button')].filter((b) => b.offsetParent !== null).map((b) => b.textContent.trim().slice(0, 30)),
}));

say('Phase 08 routes audit: every path of the Routes table of FRONTEND.md, freshly started mock, default fixture, normal mode.');
say(`App: ${APP} (the built client behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);

const table = fs.readFileSync(path.join(REPO, 'FRONTEND.md'), 'utf8').split('## 4. Routes')[1].split('\n## ')[0]
  .split('\n').map((line) => line.match(/^\| `([^`]+)`/)).filter(Boolean).map((m) => m[1]);
await check('the paths of the Routes table of FRONTEND.md are the paths audited here, all with ids of the fresh mock (no :placeholder)', async () => {
  equal(table, ROUTES.map((r) => r.path), 'paths');
  expect(table.every((p) => !p.includes(':')), 'a path with a placeholder');
  return `${table.length} paths`;
});

await startMock();
await startApp();
const contexts = {};
async function signedIn(who) {
  if (contexts[who]) return contexts[who];
  const context = await newContext();
  const page = await context.newPage();
  await page.goto(`${APP}/login`);
  await signIn(page, who);
  contexts[who] = context;
  return context;
}
const records = [];
for (const route of ROUTES) {
  if (route.afterC9) continue;
  await check(`${route.path} (${route.who || 'public'}): opened signed out, directly at three widths, after a reload, and by another role`, async () => {
    const notes = [];
    if (route.who) {
      const context = await newContext();
      const page = await context.newPage();
      await page.goto(APP + route.path);
      await page.waitForURL((url) => url.pathname === '/login');
      equal(new URL(page.url()).search, `?returnTo=${encodeURIComponent(route.path)}`, 'signed out: to sign-in with returnTo');
      await signIn(page, route.who);
      await page.waitForURL((url) => url.pathname === route.path);
      await ready(page);
      notes.push('signed out → sign-in → back');
      await context.close();
    }
    const context = route.who ? await signedIn(route.who) : await newContext();
    const page = await context.newPage();
    await page.goto(APP + route.path);
    await ready(page);
    equal(new URL(page.url()).pathname, route.path, 'opened directly');
    const h1 = await page.locator('h1').innerText();
    const sizes = await atThreeWidths(page, `route ${route.path}`);
    const lines = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(100);
      lines.push(`${width}: ${JSON.stringify(await consoleLines(page))}`);
      equal(await consoleLines(page), [width, false], `the two Console lines at ${width}`);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    records.push({ path: route.path, who: route.who || 'visitor', h1, console: lines.join('; '), ...(await landmarks(page)) });
    await page.reload();
    await ready(page);
    equal([new URL(page.url()).pathname, await page.locator('h1').innerText()], [route.path, h1], 'after a reload');
    notes.push(`h1 "${h1}"`, 'reload kept');
    await page.close();
    if (!route.who) await context.close();
    if (route.who) {
      const other = await signedIn(OTHER[route.who]);
      const op = await other.newPage();
      await op.goto(APP + route.path);
      await op.locator('h1').waitFor();
      const name = (await apiCall('GET', '/api/auth/me', { token: TOKENS[OTHER[route.who]] })).body.fullName;
      equal([await op.locator('h1').innerText(), new URL(op.url()).pathname, await op.locator('.account-name').innerText()], ['This screen is not available to your account', route.path, name], `opened by ${OTHER[route.who]}: turned away, session kept`);
      notes.push(`${OTHER[route.who]} turned away, still signed in`);
      await op.close();
    }
    return `${notes.join('; ')}${sizes}`;
  });
}
await check('an unknown path shows the not-found screen, signed out and signed in', async () => {
  for (const context of [await newContext(), await signedIn('exec')]) {
    const page = await context.newPage();
    await page.goto(`${APP}/no/such/screen`);
    await page.locator('h1').waitFor();
    equal([await page.locator('h1').innerText(), await page.title()], ['Page not found', 'Page not found | ClubFlow'], 'not found');
    await page.close();
  }
  const page = await (await signedIn('exec')).newPage();
  await page.goto(`${APP}/no/such/screen`);
  await page.locator('h1').waitFor();
  return atThreeWidths(page, 'route unknown path');
});
await check('a 403 of the API keeps the session: Student B opening A01 is told it is not theirs and stays signed in', async () => {
  const context = await signedIn('studentB');
  const page = await context.newPage();
  await page.goto(`${APP}/applicant/applications/A01`);
  await page.locator('.state-empty, .state-error').first().waitFor();
  equal([await page.locator('h1').innerText(), await page.locator('.account-name').innerText()], ['This application is not available to you', 'Huỳnh Lê Minh Quân'], 'refused, still signed in');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'My applications', exact: true }).click();
  await page.getByText('You have not applied yet').waitFor();
  return atThreeWidths(page, 'route applicant 403 kept session');
});
await check('/interviewer/interviews/A01 before C9: a message, not a blank screen', async () => {
  const page = await (await signedIn('int-content')).newPage();
  await page.goto(`${APP}/interviewer/interviews/A01`);
  await page.locator('.state-empty, .state-error').first().waitFor();
  const h1 = await page.locator('h1').innerText();
  const text = await page.locator('main').innerText();
  expect(text.trim().length > 40, 'nearly empty screen');
  return `h1 "${h1}"; ${text.replace(/\s+/g, ' ').slice(0, 160)}`;
});

say('');
say('After C9: PREPARED THROUGH THE API (not a UI walkthrough): A01 and A02 shortlisted, a draft generated, A06 assigned, applications closed, the schedule confirmed;');
say('then long texts added through the API: a 1,990-character assessment of A04, a 1,000-character internal note on A01.');
await check('preparation through the API', async () => {
  equal((await apiCall('PATCH', '/api/applications/A01', { json: { internalNote: 'Ghi chú nội bộ rất dài: '.padEnd(1000, 'xin chào ') } })).status, 200, 'long note (before the confirmation, which makes screening read-only)');
  equal(await prepareConfirmed(), [200, 200, 200, 200, 200, 200], 'confirmed');
  const long = `${'Ứng viên trình bày rất rõ ràng về kinh nghiệm viết bản tin, kiểm tra nguồn tin và điều chỉnh giọng văn cho sinh viên năm nhất; '.repeat(15)}`.slice(0, 1990);
  equal((await apiCall('POST', '/api/interviews/A04/assessment', { token: TOKENS['int-content'], json: { comments: long, positionFitScore: 4, communicationScore: 5, motivationScore: 3, recommendation: 'pass' } })).status, 201, 'long assessment');
});
for (const [route, who] of [['/interviewer/interviews/A01', 'int-content'], ['/interviewer/interviews/A04', 'int-content'], ['/interviewer/interviews', 'int-content'], ['/executive/results', 'exec'], ['/executive/schedule', 'exec'], ['/executive/applications/A01', 'exec'], ['/applicant/applications/A01', 'studentA'], ['/applicant/applications', 'studentA']]) {
  await check(`${route} after C9 (${who}), with the long texts: three widths, the two Console lines`, async () => {
    const page = await (await signedIn(who)).newPage();
    await page.goto(APP + route);
    await ready(page);
    const sizes = await atThreeWidths(page, `after c9 ${route}`);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(100);
      equal(await consoleLines(page), [width, false], `the two Console lines at ${width}`);
    }
    records.push({ path: `${route} (after C9)`, who, h1: await page.locator('h1').innerText(), console: 'clientWidth = width, overflow false at 360, 768, 1280', ...(await landmarks(page)) });
    await page.close();
    return sizes;
  });
}
save('routes-landmarks.json', `${JSON.stringify(records, null, 1)}\n`);
await finish('routes-audit.txt');
