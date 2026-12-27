// The PA6 demonstration dataset (npm run seed:pa6): the state the PA6 main flow starts from.
// A campaign prepared as a draft and never published, the demo accounts, the rooms, and the
// interviewers' availability. No application, schedule, assessment, decision or notification:
// the demonstration creates those through the API. The default seed (seed.js) and its dataset
// are not touched by this file.
import { realpathSync } from 'node:fs';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from '../config.js';
import { createClock } from '../domain/clock.mjs';
import { canonicalConfig } from '../domain/store.mjs';
import { openPool, transaction } from './connection.js';

const fixture = new URL('../fixtures/', import.meta.url);
const readJson = async (name) => JSON.parse(await readFile(new URL(name, fixture), 'utf8'));

/** The id of the PA6 campaign row. The reset below only ever replaces a campaign with this id. */
export const PA6_CAMPAIGN_ID = 'camp-2026-pa6-demo';
/** One fixed statement per ClubFlow table: no name is ever put into SQL from a variable. */
const HAS_ROWS = {
  accounts: 'SELECT EXISTS (SELECT 1 FROM accounts) AS filled',
  rooms: 'SELECT EXISTS (SELECT 1 FROM rooms) AS filled',
  campaigns: 'SELECT EXISTS (SELECT 1 FROM campaigns) AS filled',
  positions: 'SELECT EXISTS (SELECT 1 FROM positions) AS filled',
  applications: 'SELECT EXISTS (SELECT 1 FROM applications) AS filled',
  cv_files: 'SELECT EXISTS (SELECT 1 FROM cv_files) AS filled',
  screening: 'SELECT EXISTS (SELECT 1 FROM screening) AS filled',
  draft_assignments: 'SELECT EXISTS (SELECT 1 FROM draft_assignments) AS filled',
  interviews: 'SELECT EXISTS (SELECT 1 FROM interviews) AS filled',
  assessments: 'SELECT EXISTS (SELECT 1 FROM assessments) AS filled',
  decisions: 'SELECT EXISTS (SELECT 1 FROM decisions) AS filled',
  notifications: 'SELECT EXISTS (SELECT 1 FROM notifications) AS filled',
};
/** A CV stored for an application sent through the API: a generated name, never a seed file. */
const STORED_CV = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.pdf$/;

function refuse(reason) {
  const error = new Error(
    `The PA6 demonstration seed did not run: ${reason} ` +
      'It only resets an empty database or one it seeded itself. ' +
      'Create a database for the PA6 demonstration and point DATABASE_URL at it.',
  );
  error.code = 'PA6_SEED_REFUSED';
  return error;
}

/**
 * Stops before anything is created or removed unless the database is this seed's to reset:
 * either no ClubFlow table holds a row, or the only campaign is the PA6 campaign.
 */
async function guard(db) {
  const present = [];
  for (const table of Object.keys(HAS_ROWS)) {
    const { rows } = await db.query('SELECT to_regclass($1) IS NOT NULL AS present', [table]);
    if (rows[0].present) present.push(table);
  }
  if (present.includes('campaigns')) {
    const { rows } = await db.query('SELECT id FROM campaigns FOR UPDATE');
    const other = rows.find((row) => row.id !== PA6_CAMPAIGN_ID);
    if (other)
      throw refuse(`this database holds the campaign ${other.id}, which is another dataset.`);
    if (rows.length) return; // seeded by this file before: reset it
  }
  for (const table of present) {
    const { rows } = await db.query(HAS_ROWS[table]);
    if (rows[0].filled)
      throw refuse(`the table ${table} of this database has rows and no PA6 campaign beside them.`);
  }
}

/**
 * What the operator should know when the clock does not fit the prepared dates. The dates of the
 * draft are those of the November story, so with DEMO_NOW=2026-11-12T09:00:00+07:00 and the step
 * clock (server/.env.example) the list is empty.
 */
export function timelineNotes(draft, { DEMO_NOW, DEMO_CLOCK }) {
  if (!DEMO_NOW)
    return [
      'DEMO_NOW is not set, so the server uses the real clock: Publish Campaign checks the ' +
        `prepared closing date (${draft.closesOn}) against the real date, and an assessment waits ` +
        `for the real end of the interview (${draft.interviewDate}). For the PA6 flow set ` +
        'DEMO_NOW and DEMO_CLOCK as in server/.env.example and run this seed again.',
    ];
  const today = createClock(DEMO_NOW, 'fixed').today(); // the calendar date in Vietnam
  const notes = [];
  if (today > draft.closesOn)
    notes.push(
      `The demo clock (${today}) is after the prepared closing date (${draft.closesOn}): ` +
        'Publish Campaign will ask for a closing date from that day on.',
    );
  else if (today < draft.opensOn)
    notes.push(
      `The demo clock (${today}) is before the prepared opening date (${draft.opensOn}): ` +
        'after publication applications stay closed until that date.',
    );
  if (DEMO_CLOCK === 'fixed')
    notes.push(
      'DEMO_CLOCK=fixed keeps the clock where it is when the schedule is confirmed, so the ' +
        'interviews never end and no assessment can be recorded. Use DEMO_CLOCK=step.',
    );
  return notes;
}

