// Optional browser check of C10 (the Interviewer's interviews) with the default fixture: before
// the confirmation, then on a schedule confirmed through the API (A01 and A02 shortlisted, each
// with its own interview). The list, the detail, the CV, the assessment form and the outcome,
// for each of the three interviewers, and the same screens with DEMO_CLOCK=fixed, when the
// interviews have not ended on the server's clock. See README.md beside this file.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  API, APP, REPO, TOKENS, apiCall, atThreeWidths, check, checkBrowserRequests, equal, errorOf, expect, finish, focused,
  mutationLines, newContext, prepareConfirmed, requestLines, say, sentDuring, signIn, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const sha = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const cvHash = (id) => sha(fs.readFileSync(path.join(REPO, `mock/data/cv/${id}-CV.pdf`)));
/** The SHA-256 of the PDF the viewer shows, read from its blob: address in the page. */
const shownCv = (page) => page.locator('.cv-viewer object').evaluate(async (object) => {
  const bytes = new Uint8Array(await (await fetch(object.data)).arrayBuffer());
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return { url: object.data, hash: [...hash].map((b) => b.toString(16).padStart(2, '0')).join('') };
});
/** The cards of My interviews: id, and the badges of each. */
const listOnScreen = (page) => page.locator('.my-application').evaluateAll((list) => list.map((li) => ({
  id: li.querySelector('h2 a').textContent.split(' · ')[0],
  badges: [...li.querySelectorAll('.badge')].map((b) => b.textContent),
  text: li.innerText,
})));
const headerBadges = (page) => page.locator('.page-intro .badge').allInnerTexts();
const mainText = (page) => page.locator('main').innerText();
async function openList(page) {
  await page.goto(`${APP}/interviewer/interviews`);
  await page.locator('.my-application, .state-empty, .state-error').first().waitFor();
}
async function openDetail(page, id) {
  await page.goto(`${APP}/interviewer/interviews/${id}`);
  await page.locator('#outcome-title, .state-empty, .state-error').first().waitFor();
}
/** Submit Assessment, then the dialog's Submit Assessment; what was sent and the status of the answer. */
async function submitted(page, id, { twice = false } = {}) {
  await button(page, 'Submit Assessment').click();
  await page.locator('dialog[open]').waitFor();
  const dialog = await page.locator('dialog[open]').innerText();
  let status = null;
  const sent = await sentDuring(page, async () => {
    const answered = page.waitForResponse((r) => new URL(r.url()).pathname === `/api/interviews/${id}/assessment`);
    if (twice) await inDialog(page, 'Submit Assessment').evaluate((b) => { b.click(); b.click(); });
    else await inDialog(page, 'Submit Assessment').click();
    status = (await answered).status();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
    await page.waitForTimeout(300);
  });
  return { sent, status, dialog };
}
/** A raw request for a file, so its status and size can be read whatever the content type. */
async function fileStatus(url, token) {
  const response = await fetch(API + url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  const body = Buffer.from(await response.arrayBuffer());
  return { status: response.status, type: response.headers.get('content-type'), bytes: body.length, json: response.headers.get('content-type').includes('json') ? JSON.parse(body.toString('utf8')) : null };
}

say(`C10 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();

say('');
say('Before the schedule is confirmed (the fixture has a draft schedule)');
const content = await signedInPage('int-content', '/interviewer/interviews');
await check('My interviews says the schedule is not confirmed yet and lists nothing (the API: scheduleConfirmedAt null, items [])', async () => {
  await content.page.locator('.state-empty').waitFor();
  equal([await content.page.locator('h1').innerText(), await content.page.locator('.state-empty .state-title').innerText(), await content.page.locator('.my-application').count()],
    ['My interviews', 'The interview schedule is not confirmed yet', 0], 'the screen');
  equal((await apiCall('GET', '/api/interviews', { token: TOKENS['int-content'] })).body, { scheduleConfirmedAt: null, items: [] }, 'the API');
  return atThreeWidths(content.page, 'c10 before confirmation');
});
await check('an application of the draft schedule (A04, drafted with Phạm Quang Huy): no interview detail and no CV request; the API refuses its CV', async () => {
  const sent = await sentDuring(content.page, () => openDetail(content.page, 'A04'));
  equal([await content.page.locator('h1').innerText(), await content.page.locator('.state-empty .state-title').innerText()], ['Interview not found', 'There is no confirmed interview for A04'], 'the screen');
  expect(!kinds(sent).some((k) => k.endsWith('/cv')), `a CV was requested: ${kinds(sent)}`);
  const cv = await fileStatus('/api/applications/A04/cv', TOKENS['int-content']);
  equal([cv.status, cv.json.error.message], [403, 'You can open a CV only for an interview assigned to you in the confirmed schedule.'], 'the API');
  return kinds(sent).join(', ');
});

say('');
say('Preparation through the API (not a browser walkthrough of C7 to C9): an internal note on A01, then the confirmed schedule');
const note = await apiCall('PATCH', '/api/applications/A01', { json: { internalNote: 'Executive only: strong portfolio, check the references.' } });
const steps = await prepareConfirmed();
const assigned = {};
for (const name of ['int-content', 'int-comms', 'int-design']) assigned[name] = (await apiCall('GET', '/api/interviews', { token: TOKENS[name] })).body.items;
await check('preparation: the note saved, A01 and A02 shortlisted, a draft generated, A06 assigned, applications closed, the schedule confirmed', async () => {
  equal([note.status, steps], [200, [200, 200, 200, 200, 200, 200]], 'statuses');
  return Object.entries(assigned).map(([name, items]) => `${name}: ${items.map((i) => `${i.applicationId} ${i.startTime} ${i.roomName}`).join(', ')}`).join('; ');
});

say('');
say('Interviewer checks');
const comms = await signedInPage('int-comms', '/interviewer/interviews');
const design = await signedInPage('int-design', '/interviewer/interviews');
await check('1 each Interviewer sees only their own interviews, in the API\'s order, with the facts, the outcome and the assessment state', async () => {
  const seen = {};
  for (const [name, session] of [['int-content', content], ['int-comms', comms], ['int-design', design]]) {
    await openList(session.page);
    const cards = await listOnScreen(session.page);
    const api = assigned[name];
    equal(cards.map((c) => c.id), api.map((i) => i.applicationId), `${name}: the ids`);
    for (const [i, card] of cards.entries()) {
      const x = api[i];
      for (const part of [x.studentId, x.positionTitle, 'Tue, 24 Nov 2026', `${x.startTime}–${x.endTime}`, x.roomName]) expect(card.text.includes(part), `${name} ${x.applicationId}: "${part}" missing`);
      equal(card.badges, ['Outcome pending', 'No assessment yet'], `${name} ${x.applicationId}: badges`);
    }
    seen[name] = cards.map((c) => c.id);
  }
  const all = Object.values(seen).flat().sort();
  equal(all, ['A01', 'A02', 'A03', 'A04', 'A05', 'A06'], 'every confirmed interview once, with one interviewer');
  expect(seen['int-content'].includes('A01') && seen['int-comms'].includes('A02'), 'A01 and A02 of Student A are separate interviews of separate interviewers');
  await openList(content.page);
  return `${JSON.stringify(seen)}${await atThreeWidths(content.page, 'c10 my interviews')}`;
});
await check('2 the detail by its link, a reload, Back and Forward, a direct address; the facts are the API\'s', async () => {
  const p = content.page;
  await p.getByRole('link', { name: 'A01 · Nguyễn Trần Bảo Anh' }).click();
  await p.locator('#outcome-title').waitFor();
  const api = (await apiCall('GET', '/api/interviews/A01', { token: TOKENS['int-content'] })).body;
  const facts = async () => [new URL(p.url()).pathname, await p.locator('h1').innerText(), await p.locator('.page-intro .eyebrow').textContent(), await p.title()];
  const expected = ['/interviewer/interviews/A01', api.applicantName, 'Interview A01 · Content Writer', 'Interview A01 | ClubFlow'];
  equal(await facts(), expected, 'after the link');
  const text = await mainText(p);
  for (const part of [api.studentId, api.faculty, 'Tue, 24 Nov 2026', `${api.startTime}–${api.endTime}`, api.roomName, api.interviewerName, api.motivation, api.cvFileName]) expect(text.includes(part), `"${part}" missing`);
  await p.reload();
  await p.locator('#outcome-title').waitFor();
  equal(await facts(), expected, 'after a reload');
  await p.goBack();
  await p.locator('.my-application').first().waitFor();
  equal([new URL(p.url()).pathname, await p.locator('h1').innerText()], ['/interviewer/interviews', 'My interviews'], 'after Back');
  await p.goForward();
  await p.locator('#outcome-title').waitFor();
  equal(await facts(), expected, 'after Forward');
  const other = await content.context.newPage();
  await openDetail(other, 'A04');
  equal([await other.locator('h1').innerText(), await other.title()], ['Lê Hoàng Gia Bảo', 'Interview A04 | ClubFlow'], 'a direct address in a new tab');
  await other.close();
});
await check('2 privacy: no e-mail, phone, internal note or final decision on the interviewer\'s screen or in its API answer', async () => {
  const decided = await apiCall('PUT', '/api/results/A01', { json: { decision: 'pass' } }); // recorded by the Executive, not published
  await openDetail(content.page, 'A01');
  const text = await mainText(content.page);
  for (const hidden of ['studenta@clubflow.test', '0901234501', 'Executive only', 'Final decision', 'Passed']) expect(!text.includes(hidden), `"${hidden}" is shown`);
  expect(!/\bPass\b/.test(text), 'a decision Pass is shown');
  const api = (await apiCall('GET', '/api/interviews/A01', { token: TOKENS['int-content'] })).body;
  equal([decided.status, ['email', 'phone', 'internalNote', 'decision', 'screening'].filter((key) => key in api)], [200, []], 'the API answer');
});
await check('3 another Interviewer\'s interview is refused (403) and its CV is not requested; an unknown one is not found (404)', async () => {
  const p = content.page;
  const sent = await sentDuring(p, () => openDetail(p, 'A02'));
  equal([await p.locator('h1').innerText(), await p.locator('.state-empty .state-title').innerText(), await p.title()],
    ['This interview is not yours', 'Application A02 is interviewed by someone else', 'Interview | ClubFlow'], 'the screen');
  expect(!kinds(sent).some((k) => k.endsWith('/cv')), `a CV was requested: ${kinds(sent)}`);
  const api = await apiCall('GET', '/api/interviews/A02', { token: TOKENS['int-content'] });
  equal([api.status, api.body.error.message], [403, 'This interview is assigned to another interviewer.'], 'the API');
  const shots = await atThreeWidths(p, 'c10 interview of another interviewer');
  await openDetail(p, 'A99');
  equal([await p.locator('h1').innerText(), await p.locator('.state-empty .state-title').innerText()], ['Interview not found', 'There is no confirmed interview for A99'], 'A99');
  expect(await p.getByRole('link', { name: 'All my interviews' }).isVisible(), 'the way back');
  return `${kinds(sent).join(', ')}${shots}`;
});
await check('4 the assigned CV is fetched with the Bearer token and shown from memory; Download CV saves the real file', async () => {
  const p = content.page;
  const sent = await sentDuring(p, async () => {
    await openDetail(p, 'A01');
    await p.locator('.cv-viewer object').waitFor();
  });
  const cv = sent.find((r) => r.path === '/api/applications/A01/cv');
  expect(cv && cv.authorization === `Bearer ${TOKENS['int-content']}`, `the CV request: ${JSON.stringify(cv)}`);
  const shown = await shownCv(p);
  equal([shown.url.startsWith(`blob:${APP}/`), shown.hash], [true, cvHash('A01')], 'the PDF shown');
  const [download] = await Promise.all([p.waitForEvent('download'), button(p, 'Download CV').click()]);
  equal([download.suggestedFilename(), sha(fs.readFileSync(await download.path()))], ['A01-CV.pdf', cvHash('A01')], 'the download');
  equal((await fileStatus('/api/applications/A01/cv', null)).status, 401, 'the CV address without the token');
});
await check('4 switching from A01 to A04 shows A04\'s CV only and frees the address of A01\'s', async () => {
  const p = content.page;
  const first = await shownCv(p);
  await p.getByRole('link', { name: 'All my interviews' }).click();
  await p.getByRole('link', { name: 'A04 · Lê Hoàng Gia Bảo' }).click();
  await p.locator('.cv-viewer[data-application="A04"] object').waitFor();
  const second = await shownCv(p);
  const freed = await p.evaluate(async (url) => fetch(url).then(() => 'still readable', () => 'freed'), first.url);
  equal([second.hash, freed], [cvHash('A04'), 'freed'], 'A04 shown, A01 freed');
});
await check('5 another Interviewer\'s CV is refused by the API (403); its own interviewer gets it', async () => {
  const refused = await fileStatus('/api/applications/A02/cv', TOKENS['int-content']);
  const own = await fileStatus('/api/applications/A02/cv', TOKENS['int-comms']);
  equal([refused.status, refused.json.error.message, own.status, own.type], [403, 'You can open a CV only for an interview assigned to you in the confirmed schedule.', 200, 'application/pdf'], 'statuses');
});
await check('6 an assessment without its written part is refused before sending: the message on the field, focus there, nothing sent', async () => {
  const p = content.page;
  await openDetail(p, 'A01');
  const sent = await sentDuring(p, async () => {
    await button(p, 'Submit Assessment').click();
    await p.locator('#comments-error').waitFor();
    await p.waitForTimeout(300);
  });
  equal([kinds(sent), await errorOf(p, 'comments'), await focused(p), await p.locator('dialog[open]').count()], [[], 'Write the assessment.', 'comments', 0], 'refused locally');
  expect((await p.locator('.assessment-form [data-message]').innerText()).includes('Nothing was sent'), 'the form says nothing was sent');
  await p.locator('#comments').fill('    ');
  equal(await errorOf(p, 'comments'), 'Write the assessment.', 'spaces only');
  return atThreeWidths(p, 'c10 assessment refused');
});
await check('9 invalid scores are refused before sending, the values kept; the API refuses such a score with the same words', async () => {
  const p = content.page;
  await p.locator('#comments').fill('Clear writing samples and thoughtful answers about editing for a student audience.');
  await p.locator('#positionFitScore').fill('0');
  await p.locator('#communicationScore').fill('6');
  await p.locator('#motivationScore').fill('2.5');
  const sent = await sentDuring(p, async () => {
    await button(p, 'Submit Assessment').click();
    await p.locator('#positionFitScore-error').waitFor();
    await p.waitForTimeout(300);
  });
  const message = 'A score must be a whole number from 1 to 5, or left empty.';
  equal([kinds(sent), await errorOf(p, 'positionFitScore'), await errorOf(p, 'communicationScore'), await errorOf(p, 'motivationScore'), await errorOf(p, 'comments')],
    [[], message, message, message, null], 'refused locally');
  equal([await p.locator('#positionFitScore').inputValue(), await p.locator('#communicationScore').inputValue(), await p.locator('#motivationScore').inputValue(), await focused(p)], ['0', '6', '2.5', 'positionFitScore'], 'values and focus');
  const direct = await apiCall('POST', '/api/interviews/A01/assessment', { token: TOKENS['int-content'], json: { comments: 'Direct check.', positionFitScore: 7 } });
  equal([direct.status, direct.body.error.fields], [400, [{ field: 'positionFitScore', message }]], 'the API (direct request)');
});
let a01Assessment = null;
await check('8 and 10 a full assessment (scores and a recommendation) is accepted; two presses of the dialog\'s Submit Assessment send one request', async () => {
  const p = content.page;
  await p.locator('#positionFitScore').fill('5');
  await p.locator('#communicationScore').fill('4');
  await p.locator('#motivationScore').fill('5');
  await p.locator('#recommendation-pass').check();
  const result = await submitted(p, 'A01', { twice: true });
  expect(result.dialog.includes('Only one assessment can be submitted') && result.dialog.includes('Scores given: Position fit 5, Communication 4, Motivation 5. Recommends pass.'), `the dialog: ${result.dialog}`);
  equal([kinds(result.sent), result.status], [['POST /api/interviews/A01/assessment'], 201], 'one request');
  equal(result.sent[0].body, { comments: 'Clear writing samples and thoughtful answers about editing for a student audience.', positionFitScore: 5, communicationScore: 4, motivationScore: 5, recommendation: 'pass' }, 'the body');
  equal(requestLines().filter((l) => l.startsWith('POST /api/interviews/A01/assessment')), ['POST /api/interviews/A01/assessment 400', 'POST /api/interviews/A01/assessment 201'], 'what the mock received for A01 (the 400 is the direct request of check 9)');
  await p.getByText('Assessment submitted', { exact: true }).first().waitFor();
  a01Assessment = (await apiCall('GET', '/api/interviews/A01', { token: TOKENS['int-content'] })).body.assessment;
  const view = await p.locator('.assessment-view').innerText();
  for (const part of ['5 of 5', '4 of 5', 'Recommends pass', 'Recommendation (advice only)', a01Assessment.comments]) expect(view.includes(part), `"${part}" missing from the assessment`);
  equal(await focused(p), 'interview-message', 'focus on what happened');
});
await check('11 the submission set the outcome to Completed, on the detail, in the list and in the API', async () => {
  const p = content.page;
  equal([await headerBadges(p), (await apiCall('GET', '/api/interviews/A01', { token: TOKENS['int-content'] })).body.outcome], [['Completed', 'Assessment submitted'], 'completed'], 'detail and API');
  await openList(p);
  equal((await listOnScreen(p)).find((c) => c.id === 'A01').badges, ['Completed', 'Assessment submitted'], 'the list');
});
await check('12 the assessment cannot be edited: no form, after a reload too; nothing more can be recorded; the API refuses a second one', async () => {
  const p = content.page;
  await openDetail(p, 'A01');
  const offered = async () => [await p.locator('#comments').count(), await button(p, 'Submit Assessment').count(), await button(p, 'Mark A01 as no-show').count(), await button(p, 'Mark A01 completed').count()];
  equal(await offered(), [0, 0, 0, 0], 'nothing to submit or record');
  const text = await mainText(p);
  expect(text.includes('An assessment cannot be edited.') && text.includes('nothing more to record'), 'the screen says why');
  await p.reload();
  await p.locator('#outcome-title').waitFor();
  equal(await offered(), [0, 0, 0, 0], 'after a reload');
  const second = await apiCall('POST', '/api/interviews/A01/assessment', { token: TOKENS['int-content'], json: { comments: 'A second opinion.' } });
  equal([second.status, second.body.error.code], [409, 'ASSESSMENT_EXISTS'], 'the API');
  return atThreeWidths(p, 'c10 assessment submitted');
});
await check('7 an assessment with the written part only is accepted (A04): scores and recommendation are sent as null, never 0, and shown as not given', async () => {
  const p = content.page;
  await openDetail(p, 'A04');
  await p.locator('#comments').fill('Good research habits and a calm interview. Needs guidance on shorter formats.');
  const result = await submitted(p, 'A04');
  expect(result.dialog.includes('No score given.') && result.dialog.includes('No recommendation.'), `the dialog: ${result.dialog}`);
  equal([kinds(result.sent), result.status, result.sent[0].body], [['POST /api/interviews/A04/assessment'], 201,
    { comments: 'Good research habits and a calm interview. Needs guidance on shorter formats.', positionFitScore: null, communicationScore: null, motivationScore: null, recommendation: null }], 'the request');
  await p.locator('.assessment-view').waitFor();
  const view = await p.locator('.assessment-view').innerText();
  expect(view.split('Not given').length - 1 === 3 && view.includes('No recommendation given') && !view.includes('0 of 5'), `the assessment: ${view}`);
  equal(await headerBadges(p), ['Completed', 'Assessment submitted'], 'outcome');
});
let staleA05 = null;
await check('13 a No-show is recorded with a note after a question (A05, Vũ Thanh Trúc); the API\'s answer is shown', async () => {
  const p = design.page;
  await openDetail(p, 'A05');
  staleA05 = await design.context.newPage(); // the same interview, opened before the no-show (used in check 14)
  await openDetail(staleA05, 'A05');
  await p.locator('#outcome-note-A05').fill('Did not attend and did not answer the reminder call.');
  await button(p, 'Mark A05 as no-show').click();
  const dialog = await p.locator('dialog[open]').innerText();
  expect(dialog.includes('Record A05 as a no-show?') && dialog.includes('takes no assessment'), `the dialog: ${dialog}`);
  const sent = await sentDuring(p, async () => {
    await inDialog(p, 'Record no-show').click();
    await p.getByText('Outcome of A05 recorded: No-show').waitFor();
  });
  equal([kinds(sent), sent[0].body], [['PUT /api/interviews/A05/outcome'], { outcome: 'no_show', note: 'Did not attend and did not answer the reminder call.' }], 'the request');
  const text = await mainText(p);
  equal([await headerBadges(p), text.includes('Note: Did not attend and did not answer the reminder call.'), await focused(p)], [['No-show', 'No assessment: absent'], true, 'outcome-message-A05'], 'the screen');
  return atThreeWidths(p, 'c10 no-show recorded');
});
await check('14 a No-show takes no assessment: no form here; a tab opened before the no-show is refused with APPLICANT_ABSENT, its text kept, and can load the current state', async () => {
  const p = design.page;
  expect((await p.locator('#comments').count()) === 0 && (await mainText(p)).includes('The applicant is recorded as absent, so this interview takes no assessment.'), 'the form is still offered');
  const s = staleA05;
  await s.locator('#comments').fill('Written in a tab opened before the no-show.');
  const result = await submitted(s, 'A05');
  equal([kinds(result.sent), result.status], [['POST /api/interviews/A05/assessment'], 409], 'refused');
  await s.getByText('The assessment was not submitted', { exact: true }).waitFor();
  const alert = await s.locator('.assessment-form [data-message]').innerText();
  expect(alert.includes('The applicant is recorded as absent, so this interview takes no assessment.') && alert.includes('can no longer be submitted from here'), `the message: ${alert}`);
  equal([await s.locator('#comments').inputValue(), await s.locator('#comments').isDisabled(), await button(s, 'Submit Assessment').count()], ['Written in a tab opened before the no-show.', true, 0], 'kept, closed');
  const shots = await atThreeWidths(s, 'c10 stale assessment refused');
  await button(s, 'Load the current state').click();
  await s.waitForFunction(() => !document.querySelector('#comments') && document.querySelector('#outcome-title'));
  equal([await headerBadges(s), await s.locator('#comments').count()], [['No-show', 'No assessment: absent'], 0], 'after loading the current state');
  const direct = await apiCall('POST', '/api/interviews/A05/assessment', { token: TOKENS['int-design'], json: { comments: 'Did not attend.' } });
  equal([direct.status, direct.body.error.code], [409, 'APPLICANT_ABSENT'], 'the API');
  await s.close();
  return shots;
});
await check('the outcome changes both ways before publication, each change asked first: No-show to Completed (the form comes back), then No-show again', async () => {
  const p = design.page;
  await button(p, 'Mark A05 completed').click();
  const dialog = await p.locator('dialog[open]').innerText();
  expect(dialog.includes('Record the interview of A05 as completed?') && dialog.includes('This replaces the outcome No-show.') && dialog.includes('does not create an assessment'), `the dialog: ${dialog}`);
  await inDialog(p, 'Record completed').click();
  await p.getByText('Outcome of A05 recorded: Completed').waitFor();
  equal([await headerBadges(p), await p.locator('#comments').count()], [['Completed', 'No assessment yet'], 1], 'completed, the form is offered');
  await button(p, 'Mark A05 as no-show').click();
  expect((await p.locator('dialog[open]').innerText()).includes('This replaces the outcome Completed.'), 'the second question');
  await inDialog(p, 'Record no-show').click();
  await p.getByText('Outcome of A05 recorded: No-show').waitFor();
  equal([await headerBadges(p), await p.locator('#comments').count(), (await apiCall('GET', '/api/interviews/A05', { token: TOKENS['int-design'] })).body.outcome], [['No-show', 'No assessment: absent'], 0, 'no_show'], 'no-show again');
});
await check('15 Completed without an assessment stays open for one (A03): Mark completed is not asked from Outcome pending, the form stays, an assessment is accepted', async () => {
  const p = design.page;
  await openDetail(p, 'A03');
  const sent = await sentDuring(p, async () => {
    await button(p, 'Mark A03 completed').click();
    await p.getByText('Outcome of A03 recorded: Completed').waitFor();
  });
  equal([kinds(sent), sent[0].body, await p.locator('dialog[open]').count()], [['PUT /api/interviews/A03/outcome'], { outcome: 'completed', note: null }, 0], 'recorded without a question, no note sent as null');
  equal([await headerBadges(p), await p.locator('#comments').count(), (await apiCall('GET', '/api/interviews/A03', { token: TOKENS['int-design'] })).body.assessment.submittedAt], [['Completed', 'No assessment yet'], 1, null], 'completed, no assessment created, the form offered');
  await p.locator('#comments').fill('Strong typography; the photography samples were thin.');
  await p.locator('#communicationScore').fill('3');
  const result = await submitted(p, 'A03');
  equal([result.status, result.sent[0].body], [201, { comments: 'Strong typography; the photography samples were thin.', positionFitScore: null, communicationScore: 3, motivationScore: null, recommendation: null }], 'the assessment');
  equal(await headerBadges(p), ['Completed', 'Assessment submitted'], 'after it');
});
await check('the outcome note is limited to 300 characters before anything is sent; the API keeps the same limit', async () => {
  const p = comms.page;
  await openDetail(p, 'A06');
  const shots = await atThreeWidths(p, 'c10 interview with the form');
  await p.locator('#outcome-note-A06').fill('x'.repeat(301));
  const sent = await sentDuring(p, async () => {
    await button(p, 'Mark A06 completed').click();
    await p.waitForTimeout(400);
  });
  equal([kinds(sent), await errorOf(p, 'outcome-note-A06'), await focused(p), await p.locator('dialog[open]').count()], [[], 'The note must be at most 300 characters (now 301).', 'outcome-note-A06', 0], 'refused locally');
  const direct = await apiCall('PUT', '/api/interviews/A06/outcome', { token: TOKENS['int-comms'], json: { outcome: 'completed', note: 'x'.repeat(301) } });
  equal([direct.status, direct.body.error.fields], [400, [{ field: 'note', message: 'The note must be text of at most 300 characters.' }]], 'the API (direct request)');
  return shots;
});
await check('role guards: an Interviewer opening Final Results or Notifications is turned away without a request for their data; the address and the session stay', async () => {
  const p = content.page;
  for (const target of ['/executive/results', '/applicant/notifications']) {
    const sent = await sentDuring(p, async () => {
      await p.goto(APP + target);
      await p.getByText('This screen is not available to your account').waitFor();
      await p.waitForTimeout(300);
    });
    expect(!kinds(sent).some((k) => k.startsWith('GET /api/results') || k.startsWith('GET /api/notifications')), `${target}: ${kinds(sent)}`);
    equal([new URL(p.url()).pathname, await p.locator('h1').count()], [target, 1], target);
  }
});
await check('the interviewer screens use only the interviewer endpoints, each request with the Bearer token of its account', async () => {
  const allowed = ['POST /api/auth/login', 'GET /api/auth/me', 'GET /api/interviews', 'GET /api/campaign'];
  for (const id of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A99']) allowed.push(`GET /api/interviews/${id}`, `GET /api/applications/${id}/cv`, `POST /api/interviews/${id}/assessment`, `PUT /api/interviews/${id}/outcome`);
  return checkBrowserRequests(allowed, null);
});
for (const session of [content, comms, design]) await session.context.close();

say('');
say('DEMO_CLOCK=fixed: the server\'s clock stays on 12 Nov 2026, before the interviews of 24 Nov (the mock restarted, the schedule confirmed again through the API)');
await startMock({ DEMO_CLOCK: 'fixed' });
const fixedSteps = await prepareConfirmed();
await check('preparation with the fixed clock', async () => equal(fixedSteps, [200, 200, 200, 200, 200, 200], 'statuses'));
await check('interviews that have not ended: "Not ended yet", no assessment form and no outcome action, although the browser\'s clock is set after them', async () => {
  const context = await newContext();
  const p = await context.newPage();
  await p.clock.setFixedTime(new Date('2026-11-26T10:00:00+07:00')); // the browser's clock, two days after the interviews
  await signIn(p, 'int-content', `/login?returnTo=${encodeURIComponent('/interviewer/interviews')}`);
  await p.locator('.my-application').first().waitFor();
  const cards = await listOnScreen(p);
  equal(cards.map((c) => [c.id, c.badges]), [['A01', ['Outcome pending', 'No assessment yet', 'Not ended yet']], ['A04', ['Outcome pending', 'No assessment yet', 'Not ended yet']]], 'the list');
  await openDetail(p, 'A01');
  equal([await p.locator('#comments').count(), await button(p, 'Mark A01 completed').count(), await button(p, 'Mark A01 as no-show').count()], [0, 0, 0], 'nothing offered');
  const text = await mainText(p);
  expect(text.includes('The interview has not ended yet on the server\'s clock. The assessment form opens after it ends (Tue, 24 Nov 2026, 09:20).')
    && text.includes('The outcome can be recorded after the interview ends (Tue, 24 Nov 2026, 09:20).'), 'the reasons are not shown');
  equal((await apiCall('GET', '/api/interviews/A01', { token: TOKENS['int-content'] })).body.finished, false, 'the API');
  const shots = await atThreeWidths(p, 'c10 interview not ended');
  await context.close();
  return shots;
});
await check('the real INTERVIEW_NOT_FINISHED answers, through the API: the assessment and the outcome, for the Interviewer and the Executive', async () => {
  const assessment = await apiCall('POST', '/api/interviews/A01/assessment', { token: TOKENS['int-content'], json: { comments: 'Too early.' } });
  const outcome = await apiCall('PUT', '/api/interviews/A01/outcome', { token: TOKENS['int-content'], json: { outcome: 'completed' } });
  const byExecutive = await apiCall('PUT', '/api/interviews/A01/outcome', { json: { outcome: 'no_show' } });
  const message = 'The interview of A01 ends at 2026-11-24T09:20:00+07:00. Its assessment or outcome can be recorded after that.';
  equal([assessment.status, assessment.body.error.code, assessment.body.error.message, outcome.status, outcome.body.error.code, byExecutive.status, byExecutive.body.error.code],
    [409, 'INTERVIEW_NOT_FINISHED', message, 409, 'INTERVIEW_NOT_FINISHED', 409, 'INTERVIEW_NOT_FINISHED'], 'answers');
});
await check('Final Results with the fixed clock: a decision is allowed before the interview ends, its outcome is not offered', async () => {
  const { context, page } = await signedInPage('exec', '/executive/results');
  await page.locator('#results-title').waitFor();
  const card = page.locator('#result-A01');
  expect((await card.innerText()).includes('The interview has not ended yet on the server\'s clock, so its outcome cannot be recorded yet. A final decision can be.'), 'the reason');
  equal([await button(page, 'Mark A01 completed').count(), await card.locator('dd').nth(4).innerText()], [0, 'Not yet'], 'no outcome action');
  const sent = await sentDuring(page, async () => {
    await page.getByRole('button', { name: 'Record Pass for A01' }).click();
    await page.getByText('Decision recorded for A01: Pass').waitFor();
    await page.waitForTimeout(300);
  });
  equal([kinds(sent), sent[0].body], [['PUT /api/results/A01', 'GET /api/results'], { decision: 'pass' }], 'the decision, then the results read again');
  equal(await button(page, 'Publish Results').isDisabled(), true, 'publication still blocked (outcomes pending)');
  const shots = await atThreeWidths(page, 'c11 results before the interviews end');
  await context.close();
  return shots;
});

say('');
say('Requests that changed something in the last mock run, as it logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c10-interviews.txt');
