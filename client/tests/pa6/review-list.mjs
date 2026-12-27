// PA#6, F7: the application list with more than one page, on the real back end, and the layout of
// the F5 to F7 screens at every width. See README.md beside this file.
//
// The PA6 demonstration dataset starts with no application, and the main flow creates two, which
// cannot fill a page. This script starts from the default dataset (nine applications) and sends
// eight more through the documented API before the first check, all at the same instant of the demo
// clock: seventeen applications, four pages of five. Every later change is made on the screen.
import { readFile } from 'node:fs/promises';
import { startPa6 } from './real-backend.mjs';

const pa6 = await startPa6({ dataset: 'default' });
const { lib, API, APP, read, tokenOf } = pa6;
const { check, equal, expect, finish, focused, makePdf, measure, OUT, say, sentDuring, signedInPage } = lib;

const button = (page, name) => page.getByRole('button', { name, exact: true });
const addressOf = (page) => page.url().slice(APP.length);
/** The element the focus ends on. The app moves it after the next render, so it is waited for, not read at once. */
const focusOn = async (page, selector) => {
  await page.waitForFunction((s) => document.activeElement.matches(s), selector, { timeout: 2000 }).catch(() => {});
  return focused(page);
};
const ids = (items) => items.map((a) => a.id);
const search = (query) => { const text = new URLSearchParams(query).toString(); return text ? `?${text}` : ''; };
const list = async (query = {}) => (await read(`/api/applications${search(query)}`)).body;

// ---- eight more applications, with the longest values the form accepts for two of them
const LONG_CV = `CV_Nguyen-Tran-Bao-Anh_ung-tuyen-${'ban-cuoi-cung-'.repeat(5)}2026.pdf`;
const long = { email: `${'ten.rat.dai.cua.sinh.vien.'.repeat(3)}bao.anh@student.clubflow.test`, phone: '+84901234501234', cv: LONG_CV,
  motivation: `${Array.from({ length: 299 }, (_, i) => ['Em', 'muốn', 'góp', 'sức', 'cho', 'truyền', 'thông'][i % 7]).join(' ')} https://portfolio.example.invalid/${'mot-duong-dan-rat-dai/'.repeat(8)}` };
lib.ACCOUNTS.studentEmpty = ['studentempty@clubflow.test', 'studentempty-demo'];
for (const [account, positions, values] of [['studentA', ['pos-design', 'pos-events'], long], ['studentB', ['pos-content', 'pos-comms', 'pos-events'], {}], ['studentEmpty', ['pos-content', 'pos-comms', 'pos-design'], {}]]) {
  for (const positionId of positions) {
    const form = new FormData();
    for (const [name, value] of Object.entries({ positionId, email: values.email ?? 'student@clubflow.test', phone: values.phone ?? '0901234501', motivation: values.motivation ?? 'A synthetic statement.' })) form.append(name, value);
    for (const id of ['win-1', 'win-2', 'win-3', 'win-4', 'win-5']) form.append('availabilityWindowIds', id);
    form.append('cv', new File([makePdf(30 * 1024, 'Synthetic CV')], values.cv ?? 'cv.pdf', { type: 'application/pdf' }));
    const response = await fetch(`${API}/api/my/applications`, { method: 'POST', headers: { Authorization: await tokenOf(account) }, body: form });
    if (response.status !== 201) throw new Error(`preparation: ${account} ${positionId}: ${response.status} ${await response.text()}`);
  }
}

