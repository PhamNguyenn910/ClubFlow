// F7 on Express and PostgreSQL. The PA6 main flow creates two applications, which cannot fill a
// second page, so these tests start from the default dataset (nine applications) and send nine
// more through the API: eighteen, nine of them at the same instant, because the demo clock does
// not tick. The PA6 dataset itself is not changed for them. The examples of the contract are
// checked by screening.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';
import { configurationOf, dump, refusedFields } from '../testing/pa6.js';

const SORTS = ['submittedAt', '-submittedAt', 'applicantName', '-applicantName'];
const search = query => { const text = new URLSearchParams(query).toString(); return text ? '?' + text : ''; };

/** Eighteen applications; `call` signs as the Executive, `list` and `everyPage` read GET /api/applications. */
async function manyApplications(t) {
  const fx = await fixture(t);
  const exec = await login(fx.http, 'exec');
  const call = (method, path, json) => fx.http[method]('/api/' + path).set('Authorization', exec).send(json);
  for (const [account, positions] of [['studenta', ['pos-design', 'pos-events']], ['studentb', ['pos-content', 'pos-comms', 'pos-events']],
    ['studentempty', ['pos-content', 'pos-comms', 'pos-design', 'pos-events']]]) {
    const token = await login(fx.http, account);
    for (const positionId of positions) {
      await fx.http.post('/api/my/applications').set('Authorization', token).field('positionId', positionId)
        .field('email', account + '@clubflow.test').field('phone', '0901234501').field('motivation', `Statement for ${positionId}.`)
        .field('availabilityWindowIds', ['win-1', 'win-2', 'win-3']).attach('cv', Buffer.from('%PDF-sample'), 'cv.pdf').expect(201);
    }
  }
  const list = async (query = {}) => (await call('get', 'applications' + search(query)).expect(200)).body;
  const everyPage = async (query, pageSize) => {
    const pages = [];
    for (let page = 1; page === 1 || page <= pages[0].pagination.totalPages; page += 1) pages.push(await list({ ...query, page, pageSize }));
    return pages;
  };
  return { ...fx, exec, call, list, everyPage };
}
const ids = items => items.map(a => a.id);
const countsOf = answer => Object.fromEntries(answer.stats.map(s => [s.key, s.count]));

test('F7 the pages of every order and filter hold each matching application once, also when nine were submitted at the same instant', async t => {
  const { list, everyPage } = await manyApplications(t);
  const all = (await list({ pageSize: 50 })).items;
  assert.equal(all.length, 18);
  const instants = Map.groupBy(all, a => a.submittedAt);
  assert.equal(Math.max(...[...instants.values()].map(same => same.length)), 9);
  const collator = new Intl.Collator('vi');
  const byId = (a, b) => (a.id < b.id ? -1 : 1);
  const order = { submittedAt: (a, b) => a.submittedAt.localeCompare(b.submittedAt) || byId(a, b), applicantName: (a, b) => collator.compare(a.applicantName, b.applicantName) || byId(a, b) };
  for (const filter of [{}, { status: 'submitted' }, { status: 'rejected' }, { positionId: 'pos-design' }, { q: 'quân', status: 'submitted' }]) {
    const matching = all.filter(a => (!filter.status || a.screeningStatus === filter.status) && (!filter.positionId || a.positionId === filter.positionId)
      && (!filter.q || a.applicantName.toLowerCase().includes(filter.q)));
    assert.ok(matching.length > 0, JSON.stringify(filter));
    for (const sort of SORTS) {
      const expected = matching.toSorted(order[sort.replace('-', '')]);
      if (sort.startsWith('-')) expected.reverse();
      for (const pageSize of [1, 5, 7, 50]) {
        const pages = await everyPage({ ...filter, sort }, pageSize);
        assert.deepEqual(ids(pages.flatMap(p => p.items)), ids(expected), `${JSON.stringify(filter)} ${sort} by ${pageSize}`);
        assert.deepEqual(pages[0].pagination, { page: 1, pageSize, totalItems: matching.length, totalPages: Math.ceil(matching.length / pageSize) });
        assert.ok(pages.slice(0, -1).every(p => p.items.length === pageSize), 'only the last page may be short');
      }
    }
  }
  // the same page asked for twice is the same page
  assert.deepEqual(await list({ page: 3 }), await list({ page: 3 }));
  assert.deepEqual([(await list({ page: 4 })).items.length, (await list({ page: 5 })).items, (await list({ page: 5 })).pagination.totalPages], [3, [], 4]);
});

