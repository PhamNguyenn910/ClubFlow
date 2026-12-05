// docs/api/06-schedule.md: slots, First-Fit generation, manual edits, conflicts, confirmation.
import { dayAfter, instantOf } from './clock.mjs';
import { applicationState, hasUnpublishedChanges } from './campaign.mjs';
import {
  Fields, REQUIRED, SLOT_MINUTES, conflict, isDate, isObject, isTime, issue, mergeSpans, overlaps, plural, scheduleConfirmed, span, toMin, toTime,
} from './http.mjs';
import { applicationOf, bySubmission, confirmed, positionOf, roomOf, userOf } from './store.mjs';

// ---------------------------------------------------------------- slots and availability

const windowSpans = (windows) => windows.map((w) => [toMin(w.startTime), toMin(w.endTime)]);
const inside = (spans, start, end) => spans.some(([a, b]) => a <= start && end <= b);

/** date, time window and slot duration. The date and the duration are never stored twice. */
export function parameters(S) {
  const p = S.campaign.published;
  const slotMinutes = S.setup.slotMinutes;
  if (!p) return { date: null, windowStart: null, windowEnd: null, slotMinutes };
  if (S.schedule.window) return { date: p.interviewDate, ...S.schedule.window, slotMinutes };
  // No draft yet: the defaults of the form are the whole of the availability windows.
  const spans = mergeSpans(windowSpans(p.availabilityWindows));
  return { date: p.interviewDate, windowStart: toTime(spans[0][0]), windowEnd: toTime(spans[spans.length - 1][1]), slotMinutes };
}

/**
 * Every slot of the interview date: counted from the start of the earliest availability window,
 * kept when it lies inside the windows (windows that touch count as one span).
 */
export function daySlots(S, minutes = S.setup.slotMinutes) {
  if (!S.campaign.published) return [];
  const spans = mergeSpans(windowSpans(S.campaign.published.availabilityWindows));
  const slots = [];
  for (let start = spans[0][0]; start + minutes <= spans[spans.length - 1][1]; start += minutes) {
    if (inside(spans, start, start + minutes)) slots.push({ startTime: toTime(start), endTime: toTime(start + minutes) });
  }
  return slots;
}

/** The slots First-Fit may use: the day slots inside the time window. */
export const slotsInWindow = (S, p) => daySlots(S, p.slotMinutes).filter((s) => toMin(s.startTime) >= toMin(p.windowStart) && toMin(s.endTime) <= toMin(p.windowEnd));

const chosenWindows = (S, app) => app.availabilityWindowIds.map((id) => S.campaign.published.availabilityWindows.find((w) => w.id === id)).filter(Boolean);
export const applicantAvailable = (S, app, start, end) => inside(mergeSpans(windowSpans(chosenWindows(S, app))), start, end);
export const interviewerAvailable = (interviewer, start, end) => inside(windowSpans(interviewer.availability), start, end);
/** The interviewers assigned to the position, in order of id. */
export const qualified = (S, app) => S.setup.interviewers.filter((i) => i.positionIds.includes(app.positionId)).sort((a, b) => (a.id < b.id ? -1 : 1));
export const shortlisted = (S) => S.applications.filter((a) => a.screening.status === 'shortlisted').sort(bySubmission);

// ---------------------------------------------------------------- First-Fit (PO-01)
// ---------------------------------------------------------------- a valid assignment

/**
 * Checks one assignment made by hand against the rules of "A valid assignment".
 * @returns messages keyed by startTime, interviewerId and roomId; empty when the assignment is valid
 */
export function assignmentProblems(S, app, x) {
  const problems = {};
  const minutes = S.setup.slotMinutes;
  const slot = isTime(x.startTime) ? daySlots(S).find((s) => s.startTime === x.startTime) : null;
  if (!isTime(x.startTime)) problems.startTime = 'Use the time format HH:mm.';
  else if (!slot) problems.startTime = `${x.startTime} is not the start of an interview slot of ${minutes} minutes.`;
  else if (!applicantAvailable(S, app, toMin(slot.startTime), toMin(slot.endTime))) {
    const chosen = chosenWindows(S, app).map((w) => span(w.startTime, w.endTime)).join(', ');
    problems.startTime = `${app.fullName} is not available at ${span(slot.startTime, slot.endTime)} (chosen windows: ${chosen}).`;
  }

  const interviewer = S.setup.interviewers.find((i) => i.id === x.interviewerId);
  if (!interviewer) problems.interviewerId = typeof x.interviewerId === 'string' ? `${x.interviewerId} is not an interviewer.` : 'Send the identifier as a string.';
  else {
    const name = userOf(S, interviewer.id).fullName;
    if (!interviewer.positionIds.includes(app.positionId)) problems.interviewerId = `${name} is not assigned to ${positionOf(S, app.positionId).title}.`;
    else if (slot && !interviewerAvailable(interviewer, toMin(slot.startTime), toMin(slot.endTime))) {
      const free = interviewer.availability.map((a) => span(a.startTime, a.endTime)).join(', ') || 'none';
      problems.interviewerId = `${name} is not available at ${span(slot.startTime, slot.endTime)} (available: ${free}).`;
    }
  }

  const room = roomOf(S, x.roomId);
  if (!room) problems.roomId = typeof x.roomId === 'string' ? `${x.roomId} is not in the room list.` : 'Send the identifier as a string.';
  else if (!S.setup.roomIds.includes(room.id)) problems.roomId = `Room ${room.name} is not selected for this campaign.`;
  return problems;
}

/** Clears the stored assignments that no longer fit the setup (03-interview-setup.md). True when any was cleared. */
export function clearInvalidAssignments(S) {
  let cleared = false;
  for (const [id, x] of Object.entries(S.schedule.assignments)) {
    if (Object.keys(assignmentProblems(S, applicationOf(S, id), x)).length) {
      delete S.schedule.assignments[id];
      cleared = true;
    }
  }
  return cleared;
}
