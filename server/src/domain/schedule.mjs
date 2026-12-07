// docs/api/06-schedule.md: slots, First-Fit generation, manual edits, conflicts, confirmation.
import { dayAfter, instantOf } from './clock.mjs';
import { applicationState, hasUnpublishedChanges } from './campaign.mjs';
import {
  Fields,
  REQUIRED,
  SLOT_MINUTES,
  conflict,
  isDate,
  isObject,
  isTime,
  issue,
  overlaps,
  plural,
  scheduleConfirmed,
  span,
  toMin,
  toTime,
} from './http.mjs';
import { applicationOf, bySubmission, confirmed, positionOf, roomOf, userOf } from './store.mjs';

import {
  parameters,
  daySlots,
  slotsInWindow,
  applicantAvailable,
  interviewerAvailable,
  qualified,
  shortlisted,
  assignmentProblems,
} from './availability.mjs';
import { csv } from './csv.mjs';
// ---------------------------------------------------------------- First-Fit (PO-01)

/**
 * The first combination of slot, interviewer and room that passes the four checks for one
 * application, given the assignments made so far; null when there is none.
 */
function firstFit(S, app, assignments, p) {
  const minutes = p.slotMinutes;
  const rooms = [...S.setup.roomIds].sort();
  for (const slot of slotsInWindow(S, p)) {
    const start = toMin(slot.startTime);
    const end = start + minutes;
    if (!applicantAvailable(S, app, start, end)) continue;
    const busy = Object.entries(assignments)
      .filter(
        ([id, x]) =>
          id !== app.id && overlaps(start, end, toMin(x.startTime), toMin(x.startTime) + minutes),
      )
      .map(([id, x]) => ({ userId: applicationOf(S, id).userId, ...x }));
    if (busy.some((x) => x.userId === app.userId)) continue; // the applicant has another interview then
    for (const interviewer of qualified(S, app)) {
      if (
        !interviewerAvailable(interviewer, start, end) ||
        busy.some((x) => x.interviewerId === interviewer.id)
      )
        continue;
      const roomId = rooms.find((id) => !busy.some((x) => x.roomId === id));
      if (roomId) return { startTime: slot.startTime, interviewerId: interviewer.id, roomId };
    }
  }
  return null;
}

/** A whole draft: applications in order of submission, each given its first fit, none moved afterwards. */
function generateAssignments(S, p) {
  const assignments = {};
  for (const app of shortlisted(S)) {
    const fit = firstFit(S, app, assignments, p);
    if (fit) assignments[app.id] = fit;
  }
  return assignments;
}

/** Why a row has no interview, worked out from the current setup and the other rows. */
function unassignedReason(S, app, assignments, p) {
  const title = positionOf(S, app.positionId).title;
  const interviewers = qualified(S, app);
  const between = `between ${p.windowStart} and ${p.windowEnd}`;
  if (!interviewers.length)
    return [
      'NO_INTERVIEWER',
      `No interviewer is assigned to ${title}. Assign one in the interview setup.`,
    ];
  const common = slotsInWindow(S, p).some((slot) => {
    const start = toMin(slot.startTime);
    const end = start + p.slotMinutes;
    return (
      applicantAvailable(S, app, start, end) &&
      interviewers.some((i) => interviewerAvailable(i, start, end))
    );
  });
  if (!common) {
    return [
      'NO_COMMON_TIME',
      `No slot ${between} suits both the applicant and an interviewer for ${title}. Assign a slot outside this window by hand, or generate again with a wider window.`,
    ];
  }
  if (!firstFit(S, app, assignments, p)) {
    return [
      'NO_FREE_SLOT',
      `Every slot ${between} that suits the applicant and an interviewer is already taken by another interview.`,
    ];
  }
  return ['NOT_GENERATED', 'Not scheduled yet. Generate the draft or assign a slot.'];
}
// ---------------------------------------------------------------- the schedule object

