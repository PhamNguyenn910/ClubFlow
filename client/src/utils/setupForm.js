// The form of Interview setup (C4): from the setup object of GET /api/interview-setup to the
// values of the inputs, back to the body of PUT /api/interview-setup, and the checks the form
// makes before it sends (docs/api/03-interview-setup.md).
import { rowKey } from './campaignForm.js';

export const SLOT_MINUTES = [15, 20, 30];
export const MAX_SPANS = 8;

export const emptySpan = () => ({ key: rowKey('s'), startTime: '', endTime: '' });

/** The setup object -> the values of the inputs. */
export function setupFormFrom(setup) {
  return {
    slotMinutes: setup.slotMinutes,
    roomIds: setup.rooms.filter((room) => room.selected).map((room) => room.id),
    interviewers: setup.interviewers.map((interviewer) => ({
      id: interviewer.id,
      positionIds: [...interviewer.positionIds],
      availability: interviewer.availability.map((a) => ({
        key: rowKey('s'),
        startTime: a.startTime || '',
        endTime: a.endTime || '',
      })),
    })),
  };
}

/**
 * The values of the inputs -> the request body: the slot duration, the ids of the selected
 * rooms, and every interviewer exactly once with the ids of their positions and their spans.
 * Names, e-mail addresses, the interview date and `locked` belong to the answer only.
 */
export function setupBodyFrom(form) {
  return {
    slotMinutes: form.slotMinutes,
    roomIds: [...form.roomIds],
    interviewers: form.interviewers.map((interviewer) => ({
      id: interviewer.id,
      positionIds: [...interviewer.positionIds],
      availability: interviewer.availability.map((a) => ({
        startTime: a.startTime,
        endTime: a.endTime,
      })),
    })),
  };
}

export const sameSetup = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Checks the form the way the API will. Returns { path: message } with the API's paths:
 * "slotMinutes", "roomIds", "interviewers[1].availability[0].endTime".
 */
export function validateSetup(form) {
  const errors = {};
  if (!SLOT_MINUTES.includes(form.slotMinutes)) errors.slotMinutes = 'Choose 15, 20 or 30 minutes.';
  if (form.roomIds.length === 0) errors.roomIds = 'Select at least one room.';
  form.interviewers.forEach((interviewer, i) => {
    const list = `interviewers[${i}].availability`;
    if (interviewer.availability.length > MAX_SPANS)
      errors[list] = `An interviewer has at most ${MAX_SPANS} availability spans.`;
    const earlier = [];
    interviewer.availability.forEach((row, j) => {
      const at = `${list}[${j}]`;
      if (!row.startTime) errors[`${at}.startTime`] = 'Enter the start time.';
      if (!row.endTime) errors[`${at}.endTime`] = 'Enter the end time.';
      if (!row.startTime || !row.endTime) return;
      if (row.endTime <= row.startTime) {
        errors[`${at}.endTime`] =
          `The end time must be later than the start time (${row.startTime}).`;
        return;
      }
      const other = earlier.find((o) => row.startTime < o.endTime && o.startTime < row.endTime);
      if (other)
        errors[`${at}.startTime`] =
          `This span overlaps the span ${other.startTime}–${other.endTime} of the same interviewer.`;
      earlier.push(row);
    });
  });
  return errors;
}

/**
 * True when every stored span still lies inside one single span of the new availability.
 * The schedule places an interview inside one availability span of its interviewer, and two
 * spans that only touch are not joined (mock/lib/schedule.mjs, assignmentProblems): 09:00–10:00
 * split into 09:00–09:30 and 09:30–10:00 no longer holds an interview at 09:20–09:40. This screen
 * cannot see the draft assignments, so a stored span that is not inside one new span counts as
 * a possible loss and the screen asks before saving.
 */
function stillCovers(storedSpans, newSpans) {
  return storedSpans.every((old) =>
    newSpans.some((span) => span.startTime <= old.startTime && old.endTime <= span.endTime),
  );
}

/**
 * What saving the form would mean for a draft schedule, compared with the setup as it is stored:
 * a new slot duration clears every assignment; a room, a position or a part of an availability
 * that is taken away can leave assignments that no longer fit, and those are cleared. A stored
 * span that is split, even into spans that cover the same time, counts as taken away. Adding a
 * room, a position or a span takes nothing away.
 */
export function setupRisks(form, stored) {
  const before = setupBodyFrom(setupFormFrom(stored));
  const after = setupBodyFrom(form);
  return {
    durationChanged: after.slotMinutes !== before.slotMinutes,
    roomsRemoved: before.roomIds.some((id) => !after.roomIds.includes(id)),
    positionsRemoved: before.interviewers.some((b, i) =>
      b.positionIds.some((id) => !after.interviewers[i].positionIds.includes(id)),
    ),
    availabilityReduced: before.interviewers.some(
      (b, i) => !stillCovers(b.availability, after.interviewers[i].availability),
    ),
  };
}