/**
 * Creates the schema when it is missing and replaces the data with the PA6 dataset, in one
 * transaction. Refuses (code PA6_SEED_REFUSED) on a database that holds anything else.
 */
export async function seedPa6(pool, config) {
  const data = await readJson('pa6-demo.json');
  const accounts = (await readJson('accounts.json')).filter((a) => data.accountIds.includes(a.id));
  const rooms = await readJson('rooms.json');
  const ddl = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  const draft = canonicalConfig(data.campaign.workingCopy);
  await mkdir(config.UPLOAD_DIR, { recursive: true, mode: 0o700 });

  const retired = await transaction(pool, async (db) => {
    await guard(db);
    await db.query(ddl);
    const { rows: previous } = await db.query('SELECT storage_key FROM cv_files');
    await db.query('TRUNCATE accounts, rooms, campaigns CASCADE');
    for (const { id, role, email, passwordHash, ...profile } of accounts) {
      await db.query('INSERT INTO accounts VALUES ($1,$2,$3,$4,$5)', [
        id,
        role,
        email,
        passwordHash,
        profile,
      ]);
    }
    for (const room of rooms)
      await db.query('INSERT INTO rooms VALUES ($1,$2)', [room.id, room.name]);

    // What Save as Draft leaves behind on a campaign that was never published.
    const settings = {
      savedAt: data.campaign.savedAt,
      publishedAt: null,
      closesAt: null,
      closedEarly: false,
      nextPositionNumber: data.campaign.nextPositionNumber,
      nextWindowNumber: data.campaign.nextWindowNumber,
    };
    // Every interviewer account, by id. An interviewer is assigned to published positions
    // only (03-interview-setup.md), so no position is assigned before the first publication.
    const setup = {
      slotMinutes: data.interviewSetup.slotMinutes,
      roomIds: data.interviewSetup.selectedRoomIds,
      interviewers: accounts
        .filter((a) => a.role === 'interviewer')
        .map((a) => ({
          id: a.id,
          positionIds: [],
          availability: data.interviewSetup.availability[a.id] ?? [],
        }))
        .sort((a, b) => (a.id < b.id ? -1 : 1)),
    };
    const schedule = {
      state: 'none',
      window: null,
      generatedAt: null,
      savedAt: null,
      confirmedAt: null,
    };
    await db.query('INSERT INTO campaigns VALUES ($1,$2,NULL,$3,$4,$5,NULL,$6,1,1)', [
      PA6_CAMPAIGN_ID,
      draft,
      settings,
      setup,
      schedule,
      config.DEMO_NOW ?? null,
    ]);
    return previous.filter((row) => STORED_CV.test(row.storage_key));
  });
  // Only the CVs this database stored for its own applications; nothing else in the folder.
  for (const row of retired) await rm(join(config.UPLOAD_DIR, row.storage_key), { force: true });
  return {
    campaignId: PA6_CAMPAIGN_ID,
    accounts: accounts.length,
    removedCvFiles: retired.length,
    notes: timelineNotes(draft, config),
  };
}

/**
 * True when this file is the program that was started (npm run seed:pa6), not a module another
 * file imports. Both paths are compared as real paths: Node gives a module its real path and
 * keeps the path of the command as it was typed, so through a symbolic link the two differ and
 * the command would end, exit code 0, without having seeded anything.
 */
function startedAsCommand() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false; // no script path, or one that does not exist
  }
}

if (startedAsCommand()) {
  const config = loadConfig();
  const pool = openPool(config);
  try {
    const result = await seedPa6(pool, config);
    const target = new URL(config.DATABASE_URL);
    console.log(
      `PA6 demonstration dataset ready in ${target.pathname.slice(1)} on ${target.host}: ` +
        `campaign ${result.campaignId} as an unpublished draft, ${result.accounts} accounts, ` +
        `no application. CV files of the previous run removed: ${result.removedCvFiles}.`,
    );
    console.log(
      config.DEMO_NOW
        ? `Demo clock starts at ${config.DEMO_NOW} (DEMO_CLOCK=${config.DEMO_CLOCK}).`
        : 'Real clock (DEMO_NOW is not set).',
    );
    for (const note of result.notes) console.log(`Note: ${note}`);
  } catch (error) {
    if (error.code !== 'PA6_SEED_REFUSED') throw error;
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
