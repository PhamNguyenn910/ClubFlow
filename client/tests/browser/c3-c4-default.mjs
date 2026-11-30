// Optional browser check of C3 (Manage campaign) and C4 (Interview setup) with the default fixture.
// See README.md beside this file for what it needs and how to run it.
import {
  APP, apiCall, atThreeWidths, browserRequests, check, checkBrowserRequests, equal, errorOf, executivePage, expect, finish, focused, mark, mutationLines,
  requestLines, sameDocument, say, sentDuring, startApp, startMock,
} from './lib.mjs';

const CONFIG_KEYS = ['name', 'club', 'description', 'instructions', 'opensOn', 'closesOn', 'interviewDate', 'positions', 'availabilityWindows'];
const configOf = (source) => JSON.stringify(CONFIG_KEYS.map((key) => source[key]));
const publicCampaign = async () => (await apiCall('GET', '/api/campaign', { token: null })).body;
const workingCopy = async () => (await apiCall('GET', '/api/campaign/draft')).body;
const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const status = (page) => page.locator('#status-title + dl').innerText();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const value = (page, id) => page.locator(`#${id}`).inputValue();
const NEW_NAME = 'HCS Recruitment 2026 — Autumn Intake (updated)';

say(`C3 and C4 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();
const before = await publicCampaign();
const { context, page } = await executivePage('/executive/campaign');
await page.locator('#name').waitFor();

say('');
say('C3 Manage campaign');
await check('opened directly: sign-in returns to the screen, which loads with one GET of the working copy and one of the published campaign', async () => {
  equal(browserRequests.map((r) => `${r.method} ${r.path}`).sort(), ['GET /api/campaign', 'GET /api/campaign/draft', 'POST /api/auth/login'], 'requests of the page so far');
  expect(requestLines().filter((line) => !line.endsWith(' 200')).length === 0, 'the mock refused a request');
  equal([await page.locator('h1').innerText(), await page.title()], ['Manage campaign', 'Manage campaign | ClubFlow'], 'h1 and title');
});
await check('reload: the session is kept, the same three GETs are sent, each with the Bearer token', async () => {
  const sent = await sentDuring(page, async () => {
    await page.reload();
    await page.locator('#name').waitFor();
  });
  equal(kinds(sent).sort(), ['GET /api/auth/me', 'GET /api/campaign', 'GET /api/campaign/draft'], 'requests');
  expect(sent.every((r) => r.authorization === 'Bearer token-u-exec'), 'a request went out without the token');
});
await check('the form shows the working copy; locked fields and positions with applications follow the API', async () => {
  const copy = await workingCopy();
  equal(copy.locks, { opensOn: true, closesOn: false, interviewDate: true, availabilityWindows: true, all: false }, 'locks of the API');
  equal([await value(page, 'name'), await value(page, 'opensOn'), await value(page, 'positions-3-title'), await value(page, 'positions-3-quota'), await value(page, 'availabilityWindows-4-endTime')],
    [copy.name, copy.opensOn, copy.positions[3].title, String(copy.positions[3].quota), copy.availabilityWindows[4].endTime], 'values');
  equal([await page.locator('#opensOn').isDisabled(), await page.locator('#closesOn').isDisabled(), await page.locator('#interviewDate').isDisabled()], [true, false, true], 'dates disabled');
  const windows = page.locator('input[type="time"]');
  equal([await windows.count(), await page.locator('input[type="time"]:disabled').count(), await page.locator('#availabilityWindows-add').count()], [10, 10, 0], 'window inputs, disabled ones, Add button');
  equal(await page.locator('[id^="positions-"][id$="-remove"]').count(), 0, 'Remove buttons on positions that have applications');
  const notes = await page.locator('[aria-labelledby="positions-title"] .lock-note').allInnerTexts();
  equal(notes.map((n) => n.split(' received')[0]), copy.positions.map((p) => `${p.applicationCount} ${p.applicationCount === 1 ? 'application' : 'applications'}`), 'application counts');
  const text = await status(page);
  expect(/Published/.test(text) && /Open/.test(text) && /21 Nov 2026, 00:00/.test(text) && /None/.test(text) && /No unsaved edits/.test(text), `status panel: ${text}`);
});
await check('rows: Add moves the focus into the new row; Remove keeps the other rows\' values and moves the focus on', async () => {
  await page.locator('#positions-add').click();
  equal(await focused(page), 'positions-4-department', 'focus after Add');
  await page.locator('#positions-4-title').fill('Row A');
  await page.locator('#positions-add').click();
  equal(await focused(page), 'positions-5-department', 'focus after the second Add');
  await page.locator('#positions-5-title').fill('Row B');
  await page.locator('#positions-4-remove').click();
  equal([await page.locator('input[id^="positions-"][id$="-title"]').count(), await value(page, 'positions-4-title'), await focused(page)], [5, 'Row B', 'positions-4-remove'], 'after removing Row A');
  await page.locator('#positions-4-remove').click();
  equal([await page.locator('input[id^="positions-"][id$="-title"]').count(), await focused(page)], [4, 'positions-add'], 'after removing Row B');
});
await check('Save as Draft with an incomplete new row: one PUT with the whole form, new row id null; the public campaign does not change', async () => {
  await mark(page);
  await page.locator('#positions-add').click();
  await page.locator('#positions-4-department').fill('Technology');
  await page.locator('#positions-0-quota').fill('4');
  await page.locator('#closesOn').fill('2026-11-22');
  expect(/Not saved yet/.test(await status(page)), 'the unsaved-edits indicator is not shown');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save as Draft').click();
    await page.getByText('Draft saved').waitFor();
  });
  equal(kinds(sent), ['PUT /api/campaign/draft'], 'requests');
  const body = sent[0].body;
  equal([sent[0].authorization, Object.keys(body)], ['Bearer token-u-exec', CONFIG_KEYS], 'token and keys');
  equal(body.positions[4], { id: null, department: 'Technology', title: '', quota: null, description: '', requirements: '' }, 'the new row');
  equal([body.positions.slice(0, 4).map((p) => p.id), body.positions[0].quota, body.closesOn, body.opensOn, body.availabilityWindows.map((w) => w.id)],
    [before.positions.map((p) => p.id), 4, '2026-11-22', before.opensOn, before.availabilityWindows.map((w) => w.id)], 'ids kept, edits sent, locked values sent');
  const copy = await workingCopy();
  equal([copy.hasUnpublishedChanges, /^pos-\d+$/.test(copy.positions[4].id), copy.positions[4].quota], [true, true, null], 'working copy on the server');
  const after = await publicCampaign();
  equal([configOf(after) === configOf(before), after.closesAt], [true, before.closesAt], 'public campaign unchanged');
  const text = await status(page);
  expect(/Yes: the saved working copy differs/.test(text) && /No unsaved edits/.test(text), `status panel: ${text}`);
  equal([await focused(page), await sameDocument(page), await page.locator('legend', { hasText: 'Position 5' }).innerText()], ['[data-message]', true, 'Position 5'], 'focus, no reload, row no longer new');
});
await check('the public campaign page does not show the saved draft', async () => {
  const other = await context.newPage();
  await other.goto(`${APP}/`);
  await other.locator('h4').first().waitFor();
  const text = await other.locator('main').innerText();
  expect(!text.includes('Technology') && text.includes('21 Nov 2026, 00:00') && text.includes(before.name), 'the public page shows draft values');
  await other.close();
});
await check('Preview Campaign: no request; shows the form values, saved or not, also incomplete ones; Back to editing keeps everything', async () => {
  await page.locator('#name').fill('HCS Recruitment 2026 (preview edit)');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Preview Campaign').click();
    await page.getByText('Preview of unpublished form content').waitFor();
    await page.waitForTimeout(400);
  });
  equal(sent.length, 0, 'requests sent by the preview');
  equal([await page.locator('h1').count(), await page.locator('h1').innerText(), await page.title(), await focused(page)], [1, 'HCS Recruitment 2026 (preview edit)', 'Campaign preview | ClubFlow', '[data-message]'], 'h1, title, focus');
  const text = await page.locator('main').innerText();
  for (const part of ['Technology', 'Title not filled in', 'Quota not set', 'Last day to apply', 'Sun, 22 Nov 2026', '4 places', '09:00 – 10:00']) expect(text.includes(part), `the preview does not show "${part}"`);
  expect(!/Applications open\b(?! on)/.test(text) && !text.includes('00:00'), 'the preview shows a state or a time only the server can give');
  const sizes = await atThreeWidths(page, 'c3 preview');
  await page.getByRole('button', { name: 'Back to editing' }).first().click();
  equal([await page.locator('h1').innerText(), await value(page, 'name'), await value(page, 'positions-4-department'), await focused(page), (await workingCopy()).name],
    ['Manage campaign', 'HCS Recruitment 2026 (preview edit)', 'Technology', 'preview-button', before.name], 'back in the form');
  return sizes;
});
await check('Publish Campaign with invalid values: nothing is sent; each message is next to its field; values are kept; focus goes to the first one', async () => {
  await page.locator('#name').fill('');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Publish Campaign').click();
    await page.getByText('The campaign was not published').waitFor();
  });
  equal(sent.length, 0, 'requests');
  equal([await errorOf(page, 'name'), await errorOf(page, 'positions-4-title'), await errorOf(page, 'positions-4-quota'), await errorOf(page, 'positions-4-description'), await errorOf(page, 'positions-4-requirements'), await errorOf(page, 'positions-3-title')],
    ['Enter the campaign name.', 'Enter the position title.', 'The quota must be a whole number from 1 to 50.', 'Describe the position.', 'Enter the requirements of the position.', null], 'messages');
  expect((await page.locator('[data-message]').innerText()).includes('5 fields need attention'), 'the summary does not count 5 fields');
  equal([await focused(page), await value(page, 'positions-4-department'), await value(page, 'closesOn'), await value(page, 'positions-0-quota')], ['name', 'Technology', '2026-11-22', '4'], 'focus and kept values');
  return atThreeWidths(page, 'c3 form with messages');
});
await check('after the first attempt the messages follow the typing, and a new row is checked at once', async () => {
  await page.locator('#positions-4-title').fill('Web Developer');
  equal(await errorOf(page, 'positions-4-title'), null, 'title message after typing');
  await page.locator('#positions-add').click();
  equal([await errorOf(page, 'positions-5-department'), await errorOf(page, 'positions-5-title')], ['Enter the department.', 'Enter the position title.'], 'messages of the new row');
  await page.locator('#positions-5-remove').click();
  equal([await page.locator('#positions-5-title').count(), await errorOf(page, 'positions-4-quota')], [0, 'The quota must be a whole number from 1 to 50.'], 'after removing the new row');
  await page.locator('#positions-4-title').fill('Communications Officer');
  await page.locator('#positions-4-department').fill('content & communications');
  equal(await errorOf(page, 'positions-4-title'), 'Another position already has this department and title.', 'duplicate department and title');
  await page.locator('#positions-4-department').fill('Technology');
  await page.locator('#positions-4-title').fill('Web Developer');
});
await check('Publish Campaign with a closing date before the server\'s date: refused before sending (the date of serverTime), no request; the API\'s message is on the closing date; values kept', async () => {
  await page.locator('#name').fill(NEW_NAME);
  await page.locator('#positions-4-quota').fill('2');
  await page.locator('#positions-4-description').fill('Build and maintain the club website.');
  await page.locator('#positions-4-requirements').fill('HTML, CSS and JavaScript basics.');
  await page.locator('#closesOn').fill('2026-11-10');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Publish Campaign').click();
    await page.locator('#closesOn-error').waitFor();
  });
  equal(kinds(sent), [], 'requests');
  equal([await errorOf(page, 'closesOn'), await focused(page), await value(page, 'name'), await value(page, 'positions-4-title'), await sameDocument(page)],
    ['The closing date cannot be before today (2026-11-12).', 'closesOn', NEW_NAME, 'Web Developer', true], 'message, focus, values, no reload');
  expect((await page.locator('[data-message]').innerText()).includes('The campaign was not published'), 'no failure message');
  expect(configOf(await publicCampaign()) === configOf(before), 'the public campaign changed');
  await page.locator('#closesOn').fill('2026-11-22');
  equal([await errorOf(page, 'closesOn'), await page.locator('[data-message]').count()], [null, 0], 'message and failure after the field was corrected');
});
await check('Publish Campaign: one POST with the whole form, no separate save; success message with the ways on; the public campaign shows the values', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Publish Campaign').click();
    await page.getByText('Campaign published').waitFor();
  });
  equal(kinds(sent), ['POST /api/campaign/publish'], 'requests');
  equal([Object.keys(sent[0].body), sent[0].body.name, sent[0].body.positions[4].title, sent[0].body.positions.length], [CONFIG_KEYS, NEW_NAME, 'Web Developer', 5], 'body');
  const links = await page.locator('[data-message] a').evaluateAll((list) => list.map((a) => `${a.innerText} -> ${a.getAttribute('href')}`));
  equal(links, ['View the public campaign -> /', 'Continue to Interview setup -> /executive/interview-setup', 'Continue to Application review -> /executive/applications'], 'links');
  const now = await publicCampaign();
  equal([now.name, now.positions.length, now.positions[4].title, now.positions[0].quota, now.closesOn, now.closesAt, now.applicationState],
    [NEW_NAME, 5, 'Web Developer', 4, '2026-11-22', '2026-11-23T00:00:00+07:00', 'open'], 'public campaign');
  const text = await status(page);
  expect(/None/.test(text) && /No unsaved edits/.test(text) && /23 Nov 2026, 00:00/.test(text), `status panel: ${text}`);
  equal([(await workingCopy()).hasUnpublishedChanges, await sameDocument(page), await focused(page)], [false, true, '[data-message]'], 'working copy, no reload, focus');
});
await check('reload keeps the published values; the link to the public campaign navigates without a page load and sends the token', async () => {
  await page.reload();
  await page.locator('#name').waitFor();
  equal([await value(page, 'name'), await value(page, 'positions-4-title'), await value(page, 'closesOn')], [NEW_NAME, 'Web Developer', '2026-11-22'], 'after reload');
  await mark(page);
  const sent = await sentDuring(page, async () => {
    await page.getByRole('link', { name: 'View the public campaign' }).click();
    await page.getByRole('heading', { name: 'Web Developer' }).waitFor();
  });
  equal([kinds(sent), sent[0].authorization, await page.locator('h1').innerText(), await sameDocument(page)], [['GET /api/campaign'], 'Bearer token-u-exec', NEW_NAME, true], 'public page');
  await page.getByRole('link', { name: 'Manage campaign' }).click();
  await page.locator('#name').waitFor();
});
await check('Discard unsaved edits: asks first, sends nothing, shows the saved working copy again', async () => {
  expect((await button(page, 'Discard unsaved edits').count()) === 0 && (await button(page, 'Discard unpublished changes').count()) === 0, 'a discard button is offered with nothing to discard');
  await page.locator('#description').fill('Edited and not saved.');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Discard unsaved edits').click();
    await page.locator('dialog[open]').getByText('The edits made on this page since the last save are lost').waitFor();
    await inDialog(page, 'Discard unsaved edits').click();
    await page.getByText('Unsaved edits discarded').waitFor();
  });
  equal([sent.length, await value(page, 'description'), await page.locator('dialog[open]').count()], [0, before.description, 0], 'requests, value, dialog');
});
await check('Discard unpublished changes: GET /api/campaign, then one PUT of the published configuration; the indicator is cleared', async () => {
  await page.locator('#positions-1-quota').fill('9');
  await button(page, 'Save as Draft').click();
  await page.getByText('Draft saved').waitFor();
  expect(/Yes: the saved working copy differs/.test(await status(page)), 'no unpublished-changes indicator');
  const published = await publicCampaign();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Discard unpublished changes').click();
    await page.locator('dialog[open]').getByText('replaced by the public campaign').waitFor();
    await inDialog(page, 'Discard unpublished changes').click();
    await page.getByText('Unpublished changes discarded').waitFor();
  });
  equal(kinds(sent), ['GET /api/campaign', 'PUT /api/campaign/draft'], 'requests');
  expect(configOf(sent[1].body) === configOf(published), 'the PUT body is not the published configuration');
  const copy = await workingCopy();
  equal([copy.hasUnpublishedChanges, copy.positions[1].quota, await value(page, 'positions-1-quota'), await button(page, 'Discard unpublished changes').count()], [false, published.positions[1].quota, String(published.positions[1].quota), 0], 'after discarding');
});
await check('keyboard only: Enter on Add position adds a row, Space on its Remove button removes it; a dialog takes the focus, keeps it off the page behind, closes on Escape and gives the focus back', async () => {
  await page.locator('#positions-add').focus();
  await page.keyboard.press('Enter');
  equal(await focused(page), 'positions-5-department', 'focus after Enter on Add position');
  await page.keyboard.type('Typed');
  await page.keyboard.press('Tab');
  await page.keyboard.type('With the keyboard');
  equal([await value(page, 'positions-5-department'), await value(page, 'positions-5-title')], ['Typed', 'With the keyboard'], 'typed values');
  await page.locator('#positions-5-remove').focus();
  await page.keyboard.press('Space');
  equal([await page.locator('#positions-5-department').count(), await focused(page)], [0, 'positions-4-remove'], 'after Space on Remove');
  await page.locator('#description').focus();
  await page.keyboard.press('End');
  await page.keyboard.type(' More.');
  await button(page, 'Discard unsaved edits').focus();
  await page.keyboard.press('Enter');
  await page.locator('dialog[open]').waitFor();
  const where = [];
  for (let i = 0; i < 4; i += 1) {
    where.push(await page.evaluate(() => (document.activeElement.closest('dialog') ? document.activeElement.innerText : document.querySelector('main').contains(document.activeElement) ? 'page behind' : 'outside the page')));
    await page.keyboard.press('Tab');
  }
  expect(!where.includes('page behind') && where.includes('Cancel') && where.includes('Discard unsaved edits'), `focus while the dialog is open: ${where.join(' | ')}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  equal([await page.locator('dialog[open]').count(), await page.evaluate(() => document.activeElement.innerText), await value(page, 'description')], [0, 'Discard unsaved edits', `${before.description} More.`], 'after Escape');
  await page.keyboard.press('Enter');
  await inDialog(page, 'Discard unsaved edits').focus();
  await page.keyboard.press('Enter');
  await page.getByText('Unsaved edits discarded').waitFor();
  equal(await value(page, 'description'), before.description, 'after discarding with the keyboard');
  return `focus while the dialog was open: ${where.join(' | ')}`;
});

