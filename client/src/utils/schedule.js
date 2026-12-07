// How the interview schedule of docs/api/06-schedule.md is shown. The server decides every
// status, reason, conflict and blocker; this module only names them and counts the rows the
// server sent. The two availability helpers at the end label the options of the slot editor.
import { slotsBetween } from './slots.js';

export const SLOT_MINUTES = [15, 20, 30];
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The state of the schedule as a whole. */
export const SCHEDULE_STATES = {
  none: {
    label: 'No draft yet',
    tone: 'neutral',
    text: 'No draft has been generated for this campaign yet.',
  },
  draft: {
    label: 'Draft',
    tone: 'warning',
    text: 'A draft: it can be generated again, edited and saved. Applicants and interviewers do not see it.',
  },
  confirmed: {
    label: 'Confirmed',
    tone: 'success',
    text: 'Official and read-only. Applicants and interviewers see their interviews.',
  },
};

/** The status of one row. The label is always written out, so the status never depends on colour. */
export const ROW_STATUSES = {
  proposed: {
    label: 'Proposed',
    tone: 'primary',
    note: 'Has a slot, an interviewer and a room; overlaps with nothing',
  },
  unassigned: {
    label: 'Unassigned',
    tone: 'warning',
    note: 'No interview yet; the application stays shortlisted',
  },
  conflict: { label: 'Conflict', tone: 'danger', note: 'Overlaps another interview' },
  confirmed: { label: 'Confirmed', tone: 'success', note: 'Official' },
};
export const rowStatusOf = (status) =>
  ROW_STATUSES[status] || { label: status || 'Unknown', tone: 'neutral', note: '' };

export const CONFLICT_TYPES = {
  applicant: 'Same applicant',
  interviewer: 'Same interviewer',
  room: 'Same room',
};

/** Each blocker of confirmation and where the Executive clears it. `fix` is read by the screen. */
export const BLOCKERS = {
  APPLICATIONS_OPEN: {
    title: 'Applications are still open',
    fix: 'campaign',
    action: 'Go to Manage campaign to close applications',
  },
  UNPUBLISHED_CAMPAIGN_CHANGES: {
    title: 'The campaign has unpublished changes',
    fix: 'campaign',
    action: 'Go to Manage campaign to publish or discard them',
  },
  UNREVIEWED_APPLICATIONS: {
    title: 'Applications not reviewed yet',
    fix: 'unreviewed',
    action: 'Review the submitted applications',
  },
  NO_SHORTLISTED_APPLICATIONS: {
    title: 'No shortlisted application',
    fix: 'review',
    action: 'Go to Application Review',
  },
  UNASSIGNED_INTERVIEWS: {
    title: 'Shortlisted applications without an interview',
    fix: 'assign',
    action: '+ Assign Slot',
  },
  SCHEDULE_CONFLICTS: { title: 'Interviews that overlap', fix: 'resolve', action: 'Resolve' },
};

/** The five counts of the screen, counted from the rows the server sent: they always add up. */
export function countRows(rows) {
  const counts = {
    total: rows.length,
    proposed: 0,
    unassigned: 0,
    conflict: 0,
    confirmed: 0,
    other: 0,
  };
  for (const row of rows) {
    if (row.status in counts && row.status !== 'total' && row.status !== 'other')
      counts[row.status] += 1;
    else counts.other += 1;
  }
  return counts;
}

/** The assignment a row holds now, in the shape of a check or a save. */
export const assignmentOf = (row) => ({
  applicationId: row.applicationId,
  startTime: row.startTime,
  interviewerId: row.interviewerId,
  roomId: row.roomId,
});
export const isAssigned = (value) =>
  value.startTime !== null && value.interviewerId !== null && value.roomId !== null;

/** "09:20" -> 560 */
export const toMinutes = (time) => {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + m;
};
/** Spans [[start, end], …] in minutes, with spans that touch or overlap joined into one. */
function joined(spans) {
  const sorted = [...spans].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const span of sorted) {
    const last = out[out.length - 1];
    if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
    else out.push([...span]);
  }
  return out;
}
const within = (spans, start, end) => spans.some(([a, b]) => a <= start && end <= b);

/**
 * True when the slot lies inside the windows the applicant chose (windows that touch count as
 * one span), null when the times of those windows are not known. Only labels an option: the
 * server checks the assignment.
 */
export function applicantFree(windowTimes, slot) {
  if (!windowTimes || windowTimes.length === 0) return null;
  return within(
    joined(windowTimes.map((w) => [toMinutes(w.startTime), toMinutes(w.endTime)])),
    toMinutes(slot.startTime),
    toMinutes(slot.endTime),
  );
}

/** True when one availability span of the interviewer holds the whole slot; null without a slot. */
export function interviewerFree(interviewer, slot) {
  if (!slot) return null;
  return within(
    interviewer.availability.map((a) => [toMinutes(a.startTime), toMinutes(a.endTime)]),
    toMinutes(slot.startTime),
    toMinutes(slot.endTime),
  );
}

const spanText = (list) => list.map((s) => `${s.startTime}–${s.endTime}`).join(', ');

