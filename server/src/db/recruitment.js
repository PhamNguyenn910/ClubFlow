import { randomUUID } from 'node:crypto';
import { open } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual as equal } from 'node:util';
import { toInstant } from '../domain/clock.mjs';
import { canonicalConfig } from '../domain/store.mjs';

/** Interview keys kept in their own columns or table, not in interviews.details. */
const STORED_APART = ['interviewerId', 'roomId', 'assessment'];
const withoutKeys = (object, keys) =>
  Object.fromEntries(Object.entries(object).filter(([key]) => !keys.includes(key)));

export async function loadRecruitment(db, write) {
  const {
    rows: [row],
  } = await db.query(
    write ? 'SELECT * FROM campaigns FOR UPDATE' : 'SELECT * FROM campaigns FOR SHARE',
  );
  if (!row) throw new Error('Campaign seed missing');
  const { rows: apps } = await db.query(`SELECT a.*,f.storage_key,f.display_name,f.size_bytes,
      s.status,s.internal_note,s.decided_at AS screening_at,s.message,
      i.details AS interview,i.interviewer_id,i.room_id,x.details AS assessment,d.decision,d.decided_at
    FROM applications a JOIN cv_files f ON f.application_id=a.id JOIN screening s ON s.application_id=a.id
    LEFT JOIN interviews i ON i.application_id=a.id LEFT JOIN assessments x ON x.application_id=a.id
    LEFT JOIN decisions d ON d.application_id=a.id ORDER BY a.submitted_at,a.id`);
  const applications = apps.map((a) => ({
    id: a.id,
    userId: a.user_id,
    positionId: a.position_id,
    submittedAt: toInstant(a.submitted_at.getTime()),
    ...a.form,
    cvFileName: a.display_name,
    cvSizeBytes: a.size_bytes,
    storageKey: a.storage_key,
    screening: {
      status: a.status,
      internalNote: a.internal_note,
      decidedAt: a.screening_at,
      message: a.message,
    },
    interview: a.interview
      ? {
          ...a.interview,
          interviewerId: a.interviewer_id,
          roomId: a.room_id,
          assessment: a.assessment,
        }
      : null,
    decision: a.decision,
    decidedAt: a.decided_at,
  }));
  const { rows: assignments } = await db.query(
    'SELECT * FROM draft_assignments ORDER BY application_id',
  );
  const { rows: users } = await db.query('SELECT id,role,email,profile FROM accounts ORDER BY id');
  const { rows: rooms } = await db.query('SELECT * FROM rooms ORDER BY id');
  const { rows: notifications } = await db.query(
    'SELECT id,application_id,user_id,details FROM notifications ORDER BY id',
  );
  return {
    campaign: {
      id: row.id,
      ...row.settings,
      published: row.published && canonicalConfig(row.published),
      draft: canonicalConfig(row.draft),
    },
    setup: row.setup,
    schedule: {
      ...row.schedule,
      assignments: Object.fromEntries(
        assignments.map((a) => [
          a.application_id,
          { startTime: a.start_time, interviewerId: a.interviewer_id, roomId: a.room_id },
        ]),
      ),
    },
    applications,
    users: users.map(({ profile, ...u }) => ({ ...u, ...profile })),
    rooms,
    notifications: notifications.map((n) => ({
      id: n.id,
      userId: n.user_id,
      applicationId: n.application_id,
      ...n.details,
    })),
    results: { publishedAt: row.published_results_at },
    demoNow: row.demo_now && toInstant(row.demo_now.getTime()),
    nextApplicationNumber: row.next_application,
    nextNotificationNumber: row.next_notification,
  };
}