const stale = await context.newPage(); // a second tab that keeps showing the campaign as open
await stale.goto(`${APP}/executive/campaign`);
await stale.locator('#name').waitFor();
await check('Close Applications with unpublished changes: unavailable while edits are unsaved; asks first; one POST without a body; the answer\'s closing time is shown; the changes stay unpublished', async () => {
  await page.locator('#positions-1-quota').fill('5');
  equal(await button(page, 'Close Applications').isDisabled(), true, 'Close Applications while edits are unsaved');
  expect((await page.locator('#close-note').innerText()).includes('Save as Draft or discard'), 'no explanation');
  await button(page, 'Save as Draft').click();
  await page.getByText('Draft saved').waitFor();
  const cancelled = await sentDuring(page, async () => {
    await button(page, 'Close Applications').click();
    await page.locator('dialog[open]').getByText('This cannot be undone').waitFor();
    expect((await page.locator('dialog[open]').innerText()).includes('not published are kept'), 'the dialog does not mention the unpublished changes');
    await inDialog(page, 'Cancel').click();
    await page.waitForTimeout(300);
  });
  equal([cancelled.length, (await publicCampaign()).applicationState], [0, 'open'], 'after Cancel');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Close Applications').click();
    await inDialog(page, 'Close Applications').click();
    await page.getByText('Applications closed', { exact: true }).waitFor();
  });
  equal([kinds(sent), sent[0].body], [['POST /api/campaign/close-applications'], null], 'request');
  const now = await publicCampaign();
  const copy = await workingCopy();
  equal([now.applicationState, now.closedEarly, now.closesAt, now.closesOn, now.positions[1].quota, copy.positions[1].quota, copy.hasUnpublishedChanges, copy.locks.closesOn],
    ['closed', true, '2026-11-12T09:00:00+07:00', '2026-11-12', 2, 5, true, true], 'server after closing');
  expect((await page.locator('[data-message]').innerText()).includes('12 Nov 2026, 09:00, before the planned closing date'), 'the closing time of the answer is not shown');
  const text = await status(page);
  expect(/Closed early/.test(text) && /12 Nov 2026, 09:00/.test(text) && /Yes: the saved working copy differs/.test(text), `status panel: ${text}`);
  equal([await value(page, 'closesOn'), await page.locator('#closesOn').isDisabled(), await value(page, 'positions-1-quota'), await button(page, 'Close Applications').count()], ['2026-11-12', true, '5', 0], 'form after closing');
});
await check('a page that still shows the campaign as open: closing again is refused (409) with the API\'s message; nothing else changes', async () => {
  const sent = await sentDuring(stale, async () => {
    await button(stale, 'Close Applications').click();
    await inDialog(stale, 'Close Applications').click();
    await stale.getByText('Applications were not closed').waitFor();
  });
  equal(kinds(sent), ['POST /api/campaign/close-applications'], 'request');
  expect((await stale.locator('[data-message]').innerText()).includes('Applications are already closed'), 'the message of the API is not shown');
  equal([await stale.locator('dialog[open]').count(), await stale.locator('h1').innerText()], [0, 'Manage campaign'], 'dialog closed, same screen');
  await stale.close();
});
await check('publishing after the closing publishes the pending changes and does not reopen applications', async () => {
  await button(page, 'Publish Campaign').click();
  await page.getByText('Campaign published').waitFor();
  const now = await publicCampaign();
  equal([now.applicationState, now.closedEarly, now.closesAt, now.positions[1].quota], ['closed', true, '2026-11-12T09:00:00+07:00', 5], 'public campaign');
  expect((await page.locator('#actions-title').locator('..').innerText()).includes('Publishing again does not reopen them'), 'no explanation in place of Close Applications');
});
await check('TEST-ONLY intercepted answer (409 with fields on rows and details): messages stay with their rows, details are listed, values are kept', async () => {
  await page.route('**/api/campaign/publish', (route) => route.fulfill({
    status: 409,
    contentType: 'application/json',
    body: JSON.stringify({ error: {
      code: 'POSITION_HAS_APPLICATIONS',
      message: 'TEST-ONLY: A position that already has applications cannot be removed.',
      fields: [{ field: 'positions[6].title', message: 'TEST-ONLY: message for the seventh row' }, { field: 'availabilityWindows', message: 'TEST-ONLY: message for the list' }, { field: 'positions[0].id', message: 'TEST-ONLY: a field without an input' }],
      details: [{ code: 'POSITION_HAS_APPLICATIONS', message: 'TEST-ONLY: Event Coordinator has 2 applications and must stay in the campaign.', ids: ['pos-events'] }],
    } }),
  }));
  for (const [i, title] of [[5, 'Sixth'], [6, 'Seventh']]) {
    await page.locator('#positions-add').click();
    await page.locator(`#positions-${i}-department`).fill('Technology');
    await page.locator(`#positions-${i}-title`).fill(title);
    await page.locator(`#positions-${i}-quota`).fill('1');
    await page.locator(`#positions-${i}-description`).fill('d');
    await page.locator(`#positions-${i}-requirements`).fill('r');
  }
  await button(page, 'Publish Campaign').click();
  await page.getByText('The campaign was not published').waitFor();
  const alert = await page.locator('[data-message]').innerText();
  for (const part of ['cannot be removed', 'Event Coordinator has 2 applications', 'a field without an input', 'Your values are still in the form']) expect(alert.includes(part), `the failure message does not show "${part}"`);
  equal([await errorOf(page, 'positions-6-title'), await errorOf(page, 'positions-5-title'), await page.locator('#availabilityWindows-error').innerText(), await focused(page)],
    ['TEST-ONLY: message for the seventh row', null, 'TEST-ONLY: message for the list', 'positions-6-title'], 'placement and focus');
  await page.locator('#positions-5-remove').click();
  equal([await value(page, 'positions-5-title'), await errorOf(page, 'positions-5-title'), await page.locator('#positions-6-title').count()], ['Seventh', 'TEST-ONLY: message for the seventh row', 0], 'after removing the row above');
  await page.locator('#positions-5-title').fill('Seventh, edited');
  equal(await errorOf(page, 'positions-5-title'), null, 'message after the field was edited');
  await page.unroute('**/api/campaign/publish');
  await button(page, 'Discard unsaved edits').click();
  await inDialog(page, 'Discard unsaved edits').click();
  await page.getByText('Unsaved edits discarded').waitFor();
});