say('PA#6 F7: the application list with several pages, and the layout of F5 to F7. Real back end: Express (server/src/start.js) on PostgreSQL, default dataset and eight more applications, in a schema of this run.');
say(`App: ${APP} (client/dist behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);

const { page } = await signedInPage('exec', '/executive/applications');
page.setDefaultTimeout(10000);
const rows = (p = page) => p.locator('.review-row-id').allInnerTexts();
const stats = () => page.locator('[data-stat]').evaluateAll((all) => all.map((dd) => Number(dd.textContent)));
const pageNow = () => page.locator('.page-current').innerText();
/** Waits until the address holds `query` and the list has answered for it. */
async function at(query) {
  await page.waitForFunction((text) => location.search === text, search(query));
  await page.waitForFunction(() => { const r = document.querySelector('.review-results'); return r && !r.hasAttribute('aria-busy'); });
}
async function open(address) {
  await page.goto(APP + address);
  await page.locator('.review-row, .state-empty').first().waitFor();
}
/** The rows of every page, reached with Next page. */
async function everyPage() {
  const pages = [await rows()];
  while (await page.getByRole('link', { name: 'Next page' }).count()) {
    const n = pages.length + 1;
    await page.getByRole('link', { name: 'Next page' }).click();
    await page.waitForFunction((k) => (document.querySelector('.page-current') || {}).textContent === `Page ${k}`, n);
    await page.waitForFunction(() => !document.querySelector('.review-results').hasAttribute('aria-busy'));
    pages.push(await rows());
  }
  return pages;
}

say('');
say('Pages, orders, filters and the search');
await check('LIST-01 four pages of seventeen applications, eight of them sent at the same instant: every application once, the last page short; Previous page, a page number and a reload lead to the same rows', async () => {
  await open('/executive/applications');
  const all = (await list({ pageSize: 50 })).items;
  equal([all.length, Math.max(...[...Map.groupBy(all, (a) => a.submittedAt).values()].map((same) => same.length))], [17, 8], 'the data');
  const pages = await everyPage();
  equal([pages.map((p) => p.length), pages.flat()], [[5, 5, 5, 2], ids(all)], 'the pages');
  equal([await page.getByText('17 applications match. Showing 16–17, page 4 of 4.').count(), addressOf(page)], [1, '/executive/applications?page=4'], 'the last page');
  await page.getByRole('link', { name: 'Previous page' }).click();
  await at({ page: 3 });
  equal([await rows(), await pageNow()], [pages[2], 'Page 3'], 'Previous page');
  await page.reload();
  await page.locator('.review-row').first().waitFor();
  equal(await rows(), pages[2], 'after a reload');
  await page.getByRole('link', { name: 'Page 1', exact: true }).click();
  await at({});
  equal([await rows(), await page.getByRole('link', { name: 'Previous page' }).count()], [pages[0], 0], 'Page 1');
});
await check('LIST-02 each of the four orders through all its pages is the order of the API; two applications of one student, or of one instant, are ordered by their id', async () => {
  for (const sort of ['-submittedAt', 'applicantName', '-applicantName', 'submittedAt']) {
    await page.locator('#sort').selectOption(sort);
    await at(sort === 'submittedAt' ? {} : { sort });
    const shown = (await everyPage()).flat();
    equal([shown, new Set(shown).size], [ids((await list({ sort, pageSize: 50 })).items), 17], sort);
  }
});
await check('LIST-03 from the last page, a filter, another order, a search or another page size each start at page 1; the statistics never change', async () => {
  const before = await stats();
  const last = async () => { await open('/executive/applications?page=4'); equal(await pageNow(), 'Page 4', 'the start'); };
  await last();
  await page.locator('#status').selectOption('submitted');
  await at({ status: 'submitted' });
  equal(await rows(), ids((await list({ status: 'submitted' })).items), 'status');
  await last();
  await page.locator('#sort').selectOption('-applicantName');
  await at({ sort: '-applicantName' });
  equal(await pageNow(), 'Page 1', 'order');
  await last();
  await page.locator('#q').pressSequentially('bao anh', { delay: 30 });
  await at({ q: 'bao anh' });
  equal(await rows(), ids((await list({ q: 'bao anh' })).items), 'search');
  await page.locator('#positionId').selectOption('pos-design');
  await at({ q: 'bao anh', positionId: 'pos-design' });
  equal([(await rows()).length, await page.locator('.pagination').count()], [1, 0], 'search and position: one row, no pages');
  await last();
  await page.locator('#pageSize').selectOption('20');
  await at({ pageSize: 20 });
  equal([(await rows()).length, await page.locator('.pagination').count(), await stats()], [17, 0, before], 'page size, and the statistics');
});
await check('LIST-04 a search changed letter by letter ends on the rows of the last text; a search without a match says so and offers a way back', async () => {
  await open('/executive/applications');
  const sent = await sentDuring(page, async () => {
    await page.locator('#q').pressSequentially('minh quân', { delay: 60 });
    await at({ q: 'minh quân' });
  });
  equal([await rows(), sent.at(-1).search.includes('q=minh+qu%C3%A2n')], [ids((await list({ q: 'minh quân' })).items), true], 'the rows');
  await page.locator('#q').fill('không có ai');
  await page.getByText('No application matches').waitFor();
  equal([await rows(), await page.getByText('No applications match the search and filters.').count()], [[], 1], 'no match');
  await page.locator('.review-results').getByRole('link', { name: 'Clear search and filters' }).click();
  await at({});
  equal([(await rows()).length, await page.locator('#q').inputValue()], [5, ''], 'cleared');
});

say('');
say('The drawer from a page of the list');
await check('LIST-05 an application opened from page 2 of a filtered, sorted list: closing it, Back and a reload keep the search, both filters, the order, the page and the page size', async () => {
  const query = { status: 'submitted', sort: '-submittedAt', page: 2 };
  await open(`/executive/applications${search(query)}`);
  const before = await rows();
  await page.locator(`#row-${before[1]}`).click();
  await page.locator(`.drawer #drawer-title:has-text("Application ${before[1]}")`).waitFor();
  equal([await rows(), new URL(page.url()).search], [before, search(query)], 'with the drawer open');
  await page.reload();
  await page.locator('#internalNote').waitFor();
  await page.locator('.review-row').first().waitFor();
  equal(await rows(), before, 'after a reload');
  await page.getByRole('link', { name: `Close application ${before[1]}` }).click();
  await page.locator('.drawer').waitFor({ state: 'detached' });
  equal([await rows(), addressOf(page), await page.locator('#status').inputValue(), await page.locator('#sort').inputValue(), await pageNow(), await focusOn(page, `#row-${before[1]}`)],
    [before, `/executive/applications${search(query)}`, 'submitted', '-submittedAt', 'Page 2', `row-${before[1]}`], 'after Close');
  await page.goBack();
  await page.locator('#internalNote').waitFor();
  equal(await rows(), before, 'after Back');
});
await check('LIST-06 four rows pressed one after another without waiting: the drawer ends on the last one, with its own name, statement and CV', async () => {
  await open('/executive/applications?pageSize=20');
  for (const id of ['A01', 'A10', 'A03', 'A11']) await page.locator(`#row-${id}`).click({ noWaitAfter: true });
  await page.locator('#internalNote').waitFor();
  await page.getByRole('link', { name: 'Open the CV in a new tab' }).waitFor();
  const last = (await read('/api/applications/A11')).body;
  const drawer = await page.locator('.drawer').innerText();
  equal([await page.locator('.drawer').count(), await page.locator('.cv-viewer').getAttribute('data-application'), drawer.includes(last.fullName), drawer.includes(last.positionTitle), drawer.includes(last.cvFileName), addressOf(page)],
    [1, 'A11', true, true, true, '/executive/applications/A11?pageSize=20'], 'the drawer');
});
await check('LIST-07 by the keyboard alone: Enter on a row opens it and moves to its heading, Tab reaches Close, Enter closes it and returns to the row', async () => {
  await open('/executive/applications');
  await page.locator('#row-A02').focus();
  await page.keyboard.press('Enter');
  await page.locator('#internalNote').waitFor();
  const heading = await focusOn(page, '#drawer-title');
  await page.keyboard.press('Tab');
  const close = await page.evaluate(() => document.activeElement.getAttribute('aria-label'));
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  await page.keyboard.press('Enter');
  await page.locator('.drawer').waitFor({ state: 'detached' });
  equal([heading, close, outline !== 'none', await focusOn(page, '#row-A02')], ['drawer-title', 'Close application A02', true, 'row-A02'], 'the focus');
});
await check('LIST-08 a decision empties the last page of the submitted applications: the list moves to the page before it, says so, and the statistics add up', async () => {
  const query = { status: 'submitted', page: 3 };
  await open(`/executive/applications${search(query)}`);
  const last = await rows();
  const start = await stats();
  expect(last.length === 1, `one application on the last page: ${last}`);
  await page.locator(`#row-${last[0]}`).click();
  await page.locator('#internalNote').waitFor();
  await button(page, 'Shortlist Candidate').click();
  await page.getByText('Application shortlisted').waitFor();
  await at({ status: 'submitted', page: 2 });
  await page.getByText('Page 3 has no applications, so page 2 is shown.').waitFor();
  const [applications, applicants, submitted, shortlisted, rejected] = start;
  equal([await stats(), (await rows()).length], [[applications, applicants, submitted - 1, shortlisted + 1, rejected], 5], 'statistics and rows');
});

