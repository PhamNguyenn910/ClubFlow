// Optional browser check of C3 and C4 in the slow, error and empty modes of the mock (the normal
// mode is what the other checks run in). See README.md beside this file.
import {
  APP, atThreeWidths, browserRequests, check, equal, executivePage, expect, finish, mark, sameDocument, say, sentDuring, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const value = (page, id) => page.locator(`#${id}`).inputValue();
const session = (page) => page.evaluate(() => localStorage.getItem('clubflow.session') !== null);
const openCampaign = async (page) => {
  await page.goto(`${APP}/executive/campaign`);
  await page.locator('#name').waitFor();
};
const openSetup = async (page) => {
  await page.goto(`${APP}/executive/interview-setup`);
  await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
};

say(`C3 and C4 in the slow, error and empty modes. App: ${APP}; the mock API is restarted by this script for each mode.`);
say(`Every address except localhost is blocked. ${new Date().toISOString()}`);
await startApp();

say('');
say('MOCK_MODE=slow');
await startMock({ MOCK_MODE: 'slow' });
const { page } = await executivePage('/executive/campaign');
await check('Manage campaign: a loading state while the two requests are out, then the form; each request once', async () => {
  const sent = await sentDuring(page, async () => {
    await page.reload();
    await page.getByRole('status').getByText('Loading the campaign…').waitFor({ timeout: 1500 });
    equal([await page.locator('h1').innerText(), await page.locator('#name').count()], ['Manage campaign', 0], 'while loading');
    await page.locator('#name').waitFor();
  });
  equal(kinds(sent).sort(), ['GET /api/auth/me', 'GET /api/campaign', 'GET /api/campaign/draft'], 'requests');
});
await check('Save as Draft: the button says Saving…, the form is switched off while the request is out, and submitting again sends nothing more', async () => {
  await page.locator('#positions-0-quota').fill('4');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save as Draft').click();
    await button(page, 'Saving…').waitFor({ timeout: 1000 });
    equal([await button(page, 'Saving…').isDisabled(), await page.locator('#name').isDisabled(), await button(page, 'Publish Campaign').isDisabled(), await button(page, 'Preview Campaign').isDisabled()], [true, true, true, true], 'switched off while saving');
    await page.evaluate(() => document.querySelector('main form').requestSubmit()); // a second submission while the first is out
    await page.getByText('Draft saved').waitFor();
  });
  equal([kinds(sent), await page.locator('#name').isDisabled()], [['PUT /api/campaign/draft'], false], 'one request, form usable again');
});
await check('Close Applications: while the request is out the dialog stays, both its buttons are switched off, and one POST is sent', async () => {
  const sent = await sentDuring(page, async () => {
    await button(page, 'Close Applications').click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Close Applications', exact: true }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Closing…' }).waitFor({ timeout: 1000 });
    equal([await page.locator('dialog[open] button:disabled').count(), await page.locator('dialog[open] button').count()], [2, 2], 'dialog buttons switched off');
    await page.keyboard.press('Escape'); // must not close the dialog or cancel anything
    equal(await page.locator('dialog[open]').count(), 1, 'dialog after Escape');
    await page.getByText('Applications closed', { exact: true }).waitFor();
  });
  equal([kinds(sent), await page.locator('dialog[open]').count()], [['POST /api/campaign/close-applications'], 0], 'one request, dialog closed');
});
await check('Interview setup: a loading state, then the form; Save Changes says Saving… and sends one PUT', async () => {
  const loaded = await sentDuring(page, async () => {
    await page.goto(`${APP}/executive/interview-setup`);
    await page.getByRole('status').getByText('Loading the interview setup…').waitFor({ timeout: 1500 });
    await page.getByRole('heading', { name: 'Interviewers' }).waitFor();
  });
  equal(kinds(loaded).sort(), ['GET /api/auth/me', 'GET /api/campaign', 'GET /api/interview-setup'], 'requests of loading');
  await page.locator('#roomIds-room-a103').check();
  const sent = await sentDuring(page, async () => {
    await button(page, 'Save Changes').click();
    await button(page, 'Saving…').waitFor({ timeout: 1000 });
    equal([await button(page, 'Saving…').isDisabled(), await page.locator('#roomIds-room-a101').isDisabled()], [true, true], 'switched off while saving');
    await page.evaluate(() => document.querySelector('main form').requestSubmit());
    await page.getByText('Interview setup saved').waitFor();
  });
  equal(kinds(sent), ['PUT /api/interview-setup'], 'one request');
});