say('');
say('C4 Interview setup');
const campaign = await publicCampaign();
const web = (campaign.positions.find((p) => p.title === 'Web Developer') || {}).id;
await check('opened directly: one GET of the setup and one of the published campaign, with the token; the screen shows the API\'s data', async () => {
  const sent = await sentDuring(page, async () => {
    await page.goto(`${APP}/executive/interview-setup`);
    await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  });
  equal(kinds(sent).sort(), ['GET /api/auth/me', 'GET /api/campaign', 'GET /api/interview-setup'], 'requests');
  expect(sent.every((r) => r.authorization === 'Bearer token-u-exec'), 'a request went out without the token');
  const setup = (await apiCall('GET', '/api/interview-setup')).body;
  equal([await page.locator('h1').innerText(), await page.title()], ['Interview setup', 'Interview setup | ClubFlow'], 'h1 and title');
  equal(await page.locator('[aria-labelledby="interviewers-title"] h3').allInnerTexts(), setup.interviewers.map((i) => i.fullName), 'interviewers');
  equal(await page.locator('.interviewer-email').allInnerTexts(), setup.interviewers.map((i) => i.email), 'e-mail addresses');
  equal(await page.locator('[aria-labelledby="rooms-title"] label').allInnerTexts(), setup.rooms.map((r) => r.name), 'rooms');
  equal(await page.locator('[id^="roomIds-"]:checked').evaluateAll((list) => list.map((el) => el.id.replace('roomIds-', ''))), setup.rooms.filter((r) => r.selected).map((r) => r.id), 'selected rooms');
  equal(await page.locator('[id^="interviewers-0-positionIds-"]').evaluateAll((list) => list.map((el) => el.id.replace('interviewers-0-positionIds-', ''))), campaign.positions.map((p) => p.id), 'positions offered: the published ones');
  equal(await page.locator('[id^="interviewers-0-positionIds-"]:checked').evaluateAll((list) => list.map((el) => el.id.replace('interviewers-0-positionIds-', ''))), setup.interviewers[0].positionIds, 'positions of the first interviewer');
  equal([await page.locator(`#slotMinutes-${setup.slotMinutes}`).isChecked(), await value(page, 'interviewers-0-availability-1-endTime')], [true, setup.interviewers[0].availability[1].endTime], 'slot duration and a span');
  expect((await page.locator('[aria-labelledby="day-title"]').innerText()).includes('Tue, 24 Nov 2026') && (await page.locator('input[type="date"]').count()) === 0, 'the interview date is not shown read-only from the API');
});
await check('editing sends nothing: several positions for one interviewer, spans added and removed with the focus following, a room added', async () => {
  await mark(page);
  const sent = await sentDuring(page, async () => {
    await page.locator(`#interviewers-0-positionIds-${web}`).check();
    await page.locator('#interviewers-0-positionIds-pos-content').check();
    await page.locator('#interviewers-1-availability-add').click();
    equal(await focused(page), 'interviewers-1-availability-1-startTime', 'focus after Add');
    await page.locator('#interviewers-1-availability-1-startTime').fill('13:00');
    await page.locator('#interviewers-1-availability-1-endTime').fill('14:00');
    await page.locator('#interviewers-1-availability-add').click();
    await page.locator('#interviewers-1-availability-2-startTime').fill('15:00');
    await page.locator('#interviewers-1-availability-2-endTime').fill('16:00');
    await page.locator('#interviewers-1-availability-1-remove').click();
    equal([await page.locator('[id^="interviewers-1-availability-"][id$="-startTime"]').count(), await value(page, 'interviewers-1-availability-1-startTime'), await focused(page)], [2, '15:00', 'interviewers-1-availability-1-remove'], 'after Remove');
    await page.locator('#roomIds-room-a103').check();
    await page.waitForTimeout(300);
  });
  equal(sent.length, 0, 'requests');
  expect((await page.locator('[aria-labelledby="day-title"]').innerText()).includes('Not saved yet'), 'no unsaved-edits indicator');
});
await check('Save Changes with invalid values: nothing is sent; messages next to the spans and the rooms; they follow the corrections', async () => {
  await page.locator('#interviewers-1-availability-1-endTime').fill('14:30');
  await page.locator('#interviewers-2-availability-add').click();
  await page.locator('#interviewers-2-availability-2-startTime').fill('09:30');
  await page.locator('#interviewers-2-availability-2-endTime').fill('10:30');
  for (const id of ['room-a101', 'room-a103', 'room-b203']) await page.locator(`#roomIds-${id}`).uncheck();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await page.getByText('The interview setup was not saved').waitFor();
  });
  equal(sent.length, 0, 'requests');
  equal([await errorOf(page, 'interviewers-1-availability-1-endTime'), await errorOf(page, 'interviewers-2-availability-2-startTime'), await page.locator('#roomIds-error').innerText()],
    ['The end time must be later than the start time (15:00).', 'This span overlaps the span 09:00–10:00 of the same interviewer.', 'Select at least one room.'], 'messages');
  equal([await focused(page), await page.locator('#roomIds-room-a101').getAttribute('aria-describedby'), await page.locator('#roomIds-room-a101').getAttribute('aria-invalid')], ['roomIds-room-a101', 'roomIds-error', 'true'], 'focus and the room group');
  const sizes = await atThreeWidths(page, 'c4 form with messages');
  await page.locator('#roomIds-room-a101').check();
  equal(await page.locator('#roomIds-error').count(), 0, 'room message after a room was selected');
  await page.locator('#interviewers-1-availability-1-endTime').fill('16:00');
  await page.locator('#interviewers-2-availability-2-startTime').fill('10:00');
  equal([await errorOf(page, 'interviewers-1-availability-1-endTime'), await errorOf(page, 'interviewers-2-availability-2-startTime')], [null, null], 'span messages after the corrections');
  for (const id of ['room-a103', 'room-b203']) await page.locator(`#roomIds-${id}`).check();
  return sizes;
});
await check('Save Changes (only additions): no question; one PUT with slotMinutes, roomIds and every interviewer once; the screen follows the answer; reload keeps it', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await page.getByText('Interview setup saved').waitFor();
  });
  equal(kinds(sent), ['PUT /api/interview-setup'], 'requests');
  const body = sent[0].body;
  equal([Object.keys(body), body.slotMinutes, body.roomIds, body.interviewers.map((i) => Object.keys(i).join()), body.interviewers.map((i) => i.id)],
    [['slotMinutes', 'roomIds', 'interviewers'], 20, ['room-a101', 'room-a103', 'room-b203'], ['id,positionIds,availability', 'id,positionIds,availability', 'id,positionIds,availability'], ['u-int-comms', 'u-int-content', 'u-int-design']], 'body');
  equal([body.interviewers[0].positionIds, body.interviewers[1].availability, body.interviewers[2].availability.length],
    [['pos-content', 'pos-comms', 'pos-events', web], [{ startTime: '09:00', endTime: '11:00' }, { startTime: '15:00', endTime: '16:00' }], 3], 'positions and spans');
  const stored = (await apiCall('GET', '/api/interview-setup')).body;
  equal([stored.interviewers[0].positionIds.length, stored.rooms.filter((r) => r.selected).length, await sameDocument(page), await focused(page)], [4, 3, true, '[data-message]'], 'stored, no reload, focus');
  await page.reload();
  await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  equal([await page.locator(`#interviewers-0-positionIds-${web}`).isChecked(), await value(page, 'interviewers-1-availability-1-startTime'), await page.locator('#roomIds-room-a103').isChecked()], [true, '15:00', true], 'after reload');
});