say('');
say('Export CSV');
await check('LIST-09 the file holds every application of the search and the filters, on all pages, in the chosen order, with the names as they are written, and says how many; nothing is changed', async () => {
  const before = await list({ pageSize: 50 });
  for (const query of [{ sort: '-applicantName', page: 2 }, { q: 'bao anh', sort: '-submittedAt' }, { status: 'rejected' }]) {
    await open(`/executive/applications${search(query)}`);
    const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Export CSV').click()]);
    const text = await readFile(await download.path(), 'utf8');
    const lines = text.slice(1).split('\r\n').filter(Boolean).map((line) => line.slice(1, -1).split('","'));
    const { page: _page, ...filters } = query;
    const items = (await list({ ...filters, pageSize: 50 })).items;
    equal([download.suggestedFilename(), text.charCodeAt(0), lines[0].length], ['clubflow-applications.csv', 0xfeff, 7], 'the file');
    equal(lines.slice(1), items.map((a) => [a.id, a.studentId, a.applicantName, a.positionTitle, a.department, a.submittedAt, a.screeningStatus]), `the rows of ${search(query)}`);
    await page.getByText(`clubflow-applications.csv, with ${items.length} applications.`).waitFor();
  }
  equal(await list({ pageSize: 50 }), before, 'the applications afterwards');
});