/**
 * The checks of "A valid assignment" (06-schedule.md) that the returned data already settles,
 * made before an assignment is sent to the check:
 *  - the start is one of the slots of the day (inside or outside the generation window);
 *  - the slot lies inside the windows the applicant chose (windows that touch count as one span);
 *  - the interviewer is assigned to the position and one of their availability spans holds the
 *    whole slot (spans are never joined);
 *  - the room is selected.
 * Overlaps with other interviews are not checked here: an assignment that is valid but overlaps
 * another one is sent, and the server marks both rows as conflicts. Whatever this data cannot
 * settle (an answer that is out of date) is still the server's to refuse.
 *
 * @param {object} values      { startTime, interviewerId, roomId } as chosen ('' for nothing)
 * @param {object} context
 * @param {object} context.row           the schedule row: applicantName, positionId, positionTitle, availabilityWindowIds
 * @param {Array}  context.slots         schedule.slots
 * @param {object} context.windows       the campaign's windows by id
 * @param {object} context.setup         the interview setup: interviewers, rooms
 * @returns {object} messages keyed by startTime, interviewerId and roomId; empty when nothing is known to be wrong
 */
export function assignmentProblems(values, { row, slots, windows, setup }) {
  const problems = {};
  const slot = slots.find((s) => s.startTime === values.startTime) || null;
  const windowIds = Array.isArray(row.availabilityWindowIds) ? row.availabilityWindowIds : [];
  const chosen = windowIds.map((id) => windows[id]).filter(Boolean);
  if (!values.startTime) problems.startTime = 'Choose a start time.';
  else if (!slot)
    problems.startTime = `${values.startTime} is not the start of a slot of the interview day.`;
  else if (
    chosen.length === windowIds.length &&
    chosen.length > 0 &&
    !applicantFree(chosen, slot)
  ) {
    problems.startTime = `${row.applicantName} is not available at ${slot.startTime}–${slot.endTime} (chosen windows: ${spanText(chosen)}).`;
  }

  const interviewer = (setup.interviewers || []).find((i) => i.id === values.interviewerId) || null;
  if (!values.interviewerId) problems.interviewerId = 'Choose an interviewer.';
  else if (!interviewer)
    problems.interviewerId = `${values.interviewerId} is not an interviewer of the setup.`;
  else if (!(interviewer.positionIds || []).includes(row.positionId))
    problems.interviewerId = `${interviewer.fullName} is not assigned to ${row.positionTitle}.`;
  else if (slot && !interviewerFree(interviewer, slot)) {
    problems.interviewerId = `${interviewer.fullName} is not available at ${slot.startTime}–${slot.endTime} (available: ${spanText(interviewer.availability || []) || 'no time'}).`;
  }

  const room = (setup.rooms || []).find((r) => r.id === values.roomId) || null;
  if (!values.roomId) problems.roomId = 'Choose a room.';
  else if (!room) problems.roomId = `${values.roomId} is not in the room list.`;
  else if (!room.selected) problems.roomId = `Room ${room.name} is not selected for this campaign.`;
  return problems;
}

/** The checks the Generate form makes before anything is sent. Keys are the API's field names. */
export function validateGeneration(values, { interviewDate = null, windows = [] } = {}) {
  const errors = {};
  // The date: the campaign's interview date is the only one (06-schedule.md, generate: `date`).
  if (!values.date)
    errors.date = interviewDate
      ? `Choose the interview date, ${interviewDate}.`
      : 'Choose the interview date.';
  else if (!DATE_PATTERN.test(values.date)) errors.date = 'Use the date format YYYY-MM-DD.';
  else if (interviewDate && values.date !== interviewDate)
    errors.date = `Interviews for this campaign take place on ${interviewDate}.`;
  if (!values.windowStart) errors.windowStart = 'Enter the start of the time window.';
  else if (!TIME_PATTERN.test(values.windowStart))
    errors.windowStart = 'Use the time format HH:mm, for example 09:00.';
  if (!values.windowEnd) errors.windowEnd = 'Enter the end of the time window.';
  else if (!TIME_PATTERN.test(values.windowEnd))
    errors.windowEnd = 'Use the time format HH:mm, for example 12:00.';
  else if (!errors.windowStart && values.windowEnd <= values.windowStart) {
    errors.windowEnd = `The end of the time window must be later than its start (${values.windowStart}).`;
  }
  if (!SLOT_MINUTES.includes(Number(values.slotMinutes)))
    errors.slotMinutes = 'Choose 15, 20 or 30 minutes.';
  // At least one slot of the duration lies inside the time window, counted as the API counts slots.
  else if (
    !errors.windowStart &&
    !errors.windowEnd &&
    windows.length > 0 &&
    slotsBetween(windows, Number(values.slotMinutes), values.windowStart, values.windowEnd)
      .length === 0
  ) {
    errors.windowEnd = `No interview slot of ${Number(values.slotMinutes)} minutes lies between ${values.windowStart} and ${values.windowEnd}.`;
  }
  return errors;
}

/** "rows[2].roomId" -> { index: 2, key: 'roomId' }; null for any other path. */
export function rowFieldOf(path) {
  const m = /^rows\[(\d+)\]\.?(.*)$/.exec(path || '');
  return m ? { index: Number(m[1]), key: m[2] || '' } : null;
}
export const FIELD_NAMES = {
  startTime: 'Start time',
  interviewerId: 'Interviewer',
  roomId: 'Room',
  applicationId: 'Application',
  '': 'Row',
};