// A draft schedule, prepared through the API (its screens belong to a later phase), to see what saving the setup does to it.
for (const id of ['A01', 'A02']) await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } });
await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } });
const assigned = async () => (await apiCall('GET', '/api/schedule')).body.rows.filter((row) => row.startTime).length;
await check('a new slot duration: the warning is on the screen, Save Changes asks first, Cancel sends nothing, confirming sends one PUT and the draft assignments are cleared', async () => {
  const had = await assigned();
  expect(had > 0, 'the prepared draft schedule has no assignment');
  await page.locator('#slotMinutes-30').check();
  await page.getByText('Changed from 20 to 30 minutes').waitFor();
  const cancelled = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await page.locator('dialog[open]').getByText('every assignment in it is cleared').waitFor();
    await inDialog(page, 'Cancel').click();
    await page.waitForTimeout(300);
  });
  equal([cancelled.length, await assigned(), await page.locator('#slotMinutes-30').isChecked()], [0, had, true], 'after Cancel');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await inDialog(page, 'Save Changes').click();
    await page.getByText('Interview setup saved').waitFor();
  });
  equal([kinds(sent), sent[0].body.slotMinutes, await assigned(), (await apiCall('GET', '/api/interview-setup')).body.slotMinutes], [['PUT /api/interview-setup'], 30, 0, 30], 'after confirming');
  return `${had} assignments before, 0 after`;
});
await check('taking a room away asks first; adding one does not', async () => {
  await page.locator('#roomIds-room-c305').check();
  await page.locator('#roomIds-room-a103').uncheck();
  await button(page, 'Save Changes').click();
  await page.locator('dialog[open]').getByText('the assignments that no longer fit are cleared').waitFor();
  await inDialog(page, 'Save Changes').click();
  await page.getByText('Interview setup saved').waitFor();
  equal((await apiCall('GET', '/api/interview-setup')).body.rooms.filter((r) => r.selected).map((r) => r.id), ['room-a101', 'room-b203', 'room-c305'], 'selected rooms');
});
await check('TEST-ONLY intercepted answer (400 with fields): the messages are placed on the span, the room group and the position group; values are kept', async () => {
  await page.route('**/api/interview-setup', (route) => (route.request().method() !== 'PUT' ? route.continue() : route.fulfill({
    status: 400,
    contentType: 'application/json',
    body: JSON.stringify({ error: {
      code: 'VALIDATION_ERROR',
      message: 'TEST-ONLY: Some fields are not valid.',
      fields: [{ field: 'interviewers[1].availability[1].endTime', message: 'TEST-ONLY: span message' }, { field: 'roomIds[1]', message: 'TEST-ONLY: room message' }, { field: 'interviewers[0].positionIds[2]', message: 'TEST-ONLY: position message' }, { field: 'interviewers', message: 'TEST-ONLY: a field without an input' }],
      details: [],
    } }),
  })));
  await page.locator('#roomIds-room-a103').check();
  await button(page, 'Save Changes').click();
  await page.getByText('The interview setup was not saved').waitFor();
  equal([await errorOf(page, 'interviewers-1-availability-1-endTime'), await page.locator('#roomIds-error').innerText(), await page.locator('#interviewers-0-positionIds-error').innerText(), await page.locator('#roomIds-room-a103').isChecked()],
    ['TEST-ONLY: span message', 'TEST-ONLY: room message', 'TEST-ONLY: position message', true], 'placement and kept value');
  expect((await page.locator('[data-message]').innerText()).includes('a field without an input'), 'the message without an input is not shown');
  await page.locator('#interviewers-1-availability-0-remove').click();
  equal([await errorOf(page, 'interviewers-1-availability-0-endTime'), await value(page, 'interviewers-1-availability-0-startTime')], ['TEST-ONLY: span message', '15:00'], 'the message stays with its span');
  await page.unroute('**/api/interview-setup');
});
await check('the screens at 360, 768 and 1280 px', async () => {
  await page.reload();
  await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  const setup = await atThreeWidths(page, 'c4 interview setup');
  await page.goto(`${APP}/executive/campaign`);
  await page.locator('#name').waitFor();
  return setup + await atThreeWidths(page, 'c3 manage campaign closed early');
});

say('');
await check('what the pages sent during the whole run', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/campaign', 'GET /api/campaign/draft', 'PUT /api/campaign/draft',
  'POST /api/campaign/publish', 'POST /api/campaign/close-applications', 'GET /api/interview-setup', 'PUT /api/interview-setup',
]));
say('');
say('Requests that changed something, as the mock logged them (the PATCH and schedule lines are the preparation of the draft schedule by this script):');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c3-c4-default.txt');
