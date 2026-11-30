// Optional browser check of the Phase 05 correction to Interview setup (C4): splitting an
// availability span, even into two spans that cover the same time, can clear a draft assignment,
// because the schedule places an interview inside ONE span of its interviewer. The screen must ask
// before saving. Run against the real mock, whose rule decides. See README.md beside this file.
import { APP, apiCall, check, equal, expect, executivePage, finish, mutationLines, say, sentDuring, startApp, startMock } from './lib.mjs';

const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

say(`Interview setup, a split availability span. App: ${APP}; mock API (default fixture) started by this script. ${new Date().toISOString()}`);
await startMock();
await startApp();

let scene = null;
await check('preparation through the API: a draft schedule with an interview inside one span of its interviewer', async () => {
  for (const id of ['A01', 'A02']) equal((await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } })).status, 200, `PATCH ${id}`);
  const draft = await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } });
  equal(draft.status, 200, 'generate');
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  // an assignment whose interview can be cut in two by splitting the span that holds it
  for (const row of draft.body.rows.filter((r) => r.startTime && r.interviewerId)) {
    const index = setup.interviewers.findIndex((i) => i.id === row.interviewerId);
    const spans = setup.interviewers[index].availability;
    const j = spans.findIndex((sp) => toMin(sp.startTime) <= toMin(row.startTime) && toMin(row.endTime) <= toMin(sp.endTime));
    if (j >= 0) {
      scene = { row, index, j, span: spans[j], split: toTime(toMin(row.startTime) + 10), spansBefore: spans.length };
      break;
    }
  }
  expect(scene, 'no assignment to work with');
  return `${scene.row.applicationId} ${scene.row.startTime}–${scene.row.endTime} with ${scene.row.interviewerId}, inside ${scene.span.startTime}–${scene.span.endTime}; split at ${scene.split}`;
});
const { page } = await executivePage('/executive/interview-setup');
await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
await check('the span split into two spans that touch: Save Changes asks first, because the interview no longer fits in one span', async () => {
  const { index, j, span, split, spansBefore } = scene;
  await page.locator(`#interviewers-${index}-availability-${j}-endTime`).fill(split);
  await page.locator(`#interviewers-${index}-availability-add`).click();
  await page.locator(`#interviewers-${index}-availability-${spansBefore}-startTime`).fill(split);
  await page.locator(`#interviewers-${index}-availability-${spansBefore}-endTime`).fill(span.endTime);
  const cancelled = await sentDuring(page, async () => {
    await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
    await page.locator('dialog[open]').getByText('a part of an availability that the stored setup has is taken away').waitFor();
    await page.locator('dialog[open]').getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.waitForTimeout(300);
  });
  equal(cancelled.length, 0, 'Cancel sends nothing');
});
await check('confirming saves the two spans, and the mock clears the assignment the screen warned about', async () => {
  const sent = await sentDuring(page, async () => {
    await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Save Changes', exact: true }).click();
    await page.getByText('Interview setup saved').waitFor();
  });
  const body = sent.find((r) => r.method === 'PUT').body;
  const spans = body.interviewers[scene.index].availability;
  expect(spans.some((sp) => sp.startTime === scene.span.startTime && sp.endTime === scene.split) && spans.some((sp) => sp.startTime === scene.split && sp.endTime === scene.span.endTime), `spans sent: ${JSON.stringify(spans)}`);
  const row = (await apiCall('GET', '/api/schedule')).body.rows.find((r) => r.applicationId === scene.row.applicationId);
  equal([row.startTime, row.interviewerId], [null, null], `the assignment of ${scene.row.applicationId} after saving`);
  return `${scene.row.applicationId}: ${JSON.stringify({ status: row.status, startTime: row.startTime })}`;
});
await check('the same two spans joined back into one span take nothing away: Save Changes does not ask', async () => {
  const { index, j, span, spansBefore } = scene;
  await page.locator(`#interviewers-${index}-availability-${spansBefore}-remove`).click();
  await page.locator(`#interviewers-${index}-availability-${j}-endTime`).fill(span.endTime);
  await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
  await page.getByText('Interview setup saved').waitFor();
  equal(await page.locator('dialog[open]').count(), 0, 'no question');
});
say('');
say('Requests that changed something, as the mock logged them (PATCH and generate are the preparation by this script):');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c4-adjacent-spans.txt');