say('');
say('MOCK_MODE=error (every answer is 500 INTERNAL_ERROR; the session of the page stays)');
await startMock({ MOCK_MODE: 'error' });
for (const [name, path, title] of [['Manage campaign', '/executive/campaign', 'The campaign could not be loaded'], ['Interview setup', '/executive/interview-setup', 'The interview setup could not be loaded']]) {
  await check(`${name}: an error with Retry instead of the form; still signed in; Retry sends the requests again without a page load`, async () => {
    await page.goto(APP + path);
    await page.getByText(title).waitFor();
    await mark(page);
    equal([await page.locator('h1').innerText(), new URL(page.url()).pathname, await session(page), await page.locator('main input').count()], [name, path, true, 0], 'screen');
    const sizes = await atThreeWidths(page, `error ${name}`);
    const sent = await sentDuring(page, async () => {
      await button(page, 'Retry').click();
      await page.getByRole('status').waitFor({ timeout: 2000 }).catch(() => {});
      await page.getByText(title).waitFor();
      await page.waitForTimeout(300);
    });
    equal([sent.length, sent.every((r) => r.method === 'GET' && r.authorization === 'Bearer token-u-exec'), await sameDocument(page), new URL(page.url()).pathname], [2, true, true, path], 'Retry');
    return sizes;
  });
}
await startMock();
await openCampaign(page);
await page.locator('#description').fill('Edited before the server started failing.');
await startMock({ MOCK_MODE: 'error' });
await check('Manage campaign, requests that fail: Save as Draft and Publish Campaign each show the error; the values stay; no reload, no sign-in screen', async () => {
  await mark(page);
  const seen = [];
  for (const [name, title] of [['Save as Draft', 'The draft was not saved'], ['Publish Campaign', 'The campaign was not published']]) {
    await button(page, name).click();
    await page.getByText(title).waitFor();
    seen.push((await page.locator('[data-message]').innerText()).replace(/\s+/g, ' ').slice(0, 90));
    await page.waitForTimeout(200);
  }
  equal([await value(page, 'description'), await sameDocument(page), new URL(page.url()).pathname, await session(page)], ['Edited before the server started failing.', true, '/executive/campaign', true], 'after two failed requests');
  return `\n      ${seen.join('\n      ')}`;
});
await startMock();
await check('when the server answers again, Save as Draft works from the same page, without signing in again', async () => {
  await button(page, 'Save as Draft').click();
  await page.getByText('Draft saved').waitFor();
  equal([await value(page, 'description'), await sameDocument(page)], ['Edited before the server started failing.', true], 'value and no reload');
});
await startMock({ MOCK_MODE: 'error' });
await check('Close Applications that fails: the dialog closes, the error is shown on the page, the campaign stays as it was', async () => {
  await button(page, 'Close Applications').click();
  await page.locator('dialog[open]').getByRole('button', { name: 'Close Applications', exact: true }).click();
  await page.getByText('Applications were not closed').waitFor();
  equal([await page.locator('dialog[open]').count(), await button(page, 'Close Applications').count(), await sameDocument(page)], [0, 1, true], 'dialog, button, no reload');
});
await startMock();
await openSetup(page);
await page.locator('#roomIds-room-c305').check();
await startMock({ MOCK_MODE: 'error' });
await check('Interview setup, Save Changes that fails: the error is shown, the values stay; it works when the server answers again', async () => {
  await mark(page);
  await button(page, 'Save Changes').click();
  await page.getByText('The interview setup was not saved').waitFor();
  equal([await page.locator('#roomIds-room-c305').isChecked(), await sameDocument(page), await session(page)], [true, true, true], 'after the failed request');
  await startMock();
  await button(page, 'Save Changes').click();
  await page.getByText('Interview setup saved').waitFor();
  equal(await page.locator('#roomIds-room-c305').isChecked(), true, 'after the successful request');
});

say('');
say('MOCK_MODE=empty (every list of an answer is empty)');
await startMock({ MOCK_MODE: 'empty' });
const before = browserRequests.length;
await check('Manage campaign, default fixture: a published campaign that comes back without its lists is shown as an empty answer, not as an error; nothing that would overwrite it is offered', async () => {
  await page.goto(`${APP}/executive/campaign`);
  await page.locator('.state-empty', { hasText: 'No positions or availability windows to edit' }).waitFor();
  equal(await page.locator('[role="alert"]').count(), 0, 'alerts shown');
  const text = await page.locator('main').innerText();
  expect(text.includes('No positions yet') && text.includes('No availability windows yet') && text.includes('Saving is switched off'), 'empty messages');
  expect((await value(page, 'name')).length > 0 && (await page.locator('main input:enabled, main textarea:enabled').count()) === 0, 'the values are not shown read-only');
  for (const name of ['Save as Draft', 'Publish Campaign', 'Close Applications', 'Discard unpublished changes', 'Add position', 'Add window']) equal(await button(page, name).count(), 0, `${name} button`);
  const sizes = await atThreeWidths(page, 'empty c3 manage campaign');
  const sent = await sentDuring(page, async () => {
    await button(page, 'Load again').click();
    await page.getByText('No positions or availability windows to edit').waitFor();
    await page.waitForTimeout(300);
  });
  equal(kinds(sent).sort(), ['GET /api/campaign', 'GET /api/campaign/draft'], 'Load again');
  return sizes;
});
await check('Interview setup, default fixture: without rooms and interviewers the setup is shown as an empty answer, not as an error, with empty messages and no Save Changes', async () => {
  await page.goto(`${APP}/executive/interview-setup`);
  await page.locator('.state-empty', { hasText: 'No rooms or interviewers to set up' }).waitFor();
  equal(await page.locator('[role="alert"]').count(), 0, 'alerts shown');
  const text = await page.locator('main').innerText();
  expect(text.includes('No rooms were returned') && text.includes('No interviewers were returned'), 'empty messages');
  equal([await button(page, 'Save Changes').count(), await page.locator('main input[type="checkbox"]').count()], [0, 0], 'Save Changes, invented checkboxes');
  return atThreeWidths(page, 'empty c4 interview setup');
});
await check('nothing was changed in empty mode: the pages sent only GETs', async () => {
  equal(browserRequests.slice(before).filter((r) => r.method !== 'GET').length, 0, 'requests that were not GETs');
});
await startMock({ MOCK_MODE: 'empty', MOCK_FIXTURE: 'clean' });
await check('clean fixture: the same empty lists are a valid start, so the form stays editable; the setup asks for a published campaign', async () => {
  await page.goto(`${APP}/executive/campaign`);
  await page.locator('#name').waitFor();
  equal([await page.getByText('No positions or availability windows to edit').count(), await button(page, 'Save as Draft').count(), await button(page, 'Add position').count(), await page.locator('#name').isDisabled()], [0, 1, 1, false], 'Manage campaign');
  await page.goto(`${APP}/executive/interview-setup`);
  await page.getByText('Publish the campaign first').waitFor();
});
await finish('c3-c4-modes.txt');
