// Optional browser check of how the changes of one screen are coordinated (Phase 08), in
// MOCK_MODE=slow so that each request is out for about 2 s: on an interview, the assessment and
// the outcome never go out together; on Final Results, nothing else (and no publication) can be
// sent while an outcome, a decision, or the results read after them are out, and the publication
// handler checks again when it is confirmed. States of earlier steps are prepared through the API.
// See README.md beside this file.
import {
  APP, apiCall, check, equal, expect, finish, mutationLines, prepareConfirmed, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const mutations = (sent) => kinds(sent).filter((k) => !k.startsWith('GET '));
/** Presses `name` if it can be pressed (a disabled button cannot); true when it was pressed. */
async function tryPress(locator) {
  if (!(await locator.count())) return false;
  if (await locator.isDisabled()) return false;
  await locator.click({ timeout: 1000 }).catch(() => {});
  return true;
}

say(`Coordination of changes, MOCK_MODE=slow. App: ${APP}; mock API started by this script. ${new Date().toISOString()}`);
await startMock({ MOCK_MODE: 'slow' });
await startApp();
const prepared = await prepareConfirmed();

say('');
say('An interview: the assessment and the outcome share one change at a time');
const interviewer = await signedInPage('int-content', '/interviewer/interviews/A04');
await check('while the assessment of A04 is out, its outcome buttons are not available (the open dialog also covers them) and nothing else is sent', async () => {
  equal(prepared, [200, 200, 200, 200, 200, 200], 'preparation through the API');
  const p = interviewer.page;
  await p.locator('#comments').waitFor({ timeout: 15000 });
  await p.locator('#comments').fill('Submitted while the outcome buttons are tried.');
  await button(p, 'Submit Assessment').click();
  const pressed = [];
  const sent = await sentDuring(p, async () => {
    await inDialog(p, 'Submit Assessment').click();
    await inDialog(p, 'Submitting…').waitFor();
    pressed.push(await tryPress(button(p, 'Mark A04 completed')));
    pressed.push(await tryPress(button(p, 'Mark A04 as no-show')));
    if (await p.locator('dialog[open]').getByRole('button', { name: 'Record no-show', exact: true }).count()) {
      await inDialog(p, 'Record no-show').click().catch(() => {});
    }
    await p.locator('#interview-message').getByText('Assessment submitted', { exact: true }).waitFor({ timeout: 15000 });
    await p.waitForTimeout(500);
  });
  equal([mutations(sent), pressed], [['POST /api/interviews/A04/assessment'], [false, false]], 'one change; the outcome buttons were not available');
  return `outcome buttons pressed while the assessment was out: ${pressed}`;
});
await check('while the outcome of A01 is out, its assessment cannot be submitted', async () => {
  const p = interviewer.page;
  await p.goto(`${APP}/interviewer/interviews/A01`);
  await p.locator('#comments').waitFor({ timeout: 15000 });
  await p.locator('#comments').fill('Typed while the outcome is recorded.');
  let pressed = null;
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/interviews/A01/outcome', { timeout: 20000 });
    await button(p, 'Mark A01 completed').click();
    await button(p, 'Recording…').waitFor();
    pressed = await tryPress(button(p, 'Submit Assessment'));
    await p.locator('dialog[open]').waitFor({ timeout: 1000 }).catch(() => {});
    if (await inDialog(p, 'Submit Assessment').count()) await inDialog(p, 'Submit Assessment').click().catch(() => {});
    await answered;
    await p.waitForTimeout(2500); // anything else sent meanwhile has its answer too
  });
  const kept = (await p.locator('#comments').count()) ? await p.locator('#comments').inputValue() : '(no form: an assessment was submitted)';
  equal([mutations(sent), pressed, kept], [['PUT /api/interviews/A01/outcome'], false, 'Typed while the outcome is recorded.'], 'one change; the text stays');
  equal(await button(p, 'Submit Assessment').isEnabled(), true, 'Submit Assessment is available again afterwards');
});
await interviewer.context.close();

