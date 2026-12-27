// PA#6, the final end-to-end check: the whole main flow, F1 to F11, through the screens only,
// on the real back end, from a fresh PA6 demonstration dataset. It adds to main-flow.mjs (kept as
// it is) what that walk leaves out: the preview before the publication, the visitor, the ids of
// the two applications read from the screen instead of written into the script, the internal
// note, a reload at every key point, the read-only state, the notifications and their links, and
// a comparison with the back end at the end.
//
// Rules of this script:
//  - every person has a browser context of their own and signs in through the login form;
//  - every change is made by pressing the app's own links, buttons and forms. The script itself
//    sends nothing that changes data: stage.read() is a GET, used to compare;
//  - no answer is mocked, no request is cut, the database is never written to directly, and the
//    clock of the computer is not touched. The demo clock is the server's own (DEMO_NOW,
//    DEMO_CLOCK=step); the script says when it moves.
//
// Pictures of the milestones go to OUT_DIR when one is named.
import { openStage, scheduleRows } from './stage.mjs';

const started = Date.now();
const stage = await openStage({ clock: 'step', dataset: 'pa6' });
const { lib, pa6, APP, read, answers, person, signInHere, settled, addressOf, button, inDialog, nav, changes, picture } = stage;
const { check, equal, expect, say, sentDuring, fileOf, makePdf } = lib;

const mainText = (page) => page.locator('main').innerText();
const reviewSettled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy');
});
async function reloaded(page, ready) {
  await page.reload();
  await page.locator(ready).first().waitFor();
  await settled(page);
}
const clockOf = async () => (await read('/api/campaign', null)).body; // public: applicationState and closesAt follow the server's clock

say('PA#6 final end-to-end flow, F1 to F11, through the screens. Real back end: Express (server/src/start.js) on PostgreSQL, in a schema of this run.');
say(`App: ${APP} (client/dist behind vite preview). Every network address except localhost is blocked. Started ${new Date(started).toISOString()}`);
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);
say('');