test('F7 the search reads id, name, student ID, position and department, ignores case, accents and spacing, and treats every character as itself', async t => {
  const { list, call } = await manyApplications(t);
  const all = (await list({ pageSize: 50 })).items;
  const found = async query => ids((await list({ pageSize: 50, ...query })).items);
  const having = test => ids(all.filter(test));
  const studentA = having(a => a.studentId === 'S241001');
  assert.equal(studentA.length, 4);
  for (const q of ['Nguyễn Trần Bảo Anh', 'nguyen tran bao anh', 'NGUYỄN  TRẦN   bảo anh', '  Bảo Anh  ', 'Bảo Anh'.normalize('NFD'), 'S241001', 's241001']) assert.deepEqual(await found({ q }), studentA, q);
  assert.deepEqual(await found({ q: 'a01' }), ['A01']);
  assert.deepEqual(await found({ q: 'event coord' }), having(a => a.positionId === 'pos-events'));
  assert.deepEqual(await found({ q: 'content & comm' }), having(a => a.department === 'Content & Communications'));
  for (const q of ['%', '_', 'A_1', '.*', '\\', "' OR 1=1 --", 'không có ai']) assert.deepEqual(await found({ q }), [], q);
  assert.deepEqual(await found({ q: '' }), ids(all));
  assert.deepEqual(await found({ q: 'bao anh', positionId: 'pos-design' }), having(a => a.studentId === 'S241001' && a.positionId === 'pos-design'));
  assert.deepEqual(await found({ q: 'bao anh', status: 'rejected' }), []);
  assert.deepEqual(await found({ positionId: 'pos-nothing' }), []);
  assert.deepEqual(refusedFields(await call('get', 'applications' + search({ q: 'a'.repeat(101), status: 'passed', sort: 'name', page: '0', pageSize: '51' })).expect(400)), ['q', 'status', 'sort', 'page', 'pageSize']);
});

test('F7 the statistics count the whole campaign whatever is searched: applications and different students, and the three statuses add up after every decision', async t => {
  const { list, call } = await manyApplications(t);
  const all = (await list({ pageSize: 50 })).items;
  const expected = { applications: 18, applicants: new Set(all.map(a => a.studentId)).size, submitted: 12, shortlisted: 4, rejected: 2 };
  assert.ok(expected.applicants < 18); // one student with two applications is one applicant
  for (const query of [{}, { q: 'bao anh' }, { q: 'nobody' }, { status: 'rejected' }, { positionId: 'pos-design', page: 9 }]) assert.deepEqual(countsOf(await list(query)), expected, JSON.stringify(query));
  // the last page of a filter shrinks and then disappears under decisions
  const lastPage = { status: 'submitted', page: 3, pageSize: 5 };
  const before = await list(lastPage);
  assert.deepEqual([before.items.length, before.pagination.totalPages], [2, 3]);
  for (const [i, id] of ids(before.items).entries()) {
    const screeningStatus = i % 2 ? 'rejected' : 'shortlisted';
    await call('patch', 'applications/' + id, { screeningStatus }).expect(200);
    expected.submitted -= 1;
    expected[screeningStatus] += 1;
    const now = await list(lastPage);
    assert.deepEqual([countsOf(now), now.pagination.totalItems, now.items.length], [expected, expected.submitted, 1 - i]);
    assert.equal(now.stats.slice(2).reduce((sum, s) => sum + s.count, 0), 18);
  }
  assert.equal((await list(lastPage)).pagination.totalPages, 2);
});

test('R4 a note, a decision or a changed decision touches one screening record and nothing else; what is refused changes nothing', async t => {
  const { call, pool, config } = await manyApplications(t);
  /** The rows of the database that differ after `action`. */
  const changed = async action => {
    const before = await dump(pool);
    await action();
    const after = await dump(pool);
    return Object.keys(after).flatMap(table => after[table].flatMap((row, i) => {
      const old = before[table][i];
      const keys = Object.keys(row).filter(key => JSON.stringify(row[key]) !== JSON.stringify(old?.[key]));
      return keys.length ? [[table, row.application_id ?? row.id, keys]] : [];
    }));
  };
  const patch = (id, body, status = 200) => () => call('patch', 'applications/' + id, body).expect(status);
  const studentsOther = 'A02'; // A01 and A02 are two applications of one student
  assert.deepEqual(await changed(patch('A01', { internalNote: '  Đọc lại phần "kinh nghiệm", dòng 2,\nrồi quyết định.  ' })), [['screening', 'A01', ['internal_note']]]);
  assert.deepEqual(await changed(patch('A01', { screeningStatus: 'shortlisted' })), [['screening', 'A01', ['status', 'decided_at']]]);
  assert.deepEqual(await changed(patch(studentsOther, { screeningStatus: 'rejected', screeningMessage: 'Cảm ơn bạn.', internalNote: 'Second note.' })), [['screening', 'A02', ['status', 'decided_at', 'internal_note', 'message']]]);
  assert.deepEqual(await changed(patch(studentsOther, { screeningMessage: 'Cảm ơn bạn đã ứng tuyển.' })), [['screening', 'A02', ['message']]]);
  assert.deepEqual(await changed(patch(studentsOther, { screeningStatus: 'shortlisted' })), [['screening', 'A02', ['status', 'message']]]); // the message goes with the rejection; the demo clock did not move
  assert.deepEqual(await changed(patch('A01', { internalNote: '' })), [['screening', 'A01', ['internal_note']]]);
  for (const [body, fields] of [[{}, ['body']], [{ screeningStatus: 'submitted' }, ['screeningStatus']], [{ screeningStatus: 'passed' }, ['screeningStatus']], [{ screeningStatus: null }, ['screeningStatus']],
    [{ internalNote: 'x'.repeat(1001) }, ['internalNote']], [{ screeningMessage: 'Only with a rejection.' }, ['screeningMessage']], [{ screeningStatus: 'rejected', screeningMessage: 'x'.repeat(301) }, ['screeningMessage']]]) {
    let answer;
    assert.deepEqual(await changed(async () => { answer = await call('patch', 'applications/A01', body).expect(400); }), [], JSON.stringify(body));
    assert.deepEqual(refusedFields(answer), fields, JSON.stringify(body));
  }
  // the note as another server process would read it: a new app that shares nothing but the database
  await call('patch', 'applications/A01', { internalNote: 'Đọc lại, "kinh nghiệm".\nDòng 2.' }).expect(200);
  const { createApp } = await import('../src/app.js');
  const { default: request } = await import('supertest');
  const again = request(createApp({ config, pool }));
  const read = await again.get('/api/applications/A01').set('Authorization', await login(again, 'exec')).expect(200);
  assert.deepEqual([read.body.screening.internalNote, read.body.screening.status], ['Đọc lại, "kinh nghiệm".\nDòng 2.', 'shortlisted']);
});