function blockers(S, clock, rows) {
  if (confirmed(S)) return [];
  const out = [];
  const state = applicationState(S, clock);
  if (state === 'unpublished')
    out.push(
      issue('APPLICATIONS_OPEN', 'No campaign is published yet, so applications have not closed.'),
    );
  else if (state !== 'closed') {
    out.push(
      issue(
        'APPLICATIONS_OPEN',
        `Applications are still open until ${S.campaign.closesAt}. Close applications before confirming the schedule.`,
      ),
    );
  }
  if (hasUnpublishedChanges(S)) {
    out.push(
      issue(
        'UNPUBLISHED_CAMPAIGN_CHANGES',
        'The campaign has saved changes that are not published. Publish them or discard them before confirming the schedule.',
      ),
    );
  }
  const unreviewed = S.applications
    .filter((a) => a.screening.status === 'submitted')
    .sort(bySubmission)
    .map((a) => a.id);
  if (unreviewed.length) {
    out.push(
      issue(
        'UNREVIEWED_APPLICATIONS',
        `${unreviewed.length} ${plural(unreviewed.length, 'application has', 'applications have')} not been reviewed.`,
        unreviewed,
      ),
    );
  }
  if (!rows.length)
    out.push(
      issue(
        'NO_SHORTLISTED_APPLICATIONS',
        'No application is shortlisted, so there is nothing to schedule.',
      ),
    );
  const unassigned = rows.filter((r) => r.status === 'unassigned').map((r) => r.applicationId);
  if (unassigned.length) {
    out.push(
      issue(
        'UNASSIGNED_INTERVIEWS',
        `${unassigned.length} shortlisted ${plural(unassigned.length, 'application has', 'applications have')} no interview slot.`,
        unassigned,
      ),
    );
  }
  const conflicting = rows.filter((r) => r.status === 'conflict').map((r) => r.applicationId);
  if (conflicting.length) {
    out.push(
      issue(
        'SCHEDULE_CONFLICTS',
        `${conflicting.length} ${plural(conflicting.length, 'interview overlaps', 'interviews overlap')} with another interview.`,
        conflicting,
      ),
    );
  }
  return out;
}

/**
 * The schedule as the API answers it. Rows, statuses, reasons, conflicts and blockers are worked
 * out here on every call, from the stored assignments (or from `assignments`, for a check that
 * is not saved), so they can never disagree with the setup or with each other.
 */
export function scheduleView(S, clock, assignments = S.schedule.assignments) {
  const p = parameters(S);
  const minutes = p.slotMinutes;
  const apps = shortlisted(S);
  const rows = apps.map((app) => {
    const x = assignments[app.id];
    const row = {
      applicationId: app.id,
      applicantName: app.fullName,
      studentId: app.studentId,
      positionId: app.positionId,
      positionTitle: positionOf(S, app.positionId).title,
      availabilityWindowIds: [...app.availabilityWindowIds],
    };
    if (!x) {
      const [reasonCode, reason] = unassignedReason(S, app, assignments, p);
      return {
        ...row,
        status: 'unassigned',
        startTime: null,
        endTime: null,
        interviewerId: null,
        interviewerName: null,
        roomId: null,
        roomName: null,
        reasonCode,
        reason,
        conflicts: [],
      };
    }
    const start = toMin(x.startTime);
    const end = start + minutes;
    const interviewerName = userOf(S, x.interviewerId).fullName;
    const roomName = roomOf(S, x.roomId).name;
    const conflicts = [];
    for (const other of apps) {
      const y = assignments[other.id];
      if (
        other.id === app.id ||
        !y ||
        !overlaps(start, end, toMin(y.startTime), toMin(y.startTime) + minutes)
      )
        continue;
      const when = span(y.startTime, toTime(toMin(y.startTime) + minutes));
      if (other.userId === app.userId)
        conflicts.push({
          type: 'applicant',
          withApplicationId: other.id,
          message: `${app.fullName} is also scheduled for ${other.id} at ${when}.`,
        });
      if (y.interviewerId === x.interviewerId)
        conflicts.push({
          type: 'interviewer',
          withApplicationId: other.id,
          message: `${interviewerName} is also interviewing ${other.id} at ${when}.`,
        });
      if (y.roomId === x.roomId)
        conflicts.push({
          type: 'room',
          withApplicationId: other.id,
          message: `Room ${roomName} is also booked for ${other.id} at ${when}.`,
        });
    }
    const status = confirmed(S) ? 'confirmed' : conflicts.length ? 'conflict' : 'proposed';
    return {
      ...row,
      status,
      startTime: x.startTime,
      endTime: toTime(end),
      interviewerId: x.interviewerId,
      interviewerName,
      roomId: x.roomId,
      roomName,
      reasonCode: null,
      reason: null,
      conflicts,
    };
  });
  return {
    state: S.schedule.state,
    parameters: p,
    generatedAt: S.schedule.generatedAt,
    savedAt: S.schedule.savedAt,
    confirmedAt: S.schedule.confirmedAt,
    rows,
    blockers: blockers(S, clock, rows),
    slots: daySlots(S),
  };
}