say('');
say('The layout of F5 to F7 with long names, a 300-word statement and a long file name');
const WIDTHS = [360, 390, 768, 820, 1024, 1100, 1280, 1440];
/** Words broken in the middle, and text wider than its own box, which the page width does not show. */
const textProblems = (p) => p.evaluate(() => {
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const problems = new Set();
  const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const { data, parentElement: el } = walker.currentNode;
    if (!el || el.tagName === 'OPTION' || !shown(el)) continue;
    // whole words between spaces; an address or a file name, one long run of signs, may break anywhere
    for (const m of data.matchAll(/(?<!\S)[\p{L}\p{M}]{2,24}(?=[,.;:!?)]*(?:\s|$))/gu)) {
      const range = document.createRange();
      range.setStart(walker.currentNode, m.index);
      range.setEnd(walker.currentNode, m.index + m[0].length);
      if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) problems.add(`"${m[0]}" is broken in the middle`);
    }
  }
  for (const el of document.querySelectorAll('main :is(dt, dd, p, h1, h2, h3, li, button, .btn, .badge)'))
    if (shown(el) && el.clientWidth && getComputedStyle(el).overflowX === 'visible' && el.scrollWidth > el.clientWidth + 1) problems.add(`"${el.textContent.trim().slice(0, 30)}" is wider than its box (${el.scrollWidth} > ${el.clientWidth} px)`);
  // the chosen option of a select, with room for the arrow
  const pen = document.createElement('canvas').getContext('2d');
  for (const el of document.querySelectorAll('main select')) {
    const style = getComputedStyle(el);
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const text = el.selectedOptions[0].text;
    const needed = Math.ceil(pen.measureText(text).width) + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 22;
    if (shown(el) && needed > el.clientWidth) problems.add(`"${text}" does not fit in its select (${needed} > ${el.clientWidth} px)`);
  }
  return [...problems];
});
const student = (await signedInPage('studentA', '/applicant/applications')).page;
// the application form after a refusal: every message on the screen, 301 words, a long file name
const form = (await signedInPage('studentEmpty', '/applicant/apply/pos-events')).page;
await form.locator('#motivation').fill(`${long.motivation} một`);
await form.locator('#email').fill(`${long.email} `.replace('@', ' at '));
await form.locator('#phone').fill('123');
await form.locator('#window-win-1').check();
await form.locator('#cv').setInputFiles(lib.fileOf(LONG_CV, Buffer.from('not a PDF')));
await button(form, 'Submit application').click();
await form.locator('#availabilityWindowIds-error').waitFor();
for (const [name, p, address, ready] of [
  ['Application Review', page, '/executive/applications', '.review-row'],
  ['Application Review with the drawer open', page, '/executive/applications/A10?sort=-submittedAt', '.cv-viewer .button-row'],
  ['the application form after a refusal', form, null, '#motivation-error'],
  ['My applications', student, '/applicant/applications', '.my-application'],
  ['one of my applications', student, '/applicant/applications/A10', '.cv-viewer .button-row'],
]) {
  await check(`LAYOUT ${name}: at ${WIDTHS.join(', ')} px no sideways scrolling, no word broken in the middle, no text outside its box or cut in a select, every field labelled, headings in order, targets of 44 px`, async () => {
    if (address) await p.goto(APP + address);
    const problems = [];
    for (const width of WIDTHS) {
      await p.setViewportSize({ width, height: 900 });
      await p.locator(ready).first().waitFor();
      await p.waitForTimeout(150);
      const m = await measure(p);
      if (m.scrollWidth > m.clientWidth || m.beyondRight) problems.push(`@${width}: ${m.scrollWidth} px of content`);
      if (m.h1 !== 1 || m.skippedLevel) problems.push(`@${width}: headings ${m.headings}`);
      if (m.unlabelled) problems.push(`@${width}: ${m.unlabelled} field(s) without a label`);
      if (m.small.length) problems.push(`@${width}: ${m.small.join(', ')}`);
      problems.push(...(await textProblems(p)).slice(0, 4).map((text) => `@${width}: ${text}`));
      if (OUT) await p.screenshot({ path: `${OUT}/shots/${name.toLowerCase().replace(/[^a-z]+/g, '-')}-${width}.png`, fullPage: true });
    }
    await p.setViewportSize({ width: 1280, height: 900 });
    expect(problems.length === 0, problems.join('\n'));
  });
}

if (pa6.interrupted()) await pa6.never;
await pa6.stop();
await finish('review-list.txt');
