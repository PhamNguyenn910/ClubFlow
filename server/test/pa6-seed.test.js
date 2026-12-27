// The PA6 demonstration seed (npm run seed:pa6): the dataset the PA6 main flow starts from, the
// reset that restores it, and the guard that keeps it away from every other database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readdir, symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { fixture } from '../testing/fixture.js';
import { login } from '../testing/login.js';
import { dump, emptySchema, pa6Fixture } from '../testing/pa6.js';
import { seed } from '../src/db/seed.js';

const DEMO_ACCOUNTS = { exec: 'executive', studenta: 'applicant', studentb: 'applicant', studentempty: 'applicant',
  'int-comms': 'interviewer', 'int-content': 'interviewer', 'int-design': 'interviewer' };
const count = async (pool, table) => (await pool.query('SELECT count(*)::int AS n FROM ' + table)).rows[0].n;
const ENTRY = fileURLToPath(new URL('../src/db/seed-pa6.js', import.meta.url));
/** Runs the command as `npm run seed:pa6` does, with only the settings of `config`. */
const runCommand = (config, entry = ENTRY) => promisify(execFile)(process.execPath, [entry], {
  cwd: config.UPLOAD_DIR, // no .env there: the command reads only this environment
  env: { PATH: process.env.PATH, DATABASE_URL: config.DATABASE_URL, JWT_SECRET: config.JWT_SECRET,
    UPLOAD_DIR: config.UPLOAD_DIR, DEMO_NOW: config.DEMO_NOW, DEMO_CLOCK: config.DEMO_CLOCK },
}).then(out => ({ code: 0, ...out }), error => ({ code: error.code, stdout: error.stdout, stderr: error.stderr }));

test('PA6 seed starts from a prepared draft: nothing published, no application, schedule, decision or notification', async t => {
  const { http, pool } = await pa6Fixture(t);
  const exec = await login(http, 'exec');
  const get = path => http.get('/api/' + path).set('Authorization', exec);

  // nothing is public, and the Executive's working copy is a complete draft that was never published
  const none = await http.get('/api/campaign').expect(404);
  assert.equal(none.body.error.code, 'NOT_FOUND');
  const { body: copy } = await get('campaign/draft').expect(200);
  assert.deepEqual([copy.id, copy.status, copy.applicationState, copy.publishedAt, copy.closesAt, copy.hasUnpublishedChanges],
    ['camp-2026-pa6-demo', 'draft', 'unpublished', null, null, false]);
  assert.deepEqual(copy.locks, { opensOn: false, closesOn: false, interviewDate: false, availabilityWindows: false, all: false });
  assert.deepEqual(copy.positions.map(p => [p.title, p.applicationCount]),
    [['Content Writer', 0], ['Communications Officer', 0], ['Visual Designer', 0], ['Event Coordinator', 0]]);
  assert.ok(copy.availabilityWindows.length >= 3);
  // the prepared dates fit the demo clock: publishing them opens applications at once
  const today = copy.serverTime.slice(0, 10);
  assert.ok(copy.opensOn <= today && today <= copy.closesOn && copy.closesOn < copy.interviewDate, 'dates around ' + today);

  // interviewers, their availability and rooms are prepared; a position can only be assigned once it is published
  const { body: setup } = await get('interview-setup').expect(200);
  assert.deepEqual([setup.interviewDate, setup.slotMinutes, setup.locked], [null, 20, false]);
  assert.ok(setup.rooms.filter(room => room.selected).length >= 2, 'two rooms selected');
  assert.deepEqual(setup.interviewers.map(i => [i.id, i.positionIds]),
    [['u-int-comms', []], ['u-int-content', []], ['u-int-design', []]]);
  const free = id => setup.interviewers.find(i => i.id === id).availability
    .some(span => span.startTime <= '09:00' && span.endTime >= '09:40');
  assert.ok(free('u-int-comms') && free('u-int-content'), 'two interviewers free at the same time');

  // nothing that the main flow creates exists yet
  const { body: list } = await get('applications').expect(200);
  assert.deepEqual([list.items, list.stats.map(s => s.count)], [[], [0, 0, 0, 0, 0]]);
  const { body: schedule } = await get('schedule').expect(200);
  assert.deepEqual([schedule.state, schedule.rows, schedule.confirmedAt], ['none', [], null]);
  const { body: results } = await get('results').expect(200);
  assert.deepEqual([results.items, results.publishedAt, results.blockers.map(b => b.code)], [[], null, ['SCHEDULE_NOT_CONFIRMED']]);
  for (const table of ['positions', 'applications', 'cv_files', 'screening', 'draft_assignments', 'interviews',
    'assessments', 'decisions', 'notifications']) assert.equal(await count(pool, table), 0, table);
  const { rows: [row] } = await pool.query('SELECT published, published_results_at, next_application, next_notification FROM campaigns');
  assert.deepEqual(row, { published: null, published_results_at: null, next_application: 1, next_notification: 1 });

  // the seven demo accounts sign in with their roles; no account without a password is carried over
  for (const [name, role] of Object.entries(DEMO_ACCOUNTS)) {
    const { body } = await http.post('/api/auth/login')
      .send({ email: name + '@clubflow.test', password: name + '-demo' }).expect(200);
    assert.equal(body.user.role, role, name);
  }
  assert.equal(await count(pool, 'accounts'), Object.keys(DEMO_ACCOUNTS).length);
  assert.equal((await pool.query('SELECT count(*)::int AS n FROM accounts WHERE password_hash IS NULL')).rows[0].n, 0);
});