/** The records of a CSV text: quoted values, doubled quotes, commas and line breaks inside values. */
function records(text) {
  const rows = [[]];
  let rest = text;
  while (rest) {
    const value = /^"((?:[^"]|"")*)"(,|\r\n)/.exec(rest);
    assert.ok(value, `not a quoted value: ${rest.slice(0, 40)}`);
    rows.at(-1).push(value[1].replaceAll('""', '"'));
    if (value[2] !== ',') rows.push([]);
    rest = rest.slice(value[0].length);
  }
  assert.deepEqual(rows.pop(), [], 'the file ends with a line end');
  return rows;
}

test('F7 S4 the export holds every matching application of every page, in the chosen order, survives commas, quotes and line breaks, changes nothing and is for the Executive only', async t => {
  const { call, http, everyPage, pool } = await manyApplications(t);
  // a title with every character a CSV has to protect
  const title = 'Content Writer, "Stories"\nand interviews';
  const copy = configurationOf((await call('get', 'campaign/draft').expect(200)).body);
  copy.positions = copy.positions.map(p => (p.id === 'pos-content' ? { ...p, title } : p));
  await call('post', 'campaign/publish', copy).expect(200);
  await call('patch', 'applications/A01', { internalNote: 'Private note, not for a file.' }).expect(200);
  const stored = await dump(pool);
  for (const query of [{}, { status: 'submitted', sort: '-applicantName' }, { q: 'bao anh' }, { positionId: 'pos-content', sort: '-submittedAt' }, { q: 'nobody' }]) {
    const file = await call('get', 'exports/applications' + search(query)).expect(200);
    assert.deepEqual([file.headers['content-type'], file.headers['content-disposition']], ['text/csv; charset=utf-8', 'attachment; filename="clubflow-applications.csv"']);
    assert.ok(file.text.startsWith('\uFEFF'), 'a byte-order mark, so that a spreadsheet reads the Vietnamese names');
    const [header, ...rows] = records(file.text.slice(1));
    assert.deepEqual(header, ['Application ID', 'Student ID', 'Applicant', 'Position', 'Department', 'Submitted at', 'CV screening']);
    const items = (await everyPage(query, 5)).flatMap(p => p.items);
    assert.deepEqual(rows, items.map(a => [a.id, a.studentId, a.applicantName, a.positionTitle, a.department, a.submittedAt, a.screeningStatus]), JSON.stringify(query));
    for (const hidden of ['Private note', '@clubflow.test', '0901234501', 'Statement for']) assert.ok(!file.text.includes(hidden), hidden);
  }
  const everything = records((await call('get', 'exports/applications').expect(200)).text.slice(1));
  assert.equal(everything.length, 19); // more than one page of the screen
  assert.ok(everything.some(row => row[3] === title) && everything.some(row => row[2] === 'Nguyễn Trần Bảo Anh'));
  assert.deepEqual(await dump(pool), stored);
  assert.deepEqual(refusedFields(await call('get', 'exports/applications?status=passed').expect(400)), ['status']);
  await http.get('/api/exports/applications').expect(401);
  for (const account of ['studenta', 'int-content']) await http.get('/api/exports/applications').set('Authorization', await login(http, account)).expect(403);
});
