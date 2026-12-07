import { readFile, mkdir, copyFile, chmod, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadConfig } from '../config.js';
import { openPool, transaction } from './connection.js';

const fixture = new URL('../fixtures/', import.meta.url);
const readJson = async (name) => JSON.parse(await readFile(new URL(name, fixture), 'utf8'));

export async function seed(pool, config) {
  const data = await readJson('recruitment.json');
  const accounts = await readJson('accounts.json');
  const rooms = await readJson('rooms.json');
  const ddl = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await mkdir(config.UPLOAD_DIR, { recursive: true, mode: 0o700 });
  const retired = await transaction(pool, async (db) => {
    await db.query(ddl);
    await db.query('SELECT id FROM campaigns FOR UPDATE');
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
    const { id, published, ...settings } = data.campaign;
    settings.closedEarly = false;
    settings.closesAt = '2026-11-21T00:00:00+07:00';
    const { assignments, windowStart, windowEnd, ...schedule } = data.schedule;
    schedule.window = { windowStart, windowEnd };
    schedule.confirmedAt = null;
    const setup = {
      slotMinutes: data.interviewSetup.slotMinutes,
      roomIds: data.interviewSetup.selectedRoomIds,
      interviewers: data.interviewSetup.interviewers,
    };
    await db.query('INSERT INTO campaigns VALUES ($1,$2,$2,$3,$4,$5,NULL,$6,$7,1)', [
      id,
      published,
      settings,
      setup,
      schedule,
      config.DEMO_NOW ?? null,
      data.nextApplicationNumber,
    ]);
    for (const p of published.positions)
      await db.query('INSERT INTO positions VALUES ($1,$2)', [id, p.id]);
    for (const app of data.applications) {
      const user = accounts.find((u) => u.id === app.userId);
      const form = {
        fullName: user.fullName,
        studentId: user.studentId,
        faculty: user.faculty,
        email: user.email,
        phone: user.phone,
        motivation: app.motivation,
        availabilityWindowIds: app.availabilityWindowIds,
      };
      await db.query('INSERT INTO applications VALUES ($1,$2,$3,$4,$5,$6)', [
        app.id,
        id,
        user.id,
        app.positionId,
        app.submittedAt,
        form,
      ]);
      const s = app.screening;
      await db.query('INSERT INTO screening VALUES ($1,$2,$3,$4,$5)', [
        app.id,
        s.status,
        s.decidedAt,
        s.internalNote,
        s.message,
      ]);
      const source = new URL(app.cvFile, fixture);
      const key = 'seed-' + app.id + '.pdf';
      const target = join(config.UPLOAD_DIR, key);
      await copyFile(source, target);
      await chmod(target, 0o600);
      await db.query('INSERT INTO cv_files VALUES ($1,$2,$3,$4)', [
        app.id,
        key,
        app.id + '-CV.pdf',
        (await readFile(source)).length,
      ]);
    }
    for (const [appId, row] of Object.entries(assignments)) {
      await db.query('INSERT INTO draft_assignments VALUES ($1,$2,$3,$4)', [
        appId,
        row.startTime,
        row.interviewerId,
        row.roomId,
      ]);
    }
    return previous.filter((row) =>
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.pdf$/.test(row.storage_key),
    );
  });
  for (const row of retired) await rm(join(config.UPLOAD_DIR, row.storage_key), { force: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = loadConfig();
  const pool = openPool(config);
  try {
    await seed(pool, config);
  } finally {
    await pool.end();
  }
}
