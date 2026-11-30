// Optional browser check of what C6 shows of the later stages: a confirmed interview and a
// published final result. The stages are prepared through the existing API (their screens belong
// to later phases); the applicant's screens are then read at each step. See README.md.
import {
  APP, TOKENS, apiCall, atThreeWidths, check, equal, expect, finish, mutationLines, say, signedInPage, startApp, startMock,
} from './lib.mjs';

const mine = async (id) => (await apiCall('GET', `/api/my/applications/${id}`, { token: TOKENS.studentA })).body;
/** The card texts of My applications, after loading it again. */
async function cards(page) {
  await page.goto(`${APP}/applicant/applications`);
  await page.locator('.my-application').nth(1).waitFor();
  return page.locator('.my-application').allInnerTexts();
}
/** The badge and the main text of one application's page. */
async function detail(page, id) {
  await page.goto(`${APP}/applicant/applications/${id}`);
  await page.locator('.stage-list').waitFor();
  return {
    badges: await page.locator('.page-intro .badge').allInnerTexts(),
    text: await page.locator('main').innerText(),
    progress: await page.locator('.stage-list').innerText(), // the three stages, without the windows the applicant chose
  };
}

say(`C6 and the later stages, prepared through the API. App: ${APP}; mock API (default fixture) started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
const { page } = await signedInPage('studentA', '/applicant/applications');
await page.locator('.my-application').nth(1).waitFor();

await check('shortlisted A01 and A02: each shows "Shortlisted", which is not presented as an admission or an appointment', async () => {
  for (const id of ['A01', 'A02']) equal((await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } })).status, 200, `PATCH ${id}`);
  const texts = await cards(page);
  expect(texts.every((t) => t.includes('Shortlisted') && t.includes('Not scheduled yet') && t.includes('Not published yet')), `cards: ${texts.join(' | ')}`);
  const page1 = await detail(page, 'A01');
  expect(page1.text.includes('This is not an admission'), 'the explanation of Shortlisted');
});
await check('a draft schedule is not shown: the applicant sees no interview time while the schedule is a draft', async () => {
  const generated = await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } });
  const draftRow = generated.body.rows.find((row) => row.applicationId === 'A01');
  expect(generated.status === 200 && draftRow && draftRow.startTime, 'A01 has no draft time to hide');
  const api = await mine('A01');
  equal(api.interview, { date: null, startTime: null, endTime: null, roomName: null, interviewerName: null }, 'the applicant API');
  const page1 = await detail(page, 'A01');
  expect(!page1.progress.includes(draftRow.startTime) && page1.progress.includes('No interview time yet') && page1.badges.includes('Shortlisted'), `the draft time ${draftRow.startTime} is shown: ${page1.progress}`);
  return `draft time of A01: ${draftRow.startTime}, not shown`;
});
let interviews = {};
await check('after the confirmation each application shows its own interview, as the API gives it', async () => {
  const steps = [];
  steps.push((await apiCall('PUT', '/api/schedule/draft', { json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } })).status);
  steps.push((await apiCall('POST', '/api/campaign/close-applications')).status);
  const confirmed = await apiCall('POST', '/api/schedule/confirm');
  steps.push(confirmed.status);
  equal(steps, [200, 200, 200], `preparation (${JSON.stringify(confirmed.body).slice(0, 300)})`);
  interviews = { A01: (await mine('A01')).interview, A02: (await mine('A02')).interview };
  expect(interviews.A01.startTime && interviews.A02.startTime && interviews.A01.startTime !== interviews.A02.startTime, `interviews: ${JSON.stringify(interviews)}`);
  const texts = await cards(page);
  for (const [i, id] of ['A01', 'A02'].entries()) {
    const x = interviews[id];
    expect(texts[i].includes('Interview scheduled') && texts[i].includes(`${x.startTime}–${x.endTime}, room ${x.roomName}`), `card ${id}: ${texts[i]}`);
    const one = await detail(page, id);
    expect(one.badges.includes('Interview scheduled') && one.text.includes(`${x.startTime}–${x.endTime}, room ${x.roomName}, with ${x.interviewerName}`) && one.text.includes('Not published yet'), `${id}: ${one.text.slice(0, 400)}`);
  }
  return `A01 ${interviews.A01.startTime} ${interviews.A01.roomName} ${interviews.A01.interviewerName}; A02 ${interviews.A02.startTime} ${interviews.A02.roomName} ${interviews.A02.interviewerName}`;
});
await check('final decisions that are recorded and not published are not shown', async () => {
  const results = (await apiCall('GET', '/api/results')).body;
  const decided = [];
  for (const item of results.items) {
    const decision = item.applicationId === 'A02' ? 'fail' : 'pass';
    equal((await apiCall('PUT', `/api/results/${item.applicationId}`, { json: { decision } })).status, 200, `decision for ${item.applicationId}`);
    decided.push(`${item.applicationId} ${decision}`);
  }
  for (const item of results.items) {
    const outcome = await apiCall('PUT', `/api/interviews/${item.applicationId}/outcome`, { json: { outcome: 'completed' } });
    expect([200, 409].includes(outcome.status), `outcome of ${item.applicationId}: ${outcome.status} ${JSON.stringify(outcome.body).slice(0, 200)}`);
  }
  equal([(await mine('A01')).finalResult, (await mine('A02')).finalResult], [{ decision: null, publishedAt: null }, { decision: null, publishedAt: null }], 'the applicant API');
  const texts = await cards(page);
  expect(texts.every((t) => t.includes('Interview scheduled') && t.includes('Not published yet') && !t.includes('Passed') && !t.includes('Not selected')), `cards: ${texts.join(' | ')}`);
  return decided.join(', ');
});
await check('after publication: A01 "Passed" and A02 "Not selected", each on its own application; the result comes first', async () => {
  const published = await apiCall('POST', '/api/results/publish');
  equal(published.status, 200, `publish (${JSON.stringify(published.body).slice(0, 300)})`);
  const texts = await cards(page);
  expect(texts[0].includes('A01') && texts[0].includes('Passed') && texts[1].includes('A02') && texts[1].includes('Not selected'), `cards: ${texts.join(' | ')}`);
  const a01 = await detail(page, 'A01');
  const a02 = await detail(page, 'A02');
  equal([a01.badges.at(-1), a02.badges.at(-1)], ['Passed', 'Not selected'], 'labels');
  expect(a01.text.includes(`${interviews.A01.startTime}–${interviews.A01.endTime}`) && a01.text.includes('Passed. Published'), 'A01 keeps its interview and shows its result');
  expect(a02.text.includes('Not selected. Published'), 'A02 result');
  await page.reload();
  await page.locator('.stage-list').waitFor();
  equal((await page.locator('.page-intro .badge').allInnerTexts()).at(-1), 'Not selected', 'after a reload');
  return atThreeWidths(page, 'c6 published result');
});
await check('the CV of the applicant\'s own application still opens after publication', async () => {
  await page.locator('.cv-viewer object').waitFor();
  const shown = await page.locator('.cv-viewer object').evaluate(async (object) => (await (await fetch(object.data)).arrayBuffer()).byteLength);
  equal(shown, (await mine('A02')).cvSizeBytes, 'bytes of the PDF shown');
});

say('');
say('Requests that changed something, as the mock logged them (all of them are the preparation by this script):');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c6-later-stages.txt');