// ---------------------------------------------------------------- endpoints

export function getSchedule({ S, clock }) {
  return { status: 200, json: scheduleView(S, clock) };
}

export function generate({ S, clock, json }) {
  if (confirmed(S)) throw scheduleConfirmed();
  if (!shortlisted(S).length)
    throw conflict(
      'NO_SHORTLISTED_APPLICATIONS',
      'No application is shortlisted, so there is nothing to schedule.',
    );
  const body = json();
  const f = new Fields();
  const interviewDate = S.campaign.published.interviewDate;
  if (body.date === undefined) f.add('date', REQUIRED);
  else if (!isDate(body.date)) f.add('date', 'Use the date format YYYY-MM-DD.');
  else if (body.date !== interviewDate)
    f.add('date', `Interviews for this campaign take place on ${interviewDate}.`);
  if (body.windowStart === undefined) f.add('windowStart', REQUIRED);
  else if (!isTime(body.windowStart)) f.add('windowStart', 'Use the time format HH:mm.');
  if (body.windowEnd === undefined) f.add('windowEnd', REQUIRED);
  else if (!isTime(body.windowEnd)) f.add('windowEnd', 'Use the time format HH:mm.');
  else if (isTime(body.windowStart) && body.windowEnd <= body.windowStart)
    f.add(
      'windowEnd',
      `The end of the time window must be later than its start (${body.windowStart}).`,
    );
  if (body.slotMinutes === undefined) f.add('slotMinutes', REQUIRED);
  else if (!SLOT_MINUTES.includes(body.slotMinutes))
    f.add('slotMinutes', 'Choose 15, 20 or 30 minutes.');
  const p = {
    date: interviewDate,
    windowStart: body.windowStart,
    windowEnd: body.windowEnd,
    slotMinutes: body.slotMinutes,
  };
  if (
    !f.has('windowStart') &&
    !f.has('windowEnd') &&
    !f.has('slotMinutes') &&
    !slotsInWindow(S, p).length
  ) {
    f.add(
      'windowEnd',
      `No interview slot of ${p.slotMinutes} minutes lies between ${p.windowStart} and ${p.windowEnd}.`,
    );
  }
  f.check();

  // The duration is the campaign's one slot duration from now on; the whole draft is replaced.
  S.setup.slotMinutes = p.slotMinutes;
  S.schedule.window = { windowStart: p.windowStart, windowEnd: p.windowEnd };
  S.schedule.assignments = generateAssignments(S, p);
  S.schedule.state = 'draft';
  S.schedule.generatedAt = clock.now();
  S.schedule.savedAt = clock.now();
  return { status: 200, json: scheduleView(S, clock) };
}

