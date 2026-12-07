// docs/api/03-interview-setup.md: interviewers per position, their availability, rooms, slot duration.
import {
  Fields,
  REQUIRED,
  SLOT_MINUTES,
  isObject,
  isTime,
  overlaps,
  scheduleConfirmed,
  span,
  toMin,
} from './http.mjs';
import { clearInvalidAssignments } from './availability.mjs';
import { confirmed, positionOf, roomOf, userOf } from './store.mjs';

function setupView(S) {
  return {
    interviewDate: S.campaign.published ? S.campaign.published.interviewDate : null,
    slotMinutes: S.setup.slotMinutes,
    locked: confirmed(S),
    rooms: S.rooms.map((r) => ({
      id: r.id,
      name: r.name,
      selected: S.setup.roomIds.includes(r.id),
    })),
    interviewers: S.setup.interviewers.map((i) => {
      const u = userOf(S, i.id);
      return {
        id: i.id,
        fullName: u.fullName,
        email: u.email,
        positionIds: [...i.positionIds],
        availability: i.availability.map((a) => ({ ...a })),
      };
    }),
  };
}

export function getSetup({ S }) {
  return { status: 200, json: setupView(S) };
}

export function putSetup({ S, clock, json }) {
  if (confirmed(S)) throw scheduleConfirmed();
  const body = json();
  const f = new Fields();

  if (body.slotMinutes === undefined) f.add('slotMinutes', REQUIRED);
  else if (!SLOT_MINUTES.includes(body.slotMinutes))
    f.add('slotMinutes', 'Choose 15, 20 or 30 minutes.');

  if (body.roomIds === undefined) f.add('roomIds', REQUIRED);
  else if (!Array.isArray(body.roomIds))
    f.add('roomIds', 'Send the selected rooms as a list of ids.');
  else if (!body.roomIds.length) f.add('roomIds', 'Select at least one room.');
  else {
    body.roomIds.forEach((id, i) => {
      if (!roomOf(S, id))
        f.add(
          `roomIds[${i}]`,
          typeof id === 'string'
            ? `${id} is not in the room list.`
            : 'Send the identifier as a string.',
        );
      else if (body.roomIds.indexOf(id) < i)
        f.add(`roomIds[${i}]`, `${id} is listed more than once.`);
    });
  }

  const interviewers = [];
  if (body.interviewers === undefined) f.add('interviewers', REQUIRED);
  else if (!Array.isArray(body.interviewers))
    f.add('interviewers', 'Send the interviewers as a list.');
  else {
    const expected = S.setup.interviewers.map((i) => i.id);
    const sent = body.interviewers.filter(isObject).map((i) => i.id);
    const missing = expected.filter((id) => !sent.includes(id));
    if (missing.length)
      f.add('interviewers', `List every interviewer exactly once. Missing: ${missing.join(', ')}.`);
    body.interviewers.forEach((row, i) => {
      const at = `interviewers[${i}]`;
      if (!isObject(row)) {
        f.add(at, 'An interviewer must be an object.');
        return;
      }
      if (row.id === undefined) f.add(`${at}.id`, REQUIRED);
      else if (!expected.includes(row.id))
        f.add(
          `${at}.id`,
          typeof row.id === 'string'
            ? `${row.id} is not an interviewer account.`
            : 'Send the identifier as a string.',
        );
      else if (sent.indexOf(row.id) < i) f.add(`${at}.id`, `${row.id} is listed more than once.`);

      if (row.positionIds === undefined) f.add(`${at}.positionIds`, REQUIRED);
      else if (!Array.isArray(row.positionIds))
        f.add(`${at}.positionIds`, 'Send the positions as a list of ids.');
      else {
        row.positionIds.forEach((id, j) => {
          if (!positionOf(S, id))
            f.add(
              `${at}.positionIds[${j}]`,
              typeof id === 'string'
                ? `${id} is not a position of the campaign.`
                : 'Send the identifier as a string.',
            );
          else if (row.positionIds.indexOf(id) < j)
            f.add(`${at}.positionIds[${j}]`, `${id} is listed more than once.`);
        });
      }

      const availability = [];
      if (row.availability === undefined) f.add(`${at}.availability`, REQUIRED);
      else if (!Array.isArray(row.availability))
        f.add(`${at}.availability`, 'Send the availability as a list of spans.');
      else if (row.availability.length > 8)
        f.add(`${at}.availability`, 'An interviewer has at most 8 availability spans.');
      else {
        row.availability.forEach((a, j) => {
          const spanAt = `${at}.availability[${j}]`;
          if (!isObject(a)) {
            f.add(spanAt, 'A span must be an object.');
            return;
          }
          if (a.startTime === undefined) f.add(`${spanAt}.startTime`, REQUIRED);
          else if (!isTime(a.startTime)) f.add(`${spanAt}.startTime`, 'Use the time format HH:mm.');
          if (a.endTime === undefined) f.add(`${spanAt}.endTime`, REQUIRED);
          else if (!isTime(a.endTime)) f.add(`${spanAt}.endTime`, 'Use the time format HH:mm.');
          if (!isTime(a.startTime) || !isTime(a.endTime)) return;
          if (a.endTime <= a.startTime) {
            f.add(
              `${spanAt}.endTime`,
              `The end time must be later than the start time (${a.startTime}).`,
            );
            return;
          }
          const other = availability.find((o) =>
            overlaps(toMin(a.startTime), toMin(a.endTime), toMin(o.startTime), toMin(o.endTime)),
          );
          if (other)
            f.add(
              `${spanAt}.startTime`,
              `This span overlaps the span ${span(other.startTime, other.endTime)} of the same interviewer.`,
            );
          availability.push({ startTime: a.startTime, endTime: a.endTime });
        });
      }
      interviewers.push({
        id: row.id,
        positionIds: Array.isArray(row.positionIds) ? [...row.positionIds] : [],
        availability: availability.sort((a, b) => (a.startTime < b.startTime ? -1 : 1)),
      });
    });
  }
  f.check();

  const durationChanged = body.slotMinutes !== S.setup.slotMinutes;
  S.setup.slotMinutes = body.slotMinutes;
  S.setup.roomIds = [...body.roomIds];
  // The setup object lists interviewers in order of id, whatever the order of the body.
  S.setup.interviewers = interviewers.sort((a, b) => (a.id < b.id ? -1 : 1));

  // The draft follows in the same request ("One slot duration", "Effect on a draft schedule").
  if (S.schedule.state === 'draft') {
    if (durationChanged) {
      S.schedule.assignments = {}; // an interview of another length occupies another span
      S.schedule.savedAt = clock.now();
    } else if (clearInvalidAssignments(S)) {
      S.schedule.savedAt = clock.now();
    }
  }
  return { status: 200, json: setupView(S) };
}