export async function saveRecruitment(db, before, after, config, createdFiles) {
  const { id, draft, published, ...settings } = after.campaign;
  const { assignments, ...schedule } = after.schedule;
  await db.query(
    `UPDATE campaigns SET draft=$2,published=$3,settings=$4,setup=$5,schedule=$6,
    published_results_at=$7,demo_now=$8,next_application=$9,next_notification=$10 WHERE id=$1`,
    [
      id,
      draft,
      published,
      settings,
      after.setup,
      schedule,
      after.results.publishedAt,
      after.demoNow,
      after.nextApplicationNumber,
      after.nextNotificationNumber,
    ],
  );
  if (!equal(before.campaign.published, published)) {
    const ids = (published?.positions ?? []).map((p) => p.id);
    await db.query('DELETE FROM positions WHERE campaign_id=$1 AND NOT (id=ANY($2::text[]))', [
      id,
      ids,
    ]);
    await db.query('INSERT INTO positions SELECT $1,unnest($2::text[]) ON CONFLICT DO NOTHING', [
      id,
      ids,
    ]);
  }
  if (!equal(before.schedule.assignments, assignments)) {
    await db.query('DELETE FROM draft_assignments');
    for (const [appId, a] of Object.entries(assignments)) {
      await db.query('INSERT INTO draft_assignments VALUES ($1,$2,$3,$4)', [
        appId,
        a.startTime,
        a.interviewerId,
        a.roomId,
      ]);
    }
  }
  for (const [index, prior] of before.applications.entries()) {
    const current = after.applications[index];
    if (!prior.interview && current.interview) {
      const { interviewerId, roomId } = current.interview;
      const details = withoutKeys(current.interview, STORED_APART);
      await db.query('INSERT INTO interviews VALUES ($1,$2,$3,$4)', [
        current.id,
        interviewerId,
        roomId,
        details,
      ]);
    }
    if (prior.interview && !equal(prior.interview, current.interview)) {
      const { assessment } = current.interview;
      const details = withoutKeys(current.interview, STORED_APART);
      await db.query('UPDATE interviews SET details=$2 WHERE application_id=$1', [
        current.id,
        details,
      ]);
      if (!prior.interview.assessment && assessment) {
        await db.query('INSERT INTO assessments VALUES ($1,$2)', [current.id, assessment]);
      }
    }
    if (
      current.decision &&
      (prior.decision !== current.decision || prior.decidedAt !== current.decidedAt)
    ) {
      await db.query(
        `INSERT INTO decisions VALUES ($1,$2,$3) ON CONFLICT (application_id)
        DO UPDATE SET decision=excluded.decision,decided_at=excluded.decided_at`,
        [current.id, current.decision, current.decidedAt],
      );
    }
    if (!equal(prior.screening, current.screening)) {
      const s = current.screening;
      await db.query(
        'UPDATE screening SET status=$2,decided_at=$3,internal_note=$4,message=$5 WHERE application_id=$1',
        [current.id, s.status, s.decidedAt, s.internalNote, s.message],
      );
    }
  }
  for (const notice of after.notifications.slice(before.notifications.length)) {
    const { id, applicationId, userId, ...details } = notice;
    await db.query('INSERT INTO notifications VALUES ($1,$2,$3,$4)', [
      id,
      applicationId,
      userId,
      details,
    ]);
  }
  for (const app of after.applications.slice(before.applications.length)) {
    const form = Object.fromEntries(
      [
        'fullName',
        'studentId',
        'faculty',
        'email',
        'phone',
        'motivation',
        'availabilityWindowIds',
      ].map((k) => [k, app[k]]),
    );
    await db.query('INSERT INTO applications VALUES ($1,$2,$3,$4,$5,$6)', [
      app.id,
      id,
      app.userId,
      app.positionId,
      app.submittedAt,
      form,
    ]);
    const key = randomUUID() + '.pdf';
    const path = join(config.UPLOAD_DIR, key);
    const file = await open(path, 'wx', 0o600);
    createdFiles.push(path);
    try {
      await file.writeFile(app.cv);
    } finally {
      await file.close();
    }
    await db.query('INSERT INTO cv_files VALUES ($1,$2,$3,$4)', [
      app.id,
      key,
      app.cvFileName,
      app.cvSizeBytes,
    ]);
    await db.query('INSERT INTO screening VALUES ($1,$2,NULL,$3,NULL)', [app.id, 'submitted', '']);
  }
}