test('PA6 seed is repeatable: a second run restores the same rows and removes only the CVs it stored itself', async t => {
  const { http, pool, config } = await pa6Fixture(t);
  const { seedPa6 } = await import('../src/db/seed-pa6.js');
  const first = await dump(pool);

  // the flow moves on: the draft is published and Student A applies with a CV
  const exec = await login(http, 'exec');
  const { body: copy } = await http.get('/api/campaign/draft').set('Authorization', exec).expect(200);
  const configuration = { ...copy, positions: copy.positions.map(({ applicationCount, ...position }) => position) };
  await http.post('/api/campaign/publish').set('Authorization', exec).send(configuration).expect(200);
  await http.post('/api/my/applications').set('Authorization', await login(http, 'studenta'))
    .field('positionId', copy.positions[0].id).field('email', 'studenta@clubflow.test').field('phone', '0901234501')
    .field('motivation', 'I would like to write for the club.')
    .field('availabilityWindowIds', copy.availabilityWindows.slice(0, 3).map(w => w.id))
    .attach('cv', Buffer.from('%PDF-1.4 sample'), 'sample-cv.pdf').expect(201);
  const stored = (await readdir(config.UPLOAD_DIR)).filter(name => name.endsWith('.pdf'));
  assert.equal(stored.length, 1);
  // files of another dataset or of somebody else in the same folder
  await writeFile(join(config.UPLOAD_DIR, 'seed-A01.pdf'), '%PDF-default-seed');
  await writeFile(join(config.UPLOAD_DIR, 'notes.txt'), 'not a ClubFlow upload');

  await seedPa6(pool, config);
  assert.deepEqual(await dump(pool), first);
  assert.deepEqual((await readdir(config.UPLOAD_DIR)).sort(), ['notes.txt', 'seed-A01.pdf']);
  await http.get('/api/campaign').expect(404);
});

test('PA6 seed refuses a database that holds another dataset and changes nothing in it', async t => {
  const { pool, config } = await fixture(t); // the default dataset: a published campaign and nine applications
  const { seedPa6 } = await import('../src/db/seed-pa6.js');
  const before = await dump(pool);
  await assert.rejects(seedPa6(pool, config), error => {
    assert.equal(error.code, 'PA6_SEED_REFUSED');
    assert.match(error.message, /camp-2026-autumn/);
    return true;
  });
  assert.deepEqual(await dump(pool), before);
  assert.equal(before.applications.length, 9);

  // rows in a table of the same name, without any campaign: still not this seed's to wipe
  const other = await emptySchema(t);
  await other.pool.query('CREATE TABLE accounts (id text PRIMARY KEY, note text)');
  await other.pool.query("INSERT INTO accounts VALUES ('someone', 'belongs to another project')");
  await assert.rejects(seedPa6(other.pool, other.config), { code: 'PA6_SEED_REFUSED' });
  assert.deepEqual((await other.pool.query('SELECT * FROM accounts')).rows, [{ id: 'someone', note: 'belongs to another project' }]);
});

