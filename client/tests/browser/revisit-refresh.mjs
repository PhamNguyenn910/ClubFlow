// Phase 08 regression: the read-only screens that a navigation link leads to (the public
// campaign, My applications, Notifications, My interviews) read the API again when their own link
// is pressed while they are shown. Found by the
// C1–C11 walkthrough (walkthrough-c1-c11.mjs): Student A's Notifications, open since before the
// publication, still said "No notifications" after it when Notifications was pressed again, and
// My applications still said "Submitted" after the schedule was confirmed; the clean-start
// walkthrough found the same on the public campaign page (walkthrough-clean-start.mjs). Here the other
// person's work is done through the documented API while the screen stays open; the screen is
// then reached only by pressing its link. See README.md beside this file.
import { APP, TOKENS, apiCall, check, equal, expect, finish, newContext, prepareConfirmed, say, sentDuring, signedInPage, startApp, startMock } from './lib.mjs';

const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);

say(`Phase 08 regression: pressing the link of the screen that is shown reads its list again. App: ${APP}; default fixture; mock started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
await check('0 the public campaign: a new description published meanwhile; pressing Campaign again shows it, with one new GET', async () => {
  const context = await newContext();
  const p = await context.newPage();
  await p.goto(`${APP}/`);
  await p.locator('li.position').first().waitFor();
  const copy = (await apiCall('GET', '/api/campaign/draft')).body;
  const body = {
    name: copy.name, club: copy.club, description: `${copy.description} Published meanwhile.`, instructions: copy.instructions,
    opensOn: copy.opensOn, closesOn: copy.closesOn, interviewDate: copy.interviewDate,
    positions: copy.positions.map(({ id, department, title, quota, description, requirements }) => ({ id, department, title, quota, description, requirements })),
    availabilityWindows: copy.availabilityWindows.map(({ id, startTime, endTime }) => ({ id, startTime, endTime })),
  };
  equal((await apiCall('POST', '/api/campaign/publish', { json: body })).status, 200, 'preparation');
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/campaign', { timeout: 5000 }).catch(() => null);
    await nav(p, 'Campaign').click();
    await answered;
    await p.waitForTimeout(300);
  });
  equal([kinds(sent), (await p.locator('main').innerText()).includes('Published meanwhile.')], [['GET /api/campaign'], true], 'requests and the description');
  await context.close();
});
const a = await signedInPage('studentA', '/applicant/applications');
const content = await signedInPage('int-content', '/interviewer/interviews');
await a.page.locator('.my-application').nth(1).waitFor();
await content.page.locator('.state-empty').waitFor();

await check('1 My applications: A01 shortlisted meanwhile by the Executive; pressing My applications again shows it, with one new GET', async () => {
  const p = a.page;
  expect((await p.locator('.my-application').first().innerText()).includes('Submitted'), 'A01 is not shown as submitted at first');
  equal((await apiCall('PATCH', '/api/applications/A01', { json: { screeningStatus: 'shortlisted' } })).status, 200, 'preparation');
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/my/applications', { timeout: 5000 }).catch(() => null);
    await nav(p, 'My applications').click();
    await answered;
    await p.locator('.my-application').first().waitFor();
    await p.waitForTimeout(300);
  });
  const card = await p.locator('.my-application').first().innerText();
  equal([kinds(sent), card.includes('Shortlisted')], [['GET /api/my/applications'], true], 'requests and the row of A01');
});
await check('2 My interviews: the schedule confirmed meanwhile; pressing My interviews again lists the interviewer\'s interviews', async () => {
  const p = content.page;
  equal(await prepareConfirmed(), [200, 200, 200, 200, 200, 200], 'preparation');
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/interviews', { timeout: 5000 }).catch(() => null);
    await nav(p, 'My interviews').click();
    await answered;
    await p.waitForTimeout(300);
  });
  const ids = await p.locator('.my-application h2 a').evaluateAll((list) => list.map((a) => a.textContent.split(' · ')[0]));
  equal([kinds(sent), ids], [['GET /api/interviews'], ['A01', 'A04']], 'requests and the list');
});
await check('3 Notifications: the results published meanwhile; pressing Notifications again shows Student A\'s two notifications', async () => {
  const p = a.page;
  await nav(p, 'Notifications').click();
  await p.locator('.state-empty').waitFor();
  const items = (await apiCall('GET', '/api/results')).body.items;
  const steps = [];
  for (const item of items) {
    steps.push((await apiCall('PUT', `/api/interviews/${item.applicationId}/outcome`, { json: { outcome: 'completed' } })).status);
    steps.push((await apiCall('PUT', `/api/results/${item.applicationId}`, { json: { decision: item.applicationId === 'A02' ? 'fail' : 'pass' } })).status);
  }
  steps.push((await apiCall('POST', '/api/results/publish')).status);
  equal([...new Set(steps)], [200], 'preparation');
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/notifications', { timeout: 5000 }).catch(() => null);
    await nav(p, 'Notifications').click();
    await answered;
    await p.waitForTimeout(300);
  });
  const api = (await apiCall('GET', '/api/notifications', { token: TOKENS.studentA })).body.items;
  equal([kinds(sent), await p.locator('.notification').count(), api.map((n) => n.applicationId)], [['GET /api/notifications'], 2, ['A01', 'A02']], 'requests and the notifications');
});
await check('4 a screen opened through another link still loads once: My applications from Notifications sends one GET', async () => {
  const p = a.page;
  const sent = await sentDuring(p, async () => {
    await nav(p, 'My applications').click();
    await p.locator('.my-application').nth(1).waitFor();
    await p.waitForTimeout(400);
  });
  equal(kinds(sent), ['GET /api/my/applications'], 'requests');
});
await finish('revisit-refresh.txt');