say('');
say('Final Results: one change at a time, and no publication while a change or its reading is out');
const settled = [];
for (const id of ['A02', 'A03', 'A05', 'A06']) settled.push((await apiCall('PUT', `/api/interviews/${id}/outcome`, { json: { outcome: 'completed' } })).status);
for (const id of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06']) settled.push((await apiCall('PUT', `/api/results/${id}`, { json: { decision: id === 'A02' ? 'fail' : 'pass' } })).status);
const exec = await signedInPage('exec', '/executive/results');
await check('while the outcome of A03 is out, and while the results are read after it, Publish Results and the decisions are not available', async () => {
  equal(settled.every((s) => s === 200), true, `preparation through the API: ${settled}`);
  const p = exec.page;
  await p.locator('#results-title').waitFor({ timeout: 15000 });
  equal(await button(p, 'Publish Results').isEnabled(), true, 'publishable before the change');
  await button(p, 'Mark A03 as no-show').click();
  const seen = {};
  const sent = await sentDuring(p, async () => {
    const reread = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET', { timeout: 20000 });
    await inDialog(p, 'Record no-show').click();
    await p.locator('#result-A03').getByRole('button', { name: 'Recording…' }).waitFor();
    seen.publishWhileOutcome = await button(p, 'Publish Results').isEnabled();
    seen.decisionWhileOutcome = await p.getByRole('button', { name: 'Record Fail for A01' }).isEnabled();
    seen.pressedPublish = await tryPress(button(p, 'Publish Results'));
    await p.locator('dialog[open]').waitFor({ timeout: 1000 }).catch(() => {});
    if (await inDialog(p, 'Publish Results').count()) await inDialog(p, 'Publish Results').click().catch(() => {});
    await p.waitForFunction(() => document.querySelector('#counts-title').textContent.includes('updating'), null, { timeout: 15000 });
    seen.publishWhileReading = await button(p, 'Publish Results').isEnabled();
    seen.note = await p.locator('#publish-note').innerText();
    await reread;
    await p.waitForFunction(() => !document.querySelector('#counts-title').textContent.includes('updating'), null, { timeout: 15000 });
  });
  equal([mutations(sent), seen.publishWhileOutcome, seen.decisionWhileOutcome, seen.pressedPublish, seen.publishWhileReading],
    [['PUT /api/interviews/A03/outcome'], false, false, false, false], `nothing else was sent (${seen.note})`);
  equal(await button(p, 'Publish Results').isEnabled(), true, 'publishable again once the results arrived');
});
await check('TEST-ONLY programmatic click behind the open dialog: a decision started while the publication dialog is open is not followed by a publication; the handler checks again', async () => {
  // The dialog is modal, so a person cannot reach the cards while it is open. The check presses a
  // decision button with element.click() from the page's script, to make the screen change under
  // the open dialog; then it confirms the dialog.
  const p = exec.page;
  await p.reload();
  await p.locator('#results-title').waitFor({ timeout: 15000 });
  await button(p, 'Publish Results').click();
  await p.locator('dialog[open]').waitFor();
  const sent = await sentDuring(p, async () => {
    await p.evaluate(() => document.querySelector('[aria-label="Record Fail for A01"]').click());
    await p.locator('#result-A01').getByRole('button', { name: 'Recording…' }).waitFor({ timeout: 5000 });
    await inDialog(p, 'Publish Results').click();
    await p.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 5000 });
    await p.getByText('Decision recorded for A01: Fail').waitFor({ timeout: 15000 });
    await p.waitForFunction(() => !document.querySelector('#counts-title').textContent.includes('updating'), null, { timeout: 15000 });
  });
  equal(mutations(sent), ['PUT /api/results/A01'], 'the decision only; no publication was sent');
  equal((await apiCall('GET', '/api/results')).body.publishedAt, null, 'not published');
});
await check('afterwards the publication goes through the dialog once, with the summary of the results now loaded', async () => {
  const p = exec.page;
  await button(p, 'Publish Results').click();
  expect((await p.locator('dialog[open]').innerText()).includes('6 applications: 4 pass, 2 fail.'), 'the summary follows the decision just changed (A01 Fail)');
  const sent = await sentDuring(p, async () => {
    await inDialog(p, 'Publish Results').click();
    await p.locator('#publish-message').getByText('Results published', { exact: true }).waitFor({ timeout: 15000 });
  });
  equal(mutations(sent), ['POST /api/results/publish'], 'one publication');
});
await exec.context.close();
say('');
say('Requests that changed something in this mock run, as it logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c10-c11-coordination.txt');