await stage.run('final-flow.txt', async () => {
  const visitor = await person('visitor');
  const exec = await person('exec');
  const student = await person('studentA');
  const content = await person('int-content');
  const comms = await person('int-comms');
  let first = null; // the id of the Content Writer application, read from the screen in FINAL-05
  let second = null; // the id of the Communications Officer application

  await check('FINAL-01 the starting point: a fresh PA6 dataset with nothing published, no application and no schedule; the demo clock stands on 12 Nov 2026 09:00; the Executive and the two interviewers sign in, each in a window of their own', async () => {
    equal([(await read('/api/campaign', null)).status, (await read('/api/applications')).body.items, (await read('/api/schedule')).body.state, (await read('/api/results')).body.items],
      [404, [], 'none', []], 'the API before the flow: the two applications of the example do not exist');
    expect(/Demo clock starts at 2026-11-12T09:00:00\+07:00 \(DEMO_CLOCK=step\)/.test(pa6.seedOutput), `the seed did not report the demo clock: ${pa6.seedOutput}`);
    await visitor.goto(`${APP}/`);
    await visitor.getByText('No campaign has been published yet').waitFor();
    for (const [page, who, home] of [[exec, 'exec', '/executive'], [content, 'int-content', '/interviewer'], [comms, 'int-comms', '/interviewer']]) {
      await page.goto(`${APP}/login`);
      await signInHere(page, who);
      equal(addressOf(page), home, `the home of ${who}`);
    }
  });

  await check('FINAL-02 (F3) the Executive previews the prepared campaign, which sends nothing, then publishes it with one request; after a reload Manage campaign shows the published campaign', async () => {
    await nav(exec, 'Manage campaign').click();
    await exec.locator('#name').waitFor();
    const name = await exec.locator('#name').inputValue();
    const previewed = await sentDuring(exec, async () => {
      await button(exec, 'Preview Campaign').click();
      await exec.getByText('Preview of unpublished form content').waitFor();
    });
    equal(changes(previewed), [], 'requests of the preview');
    const preview = await mainText(exec);
    for (const part of [name, 'Content Writer', 'Communications Officer']) expect(preview.includes(part), `the preview lacks "${part}"`);
    equal((await read('/api/campaign', null)).status, 404, 'still nothing public after the preview');
    await exec.getByRole('button', { name: 'Back to editing' }).first().click();
    await exec.locator('#name').waitFor();
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Publish Campaign').click();
      await exec.getByText('Campaign published').waitFor();
    });
    equal(changes(sent), ['POST /api/campaign/publish'], 'requests of the publication');
    await reloaded(exec, '#name');
    const campaign = (await read('/api/campaign', null)).body;
    equal([campaign.name, campaign.applicationState, await exec.locator('#name').inputValue()], [name, 'open', name], 'the published campaign');
    await picture(exec, 'final-02-campaign-published');
  });

  await check('FINAL-03 (F1) the visitor, who is not signed in, opens the public page: the campaign and its four positions are there, and Apply asks to sign in first', async () => {
    await visitor.reload();
    await visitor.locator('li.position').first().waitFor();
    const campaign = (await read('/api/campaign', null)).body;
    equal([await visitor.locator('h1').innerText(), await visitor.locator('li.position').count(), await visitor.locator('.account-name').count()], [campaign.name, 4, 0], 'the public page');
    await visitor.locator('li.position', { has: visitor.locator('#position-pos-content') }).getByRole('link', { name: 'Apply' }).click();
    await visitor.getByLabel('E-mail').waitFor();
    expect(addressOf(visitor).startsWith('/login'), `Apply led the visitor to ${addressOf(visitor)}`);
    await picture(visitor, 'final-03-visitor-is-asked-to-sign-in', { fullPage: false });
  });

  await check('FINAL-04 (F4) the Executive assigns an interviewer to each of the two positions in Interview setup and saves; a reload shows the saved setup: 20 minutes, rooms A101 and B203', async () => {
    await nav(exec, 'Interview setup').click();
    await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
    await exec.locator('#interviewers-0-positionIds-pos-comms').check(); // Trương Mỹ Duyên
    await exec.locator('#interviewers-1-positionIds-pos-content').check(); // Phạm Quang Huy
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Save Changes').click();
      await exec.getByText('Interview setup saved').waitFor();
    });
    equal(changes(sent), ['PUT /api/interview-setup'], 'requests');
    await reloaded(exec, '#interviewers-0-positionIds-pos-comms');
    const setup = (await read('/api/interview-setup')).body;
    equal([setup.interviewers.map((i) => [i.fullName, i.positionIds]), setup.slotMinutes, setup.rooms.filter((r) => r.selected).map((r) => r.name),
      await exec.locator('#interviewers-0-positionIds-pos-comms').isChecked(), await exec.locator('#interviewers-1-positionIds-pos-content').isChecked()],
    [[['Trương Mỹ Duyên', ['pos-comms']], ['Phạm Quang Huy', ['pos-content']], ['Vũ Thanh Trúc', []]], 20, ['A101', 'B203'], true, true], 'the stored setup');
  });

  await check('FINAL-05 (F2, F5, F6) the applicant signs in through Apply and submits two applications, each with a synthetic PDF CV and the same three windows: two applications are created now; their ids are read from the screen', async () => {
    const applyFor = async (positionId, fileName, motivation) => {
      await student.goto(`${APP}/`);
      await student.locator('li.position').first().waitFor();
      await student.locator('li.position', { has: student.locator(`#position-${positionId}`) }).getByRole('link', { name: 'Apply' }).click();
      if (addressOf(student).startsWith('/login')) await signInHere(student, 'studentA'); // the first Apply asks to sign in
      await student.locator('#motivation').waitFor();
      await student.locator('#motivation').fill(motivation);
      for (const id of ['win-1', 'win-2', 'win-3']) await student.locator(`#window-${id}`).check();
      await student.locator('#cv').setInputFiles(fileOf(fileName, makePdf(48 * 1024, `Synthetic CV for ${positionId}, no personal data`)));
      await student.getByText('It is a PDF within the limit').waitFor();
      const sent = await sentDuring(student, async () => {
        await button(student, 'Submit application').click();
        await student.getByText('Application submitted').waitFor();
      });
      equal(changes(sent), ['POST /api/my/applications'], `requests for ${positionId}`);
      const match = /^\/applicant\/applications\/([^/?]+)$/.exec(addressOf(student));
      expect(match, `after submitting, the address is ${addressOf(student)}`);
      expect((await mainText(student)).includes(match[1]), `the screen does not show the id ${match[1]}`);
      return match[1];
    };
    first = await applyFor('pos-content', 'synthetic-cv-content-writer.pdf', 'I write for my faculty newsletter and would like to tell member stories for the club.');
    second = await applyFor('pos-comms', 'synthetic-cv-communications.pdf', 'I answer questions in my class group every day and would like to keep members informed.');
    expect(first !== second, `both applications have the id ${first}`);
    say(`      The two applications created now: ${first} (Content Writer) and ${second} (Communications Officer).`);
    await nav(student, 'My applications').click();
    await student.locator('.my-application').nth(1).waitFor();
    await reloaded(student, '.my-application');
    const cards = await student.locator('.my-application').allInnerTexts();
    expect(cards.length === 2 && cards[0].includes(first) && cards[1].includes(second) && cards.every((c) => c.includes('Submitted')), `My applications after a reload: ${cards.join(' | ')}`);
    const mine = (await read('/api/my/applications', 'studentA')).body.items;
    equal(mine.map((a) => [a.id, a.positionTitle, a.screening.status, a.cvFileName, a.availabilityWindowIds]),
      [[first, 'Content Writer', 'submitted', 'synthetic-cv-content-writer.pdf', ['win-1', 'win-2', 'win-3']], [second, 'Communications Officer', 'submitted', 'synthetic-cv-communications.pdf', ['win-1', 'win-2', 'win-3']]], 'the stored applications');
    await picture(student, 'final-05-two-applications');
  });

  const NOTE = 'Strong samples; ask about the newsletter deadline.';
  await check('FINAL-06 (F7) the Executive opens each application beside the list, reads the CV and the statement, saves an internal note and shortlists both, one by one; after a reload both are shortlisted and the note is still there', async () => {
    await nav(exec, 'Applications').click();
    await exec.locator('.review-row').first().waitFor();
    await reviewSettled(exec);
    equal(await exec.locator('.review-row-id').allInnerTexts(), [first, second], 'the list');
    await exec.locator(`#row-${first}`).click();
    await exec.locator('#internalNote').waitFor();
    await exec.locator('.cv-viewer').getByRole('button', { name: 'Download CV' }).waitFor();
    const drawer = await exec.locator('.drawer').innerText();
    for (const part of ['I write for my faculty newsletter', 'synthetic-cv-content-writer.pdf']) expect(drawer.includes(part), `the drawer of ${first} lacks "${part}"`);
    await exec.locator('#internalNote').fill(NOTE);
    await button(exec, 'Save note').click();
    await exec.getByText('Internal note saved').waitFor();
    const status = async () => (await read('/api/applications')).body.items.map((a) => `${a.id} ${a.screeningStatus}`);
    await button(exec, 'Shortlist Candidate').click();
    await exec.getByText('Application shortlisted').waitFor();
    await reviewSettled(exec);
    equal(await status(), [`${first} shortlisted`, `${second} submitted`], 'after the first decision: only that application changed');
    await exec.locator(`#row-${second}`).click();
    await exec.locator(`.drawer #drawer-title:has-text("Application ${second}")`).waitFor();
    await exec.locator('.cv-viewer').getByRole('button', { name: 'Download CV' }).waitFor();
    expect((await exec.locator('.drawer').innerText()).includes('I answer questions in my class group'), `the statement of ${second} is not in the drawer`);
    await button(exec, 'Shortlist Candidate').click();
    await exec.getByText('Application shortlisted').waitFor();
    await reviewSettled(exec);
    await exec.goto(`${APP}/executive/applications/${first}`);
    await exec.locator('#internalNote').waitFor();
    await reviewSettled(exec);
    equal([await status(), await exec.locator('#internalNote').inputValue(), (await read(`/api/applications/${first}`)).body.screening.internalNote], [[`${first} shortlisted`, `${second} shortlisted`], NOTE, NOTE], 'after a reload');
    const mine = await read('/api/my/applications', 'studentA');
    expect(!mine.body.items.some((a) => JSON.stringify(a).includes('newsletter deadline')), 'the internal note reaches the applicant');
    await picture(exec, 'final-06-review-drawer-shortlisted');
  });

  await check('FINAL-07 (F3) applications are closed with Close Applications; after a reload the campaign says so, and the applicant is offered no form', async () => {
    await nav(exec, 'Manage campaign').click();
    await exec.locator('#name').waitFor();
    await button(exec, 'Close Applications').click();
    await exec.locator('dialog[open]').getByText('This cannot be undone').waitFor();
    const sent = await sentDuring(exec, async () => {
      await inDialog(exec, 'Close Applications').click();
      await exec.getByText('Applications closed', { exact: true }).waitFor();
    });
    equal(changes(sent), ['POST /api/campaign/close-applications'], 'requests');
    await reloaded(exec, '#name');
    equal([(await clockOf()).applicationState, await button(exec, 'Close Applications').count()], ['closed', 0], 'closed, after a reload');
    await student.goto(`${APP}/applicant/apply/pos-design`);
    await student.getByText('Applications are closed', { exact: true }).waitFor();
    equal(await student.locator('#motivation').count(), 0, 'the application form');
  });

  let generated = [];
  const stored = async () => (await read('/api/schedule')).body.rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime} ${r.interviewerId} ${r.roomId}`);
  await check('FINAL-08 (F8) Generate Draft for 09:00–12:00 in slots of 20 minutes: First-Fit puts the two interviews of the student at 09:00 and 09:20, each with the interviewer of its position; a reload shows the same draft', async () => {
    await nav(exec, 'Schedule').click();
    await exec.locator('#rows-title').waitFor();
    await exec.locator('#windowStart').fill('09:00');
    await exec.locator('#windowEnd').fill('12:00');
    await exec.locator('#slotMinutes').selectOption('20');
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Generate Draft').click();
      await exec.getByText('Draft generated').waitFor();
    });
    equal([changes(sent), sent.find((r) => r.method === 'POST').body], [['POST /api/schedule/generate'], { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }], 'the request');
    generated = await stored();
    equal(generated, [`${first} proposed 09:00 u-int-content room-a101`, `${second} proposed 09:20 u-int-comms room-a101`], 'the stored draft');
    await reloaded(exec, '.schedule-row');
    equal((await scheduleRows(exec)).map((r) => [r.id, r.status, r.interview, r.interviewer, r.room]), [[first, 'proposed', '09:00–09:20', 'Phạm Quang Huy', 'A101'], [second, 'proposed', '09:20–09:40', 'Trương Mỹ Duyên', 'A101']], 'the rows after a reload');
    await picture(exec, 'final-08-draft-generated');
  });

  await check('FINAL-09 (F8, F9) Edit moves the second interview to 09:00 in room B203, with its own interviewer: only the student is in two places. Saved and reloaded, both rows are Conflict, each naming the other, and the confirmation is blocked, naming both applications', async () => {
    await exec.locator(`#row-action-${second}`).click();
    await exec.locator('#editor-title').waitFor();
    equal(await exec.locator('#editor-title').innerText(), `Edit the interview of ${second}`, 'the editor');
    await exec.locator('#startTime').selectOption('09:00');
    await exec.locator('#roomId').selectOption('room-b203');
    equal(await exec.locator('#interviewerId').inputValue(), 'u-int-comms', 'the interviewer of the second interview is another one than the first');
    await button(exec, 'Apply and check').click();
    await exec.locator('#changes-message .alert').getByText(`${second}: change checked, not saved yet`).waitFor();
    equal(await stored(), generated, 'the check stored nothing');
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Save Changes').click();
      await exec.getByText('Changes saved').waitFor();
    });
    equal(changes(sent), ['PUT /api/schedule/draft'], 'requests of Save Changes');
    await reloaded(exec, '.schedule-row');
    equal((await scheduleRows(exec)).map((r) => [r.id, r.status, r.interview, r.room, r.conflicts, r.action]),
      [[first, 'conflict', '09:00–09:20', 'A101', [`applicant:${second}`], 'Resolve'], [second, 'conflict', '09:00–09:20', 'B203', [`applicant:${first}`], 'Resolve']], 'both rows after a reload: the same student, nothing else');
    expect((await exec.locator(`#row-${second}`).innerText()).includes(`is also scheduled for ${first} at 09:00–09:20`) && (await exec.locator(`#row-${first}`).innerText()).includes(`is also scheduled for ${second} at 09:00–09:20`), 'a row does not say what it overlaps');
    const schedule = (await read('/api/schedule')).body;
    equal([schedule.blockers.map((b) => [b.code, b.ids]), await button(exec, 'Approve & Confirm Schedule').isDisabled()], [[['SCHEDULE_CONFLICTS', [first, second]]], true], 'the confirmation is blocked');
    const blocker = await exec.locator('[data-blocker="SCHEDULE_CONFLICTS"]').innerText();
    expect(blocker.includes(first) && blocker.includes(second), `the blocker does not name both applications: ${blocker}`);
    await picture(exec, 'final-09-conflict-on-both-rows');
  });

  await check('FINAL-10 (F8, F9) Resolve moves the second interview back to 09:20; saved, nothing blocks; Approve & Confirm Schedule shows the summary and confirms with one request. The demo clock moves now, by itself, to the morning after the interview date', async () => {
    await exec.locator(`#row-action-${second}`).click();
    await exec.locator('#editor-title').waitFor();
    equal(await exec.locator('#editor-title').innerText(), `Resolve the conflict of ${second}`, 'the editor');
    await exec.locator('#startTime').selectOption('09:20');
    await button(exec, 'Apply and check').click();
    await exec.locator('#changes-message .alert').getByText(`${second}: change checked, not saved yet`).waitFor();
    await button(exec, 'Save Changes').click();
    await exec.getByText('Changes saved').waitFor();
    equal([await stored(), (await read('/api/schedule')).body.blockers], [[`${first} proposed 09:00 u-int-content room-a101`, `${second} proposed 09:20 u-int-comms room-b203`], []], 'resolved and stored');
    await button(exec, 'Approve & Confirm Schedule').click();
    const summary = await exec.locator('dialog[open]').innerText();
    for (const part of ['2 interviews on Tue, 24 Nov 2026, in slots of 20 minutes', '2 proposed, no conflict, none unassigned']) expect(summary.includes(part), `the summary lacks "${part}": ${summary}`);
    const sent = await sentDuring(exec, async () => {
      await inDialog(exec, 'Approve & Confirm Schedule').click();
      await exec.getByText('Schedule confirmed', { exact: true }).waitFor();
    });
    equal(changes(sent), ['POST /api/schedule/confirm'], 'requests of the confirmation');
    const schedule = (await read('/api/schedule')).body;
    const ended = (await read('/api/results')).body.items.map((i) => i.finished);
    equal([schedule.state, schedule.confirmedAt, ended], ['confirmed', '2026-11-12T09:00:00+07:00', [true, true]], 'confirmed at 12 Nov 2026 09:00 on the demo clock; afterwards both interviews of 24 Nov have ended');
    say('      The demo clock moved at the confirmation, from 12 Nov 2026 09:00 to 25 Nov 2026 09:00 (DEMO_CLOCK=step). Nothing else moved it, and the clock of the computer was not touched.');
    await picture(exec, 'final-10-schedule-confirmed');
  });

  await check('FINAL-11 (F9) after a reload the schedule is Confirmed and offers no change; Manage campaign and Interview setup can be read but not changed', async () => {
    await reloaded(exec, '.schedule-row');
    equal([(await scheduleRows(exec)).map((r) => [r.id, r.status, r.interview, r.room]), await button(exec, 'Generate Draft').count(), await exec.locator('.schedule-row button').count(), await button(exec, 'Save Changes').count(), await button(exec, 'Approve & Confirm Schedule').count()],
      [[[first, 'confirmed', '09:00–09:20', 'A101'], [second, 'confirmed', '09:20–09:40', 'B203']], 0, 0, 0, 0], 'the schedule');
    await nav(exec, 'Manage campaign').click();
    await exec.getByText('This campaign is read-only').waitFor();
    equal([await button(exec, 'Save as Draft').count(), await button(exec, 'Publish Campaign').count(), await exec.locator('#name').isDisabled()], [0, 0, true], 'Manage campaign');
    await nav(exec, 'Interview setup').click();
    await exec.getByText('This setup is read-only').waitFor();
    equal([await button(exec, 'Save Changes').count(), await exec.locator('#slotMinutes-20').isDisabled()], [0, true], 'Interview setup');
  });

  await check('FINAL-12 (F6, F10) the applicant sees each interview on its own application; each interviewer sees their own interview with its CV, and the other one is refused on the screen and by the API', async () => {
    await student.goto(`${APP}/applicant/applications`);
    await student.locator('.my-application').nth(1).waitFor();
    const cards = await student.locator('.my-application').allInnerTexts();
    expect(cards.every((c) => c.includes('Interview scheduled')), `My applications: ${cards.join(' | ')}`);
    for (const [id, line] of [[first, 'Tue, 24 Nov 2026, 09:00–09:20, room A101, with Phạm Quang Huy.'], [second, 'Tue, 24 Nov 2026, 09:20–09:40, room B203, with Trương Mỹ Duyên.']]) {
      await student.goto(`${APP}/applicant/applications/${id}`);
      await student.locator('.stage-list').waitFor();
      expect((await student.locator('.stage-list').innerText()).includes(line), `${id}: "${line}" is not shown`);
    }
    for (const [page, who, own, other] of [[content, 'int-content', first, second], [comms, 'int-comms', second, first]]) {
      await nav(page, 'My interviews').click();
      await page.locator('.my-application').first().waitFor();
      equal(await page.locator('.my-application h2 a').allInnerTexts(), [`${own} · Nguyễn Trần Bảo Anh`], `the list of ${who}`);
      const sent = await sentDuring(page, async () => {
        await page.goto(`${APP}/interviewer/interviews/${other}`);
        await page.getByRole('heading', { level: 1, name: 'This interview is not yours' }).waitFor();
        await settled(page);
      });
      equal([sent.some((r) => r.path === `/api/applications/${other}/cv`), (await read(`/api/interviews/${other}`, who)).status, (await read(`/api/applications/${other}/cv`, who)).status],
        [false, 403, 403], `${who} and the interview of ${other}`);
    }
  });

  const ASSESSMENTS = { content: ['Clear writing samples and thoughtful answers about editing for students.', 'pass'], comms: ['Friendly and well prepared, but the sample announcements were unclear about dates.', 'fail'] };
  await check('FINAL-13 (F10) each interviewer opens their interview from the list, reads the CV and submits one assessment; after a reload it is shown and no form is offered', async () => {
    for (const [page, who, id, [comments, recommendation]] of [[content, 'int-content', first, ASSESSMENTS.content], [comms, 'int-comms', second, ASSESSMENTS.comms]]) {
      await nav(page, 'My interviews').click();
      await page.locator('.my-application').first().waitFor();
      await page.locator('.my-application h2 a', { hasText: `${id} · ` }).click();
      await page.locator('#statement-title').waitFor();
      await page.locator('.cv-viewer').getByRole('button', { name: 'Download CV' }).waitFor();
      expect(!(await mainText(page)).includes('newsletter deadline'), `the internal note is shown to ${who}`);
      await page.locator('#comments').fill(comments);
      await page.locator(`#recommendation-${recommendation}`).check();
      await button(page, 'Submit Assessment').click();
      await page.locator('dialog[open]').waitFor();
      const sent = await sentDuring(page, async () => {
        await inDialog(page, 'Submit Assessment').click();
        await page.locator('#interview-message').getByText('Assessment submitted', { exact: true }).waitFor();
      });
      equal(changes(sent), [`POST /api/interviews/${id}/assessment`], `requests of ${who}`);
      await reloaded(page, '#assessment-title');
      const interview = (await read(`/api/interviews/${id}`, who)).body;
      equal([interview.outcome, interview.assessment.comments, interview.assessment.recommendation, await page.locator('#comments').count(), (await page.locator('section[aria-labelledby="assessment-title"]').innerText()).includes(comments)],
        ['completed', comments, recommendation, 0, true], `the assessment of ${id} after a reload`);
    }
    await picture(content, 'final-13-assessment-submitted');
  });

  await check('FINAL-14 (F11) the Executive records Pass for the first application and Fail for the second; the applicant still sees no result and no notification, on the screens and in the API', async () => {
    await nav(exec, 'Results').click();
    await exec.locator(`#result-${first}`).waitFor();
    await settled(exec);
    expect((await exec.locator(`#result-${first}`).innerText()).includes(ASSESSMENTS.content[0]) && (await exec.locator(`#result-${second}`).innerText()).includes(ASSESSMENTS.comms[0]), 'an assessment is not shown to the Executive');
    for (const [id, label, decision] of [[first, 'Pass', 'pass'], [second, 'Fail', 'fail']]) {
      const sent = await sentDuring(exec, async () => {
        await exec.getByRole('button', { name: `Record ${label} for ${id}`, exact: true }).click();
        await exec.locator(`#result-${id}[data-decision="${decision}"]`).waitFor();
        await settled(exec);
      });
      equal(changes(sent), [`PUT /api/results/${id}`], `requests for ${id}`);
    }
    await reloaded(exec, `#result-${first}`);
    equal([await exec.locator('.result-row').evaluateAll((rows) => rows.map((li) => li.dataset.decision)), (await read('/api/results')).body.blockers], [['pass', 'fail'], []], 'the decisions after a reload; nothing blocks the publication');
    await student.goto(`${APP}/applicant/applications`);
    await student.locator('.my-application').nth(1).waitFor();
    expect(!/Passed|Not selected/.test(await mainText(student)), 'a result is shown before the publication');
    await nav(student, 'Notifications').click();
    await student.locator('h1').waitFor();
    await settled(student);
    equal([await student.locator('.notification').count(), (await read('/api/notifications', 'studentA')).body.items, (await read('/api/my/applications', 'studentA')).body.items.map((a) => a.finalResult.decision)], [0, [], [null, null]], 'before the publication');
  });

  await check('FINAL-15 (F11) Publish Results asks once and publishes with one request; the applicant then sees Passed on the first application and Not selected on the second, and one notification for each that opens that application; a reload shows the same', async () => {
    await button(exec, 'Publish Results').click();
    expect((await exec.locator('dialog[open]').innerText()).includes('2 applications: 1 pass, 1 fail'), 'the question before publishing');
    const sent = await sentDuring(exec, async () => {
      await inDialog(exec, 'Publish Results').click();
      await exec.locator('#publish-message').getByText('Results published', { exact: true }).waitFor();
    });
    equal(changes(sent), ['POST /api/results/publish'], 'requests of the publication');
    await picture(exec, 'final-15-results-published');
    await student.goto(`${APP}/applicant/applications`);
    await student.locator('.my-application').nth(1).waitFor();
    const cards = await student.locator('.my-application').allInnerTexts();
    expect(cards[0].includes(first) && cards[0].includes('Passed') && cards[1].includes(second) && cards[1].includes('Not selected'), `My applications: ${cards.join(' | ')}`);
    await nav(student, 'Notifications').click();
    await student.locator('.notification').nth(1).waitFor();
    const notifications = (await read('/api/notifications', 'studentA')).body.items;
    equal(notifications.map((n) => n.applicationId).sort(), [first, second].sort(), 'one notification per application');
    await picture(student, 'final-15-notifications');
    for (const n of notifications) {
      await student.locator('.notification', { hasText: n.title }).getByRole('link').click();
      await student.locator('.stage-list').waitFor();
      // Confirm that the CV loaded before reloading its page.
      await student.getByRole('button', { name: 'Download CV', exact: true }).waitFor({ timeout: 10000 });
      await settled(student);
      const expected = n.applicationId === first ? 'Passed. Published 25 Nov 2026, 09:00.' : 'Not selected. Published 25 Nov 2026, 09:00.';
      equal(addressOf(student), `/applicant/applications/${n.applicationId}`, `the link of "${n.title}"`);
      await reloaded(student, '.stage-list');
      expect((await mainText(student)).includes(expected), `${n.applicationId}: "${expected}" is not shown after a reload`);
      await student.goto(`${APP}/applicant/notifications`);
      await student.locator('.notification').nth(1).waitFor();
    }
    await picture(student, 'final-15-result-on-the-application');
  });

  await check('FINAL-16 the back end agrees with the screens: the stored campaign, applications, schedule, assessments, decisions and notifications; every change was a request of the page of the right person; no answer was a server error', async () => {
    const results = (await read('/api/results')).body;
    equal([(await clockOf()).applicationState, (await read('/api/schedule')).body.rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime} ${r.roomName} ${r.interviewerName}`),
      results.items.map((i) => [i.applicationId, i.outcome, i.assessment.recommendation, i.decision]), results.publishedAt,
      (await read('/api/my/applications', 'studentA')).body.items.map((a) => [a.id, a.screening.status, a.interview.startTime, a.finalResult.decision]),
      (await read('/api/notifications', 'studentA')).body.items.length, (await read('/api/notifications', 'exec')).body.items.length],
    ['closed', [`${first} confirmed 09:00 A101 Phạm Quang Huy`, `${second} confirmed 09:20 B203 Trương Mỹ Duyên`],
      [[first, 'completed', 'pass', 'pass'], [second, 'completed', 'fail', 'fail']], '2026-11-25T09:00:00+07:00',
      [[first, 'shortlisted', '09:00', 'pass'], [second, 'shortlisted', '09:20', 'fail']], 2, 0], 'the stored state');
    const made = answers.filter((a) => a.method !== 'GET' && a.path !== '/api/auth/login');
    const byRole = {};
    for (const a of made) (byRole[a.who] ||= []).push(`${a.method} ${a.path} ${a.status}`);
    equal(byRole, {
      exec: ['POST /api/campaign/publish 200', 'PUT /api/interview-setup 200', `PATCH /api/applications/${first} 200`, `PATCH /api/applications/${first} 200`, `PATCH /api/applications/${second} 200`, 'POST /api/campaign/close-applications 200',
        'POST /api/schedule/generate 200', 'POST /api/schedule/draft/check 200', 'PUT /api/schedule/draft 200', 'POST /api/schedule/draft/check 200', 'PUT /api/schedule/draft 200', 'POST /api/schedule/confirm 200',
        `PUT /api/results/${first} 200`, `PUT /api/results/${second} 200`, 'POST /api/results/publish 200'],
      studentA: ['POST /api/my/applications 201', 'POST /api/my/applications 201'],
      'int-content': [`POST /api/interviews/${first}/assessment 201`],
      'int-comms': [`POST /api/interviews/${second}/assessment 201`],
    }, 'every change, by the person whose page sent it');
    const errors = answers.filter((a) => a.status >= 500);
    equal(errors, [], 'answers with a server error');
    return `${answers.length} answers to the pages; ${made.length} changes; ${Math.round((Date.now() - started) / 1000)} seconds from the seed to here`;
  });
});