/** The body of a check or a save: the stored assignments with the rows of the body applied. */
function readRows(S, body) {
  const f = new Fields();
  if (body.rows === undefined) f.add('rows', REQUIRED);
  else if (!Array.isArray(body.rows) || body.rows.length < 1 || body.rows.length > 200)
    f.add('rows', 'Send a list of 1 to 200 rows.');
  f.check();

  const eligible = new Map(shortlisted(S).map((a) => [a.id, a]));
  const seen = new Set();
  const assignments = { ...S.schedule.assignments };
  const keys = ['startTime', 'interviewerId', 'roomId'];
  body.rows.forEach((row, i) => {
    const at = `rows[${i}]`;
    if (!isObject(row)) {
      f.add(at, 'A row must be an object.');
      return;
    }
    const app = eligible.get(row.applicationId);
    if (row.applicationId === undefined) f.add(`${at}.applicationId`, REQUIRED);
    else if (!app)
      f.add(
        `${at}.applicationId`,
        typeof row.applicationId === 'string'
          ? `${row.applicationId} is not a shortlisted application.`
          : 'Send the identifier as a string.',
      );
    else if (seen.has(app.id)) f.add(`${at}.applicationId`, `${app.id} is listed more than once.`);
    else seen.add(app.id);

    const missing = keys.filter((k) => row[k] === undefined);
    const empty = keys.filter((k) => row[k] === null);
    for (const k of missing)
      f.add(`${at}.${k}`, 'This key is required. Send null to take the interview away.');
    if (missing.length) return;
    if (empty.length === keys.length) {
      if (app) delete assignments[app.id];
      return;
    }
    for (const k of empty)
      f.add(
        `${at}.${k}`,
        'Give the start time, the interviewer and the room together, or set all three to null.',
      );
    if (empty.length || !app) return;
    const problems = assignmentProblems(S, app, row);
    for (const k of keys) if (problems[k]) f.add(`${at}.${k}`, problems[k]);
    assignments[app.id] = {
      startTime: row.startTime,
      interviewerId: row.interviewerId,
      roomId: row.roomId,
    };
  });
  f.check();
  return assignments;
}

function editableDraft(S) {
  if (confirmed(S)) throw scheduleConfirmed();
  if (S.schedule.state === 'none')
    throw conflict(
      'SCHEDULE_NOT_GENERATED',
      'No draft has been generated yet. Generate a draft before editing the schedule.',
    );
}

/** Rechecks a change without saving it. */
export function checkDraft({ S, clock, json }) {
  editableDraft(S);
  return { status: 200, json: scheduleView(S, clock, readRows(S, json())) };
}

/** Save Changes. A valid assignment that overlaps another one is saved; both rows become `conflict`. */
export function saveDraft({ S, clock, json }) {
  editableDraft(S);
  S.schedule.assignments = readRows(S, json());
  S.schedule.savedAt = clock.now();
  return { status: 200, json: scheduleView(S, clock) };
}

/** Approve & Confirm Schedule. */
export function confirm({ S, clock }) {
  if (confirmed(S)) throw scheduleConfirmed();
  const view = scheduleView(S, clock);
  if (view.blockers.length)
    throw conflict(
      'CONFIRMATION_BLOCKED',
      'The schedule cannot be confirmed yet.',
      [],
      view.blockers,
    );
  if (S.schedule.state !== 'draft')
    throw conflict('SCHEDULE_NOT_GENERATED', 'No draft has been generated yet.');

  for (const row of view.rows) {
    applicationOf(S, row.applicationId).interview = {
      startTime: row.startTime,
      endTime: row.endTime,
      interviewerId: row.interviewerId,
      roomId: row.roomId,
      outcome: 'pending',
      outcomeNote: null,
      assessment: null,
    };
  }
  S.schedule.state = 'confirmed';
  S.schedule.confirmedAt = clock.now(); // written before the demo clock steps
  // Test-environment behaviour of the demo clock, not an effect of confirming (README 5.3):
  // forward to 09:00 on the day after the interview date. Does nothing with DEMO_CLOCK=fixed.
  clock.stepTo(instantOf(dayAfter(view.parameters.date), '09:00'));
  return { status: 200, json: scheduleView(S, clock) };
}
export function exportSchedule({ S, clock, empty }) {
  const view = scheduleView(S, clock);
  const rows = view.rows.map((r) => [
    r.applicationId,
    r.applicantName,
    r.studentId,
    r.positionTitle,
    view.parameters.date,
    r.startTime,
    r.endTime,
    r.interviewerName,
    r.roomName,
    r.status,
  ]);
  return {
    status: 200,
    type: 'text/csv; charset=utf-8',
    headers: { 'Content-Disposition': 'attachment; filename="clubflow-schedule.csv"' },
    bytes: csv(
      [
        'Application ID',
        'Applicant',
        'Student ID',
        'Position',
        'Date',
        'Start',
        'End',
        'Interviewer',
        'Room',
        'Status',
      ],
      empty ? null : rows,
    ),
  };
}