test('PA6 seed command: exit 0 on an empty database, exit 1 with a plain message on the default dataset', async t => {
  const empty = await emptySchema(t);
  const done = await runCommand(empty.config);
  assert.equal(done.code, 0, done.stderr);
  assert.match(done.stdout, /camp-2026-pa6-demo/);
  assert.equal(await count(empty.pool, 'campaigns'), 1);
  for (const setting of [empty.config.JWT_SECRET, empty.config.DATABASE_URL])
    assert.ok(!(done.stdout + done.stderr).includes(setting), 'the output repeats a setting it should not print');

  const standard = await fixture(t);
  const refused = await runCommand(standard.config);
  assert.equal(refused.code, 1);
  assert.match(refused.stderr, /camp-2026-autumn/);
  assert.doesNotMatch(refused.stderr, /\n\s+at /, 'a stack trace instead of a message');
  assert.equal(await count(standard.pool, 'applications'), 9);
});

test('PA6 seed command seeds, and says so, also when the repository is reached through a symbolic link', async t => {
  const fx = await emptySchema(t);
  const link = join(fx.config.UPLOAD_DIR, 'server-through-a-link');
  await symlink(fileURLToPath(new URL('..', import.meta.url)), link, 'dir'); // -> server/
  const done = await runCommand(fx.config, join(link, 'src/db/seed-pa6.js'));
  assert.equal(done.code, 0, done.stderr);
  assert.match(done.stdout, /camp-2026-pa6-demo/, 'the command ended without saying what it did');
  assert.deepEqual((await fx.pool.query('SELECT id FROM campaigns')).rows, [{ id: 'camp-2026-pa6-demo' }]);
});

test('PA6 seed says when the clock does not fit the prepared dates', async t => {
  const { timelineNotes } = await import('../src/db/seed-pa6.js');
  const { seeded } = await pa6Fixture(t);
  assert.deepEqual(seeded.notes, [], 'DEMO_NOW=2026-11-12T09:00:00+07:00 with the step clock');
  const draft = { opensOn: '2026-11-02', closesOn: '2026-11-20', interviewDate: '2026-11-24' };
  assert.deepEqual(timelineNotes(draft, { DEMO_NOW: '2026-11-12T09:00:00+07:00', DEMO_CLOCK: 'step' }), []);
  const real = timelineNotes(draft, { DEMO_CLOCK: 'step' });
  assert.equal(real.length, 1);
  assert.match(real[0], /DEMO_NOW/);
  assert.match(timelineNotes(draft, { DEMO_NOW: '2026-12-29T09:00:00+07:00', DEMO_CLOCK: 'step' })[0], /2026-11-20/);
  assert.match(timelineNotes(draft, { DEMO_NOW: '2026-10-30T09:00:00+07:00', DEMO_CLOCK: 'step' })[0], /2026-11-02/);
  assert.match(timelineNotes(draft, { DEMO_NOW: '2026-11-12T09:00:00+07:00', DEMO_CLOCK: 'fixed' })[0], /DEMO_CLOCK/);
});

test('PA6 seed leaves the default seed as it was: the default dataset comes back in the same database', async t => {
  const { pool, config } = await pa6Fixture(t);
  await seed(pool, config);
  const { rows } = await pool.query('SELECT id, published IS NOT NULL AS published FROM campaigns');
  assert.deepEqual(rows, [{ id: 'camp-2026-autumn', published: true }]);
  assert.equal(await count(pool, 'applications'), 9);
  assert.equal(await count(pool, 'accounts'), 13);
});
