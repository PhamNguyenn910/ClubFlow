// docs/api/02-campaign.md: the published campaign, the Executive's working copy, publication
// and early closing.
import { dayAfter, startOfDay } from './clock.mjs';
import {
  isStorageText,
  INVALID_TEXT,
  Fields,
  REQUIRED,
  SLOT_MINUTES,
  conflict,
  isDate,
  isObject,
  isTime,
  issue,
  notFound,
  overlaps,
  plural,
  scheduleConfirmed,
  span,
  toMin,
  toTime,
} from './http.mjs';
import { canonicalConfig, confirmed } from './store.mjs';

const sameConfig = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** `unpublished`, `upcoming`, `open` or `closed`, against the server's clock and the effective closing instant. */
export function applicationState(S, clock) {
  const { published, closesAt } = S.campaign;
  if (!published) return 'unpublished';
  if (!clock.reached(startOfDay(published.opensOn))) return 'upcoming';
  return clock.reached(closesAt) ? 'closed' : 'open';
}

export const hasUnpublishedChanges = (S) =>
  Boolean(S.campaign.published) && !sameConfig(S.campaign.draft, S.campaign.published);

const applicationCount = (S, positionId) =>
  S.applications.filter((a) => a.positionId === positionId).length;

/** Which fields of the campaign can no longer be changed (02-campaign.md, "What can change, and when"). */
function locks(S, clock) {
  const received = S.applications.length > 0;
  return {
    opensOn: received,
    closesOn: applicationState(S, clock) === 'closed',
    interviewDate: received,
    availabilityWindows: received,
    all: confirmed(S),
  };
}

// ---------------------------------------------------------------- views

function publicCampaign(S, clock) {
  const c = S.campaign;
  const p = c.published;
  return {
    id: c.id,
    name: p.name,
    club: p.club,
    description: p.description,
    instructions: p.instructions,
    opensOn: p.opensOn,
    closesOn: p.closesOn,
    opensAt: startOfDay(p.opensOn),
    closesAt: c.closesAt,
    closedEarly: c.closedEarly,
    applicationState: applicationState(S, clock),
    interviewDate: p.interviewDate,
    publishedAt: c.publishedAt,
    scheduleConfirmedAt: S.schedule.confirmedAt,
    resultsPublishedAt: S.results.publishedAt,
    serverTime: clock.now(),
    positions: p.positions.map((x) => ({ ...x })),
    availabilityWindows: p.availabilityWindows.map((x) => ({ ...x })),
  };
}

function workingCopy(S, clock) {
  const c = S.campaign;
  const d = c.draft;
  return {
    id: c.id,
    status: c.published ? 'published' : 'draft',
    hasUnpublishedChanges: hasUnpublishedChanges(S),
    savedAt: c.savedAt,
    publishedAt: c.publishedAt,
    applicationState: applicationState(S, clock),
    closesAt: c.closesAt,
    closedEarly: c.closedEarly,
    scheduleConfirmedAt: S.schedule.confirmedAt,
    serverTime: clock.now(),
    locks: locks(S, clock),
    name: d.name,
    club: d.club,
    description: d.description,
    instructions: d.instructions,
    opensOn: d.opensOn,
    closesOn: d.closesOn,
    interviewDate: d.interviewDate,
    positions: d.positions.map((x) => ({ ...x, applicationCount: applicationCount(S, x.id) })),
    availabilityWindows: d.availabilityWindows.map((x) => ({ ...x })),
  };
}

// ---------------------------------------------------------------- reading the configuration

const TEXTS = [
  // key, minimum when published, maximum, message when empty at publication, name in messages
  ['name', 3, 120, 'Enter the campaign name.', 'The campaign name'],
  ['club', 2, 120, 'Enter the name of the club.', 'The club name'],
  ['description', 1, 2000, 'Describe the campaign.', 'The description'],
  ['instructions', 1, 2000, 'Enter the application instructions.', 'The instructions'],
];
const POSITION_TEXTS = [
  ['department', 80, 'Enter the department.', 'The department'],
  ['title', 80, 'Enter the position title.', 'The position title'],
];
const POSITION_LONG_TEXTS = [
  ['description', 1000, 'Describe the position.', 'The description'],
  ['requirements', 1000, 'Enter the requirements of the position.', 'The requirements'],
];

/**
 * Checks the body of Save as Draft (publish = false) or Publish Campaign (publish = true) by the
 * matching column of the configuration table and returns it in canonical form, new rows with
 * id null. Throws the 400 with every rejected field, in the order of the table.
 */
function readConfiguration(S, clock, body, publish) {
  const f = new Fields();

  const text = (field, value, min, max, emptyMessage, what) => {
    if (value === undefined) {
      f.add(field, REQUIRED);
      return '';
    }
    if (typeof value !== 'string') {
      f.add(field, `${what} must be text.`);
      return '';
    }
    if (!isStorageText(value)) {
      f.add(field, INVALID_TEXT);
      return '';
    }
    const t = value.trim();
    if (publish && !t) f.add(field, emptyMessage);
    else if (t.length > max || (publish && t.length < min)) {
      f.add(
        field,
        publish && min > 1
          ? `${what} must have ${min} to ${max} characters.`
          : `${what} must have at most ${max} characters.`,
      );
    }
    return t;
  };
  const date = (field, value, emptyMessage) => {
    if (value === undefined) {
      f.add(field, REQUIRED);
      return null;
    }
    if (value === null) {
      if (publish) f.add(field, emptyMessage);
      return null;
    }
    if (!isDate(value)) {
      f.add(field, 'Use the date format YYYY-MM-DD.');
      return null;
    }
    return value;
  };
  const time = (field, value, emptyMessage) => {
    if (value === undefined) {
      f.add(field, REQUIRED);
      return null;
    }
    if (value === null) {
      if (publish) f.add(field, emptyMessage);
      return null;
    }
    if (!isTime(value)) {
      f.add(field, 'Use the time format HH:mm.');
      return null;
    }
    return value;
  };
  /** An id is null for a new row, or an id the server gave to a row of either version. */
  const rowId = (field, value, known, seen) => {
    if (value === undefined) {
      f.add(field, REQUIRED);
      return null;
    }
    if (value === null) return null;
    if (typeof value !== 'string' || !known.has(value)) {
      f.add(field, 'Use the id the server gave this row, or null for a new row.');
      return null;
    }
    if (seen.has(value)) {
      f.add(field, `${value} appears in more than one row.`);
      return null;
    }
    seen.add(value);
    return value;
  };
  const knownIds = (key) =>
    new Set([...S.campaign.draft[key], ...(S.campaign.published?.[key] || [])].map((x) => x.id));

  const config = { positions: [], availabilityWindows: [] };
  for (const [key, min, max, emptyMessage, what] of TEXTS)
    config[key] = text(key, body[key], min, max, emptyMessage, what);

  config.opensOn = date('opensOn', body.opensOn, 'Enter the opening date.');
  config.closesOn = date('closesOn', body.closesOn, 'Enter the closing date.');
  config.interviewDate = date('interviewDate', body.interviewDate, 'Enter the interview date.');
  if (publish && config.closesOn && !f.has('closesOn')) {
    const closesOnLocked = applicationState(S, clock) === 'closed';
    if (config.opensOn && config.closesOn < config.opensOn) {
      f.add(
        'closesOn',
        `The closing date must be on or after the opening date (${config.opensOn}).`,
      );
    } else if (!closesOnLocked && config.closesOn < clock.today()) {
      f.add('closesOn', `The closing date cannot be before today (${clock.today()}).`);
    }
  }
  if (
    publish &&
    config.interviewDate &&
    config.closesOn &&
    config.interviewDate <= config.closesOn
  ) {
    f.add(
      'interviewDate',
      `The interview date must be later than the closing date (${config.closesOn}).`,
    );
  }

  // positions
  if (body.positions === undefined) f.add('positions', REQUIRED);
  else if (!Array.isArray(body.positions)) f.add('positions', 'Send the positions as a list.');
  else if (body.positions.length > 20) f.add('positions', 'A campaign has at most 20 positions.');
  else {
    if (publish && body.positions.length === 0) f.add('positions', 'Add at least one position.');
    const known = knownIds('positions');
    const seen = new Set();
    const titles = new Set();
    body.positions.forEach((row, i) => {
      const at = `positions[${i}]`;
      if (!isObject(row)) {
        f.add(at, 'A position must be an object.');
        return;
      }
      const p = { id: rowId(`${at}.id`, row.id, known, seen) };
      for (const [key, max, emptyMessage, what] of POSITION_TEXTS)
        p[key] = text(`${at}.${key}`, row[key], 1, max, emptyMessage, what);
      if (publish && p.department && p.title) {
        const pair = `${p.department.toLowerCase()}\n${p.title.toLowerCase()}`;
        if (titles.has(pair))
          f.add(`${at}.title`, 'Another position already has this department and title.');
        titles.add(pair);
      }
      p.quota = null;
      if (row.quota === undefined) f.add(`${at}.quota`, REQUIRED);
      else if (publish) {
        if (!Number.isInteger(row.quota) || row.quota < 1 || row.quota > 50)
          f.add(`${at}.quota`, 'The quota must be a whole number from 1 to 50.');
        else p.quota = row.quota;
      } else if (row.quota !== null) {
        if (!Number.isInteger(row.quota))
          f.add(
            `${at}.quota`,
            'Enter a whole number, or leave the quota empty while the campaign is a draft.',
          );
        else if (row.quota < 0 || row.quota > 50)
          f.add(`${at}.quota`, 'The quota must be a whole number from 0 to 50.');
        else p.quota = row.quota;
      }
      for (const [key, max, emptyMessage, what] of POSITION_LONG_TEXTS)
        p[key] = text(`${at}.${key}`, row[key], 1, max, emptyMessage, what);
      config.positions.push(p);
    });
  }

  // availability windows
  if (body.availabilityWindows === undefined) f.add('availabilityWindows', REQUIRED);
  else if (!Array.isArray(body.availabilityWindows))
    f.add('availabilityWindows', 'Send the availability windows as a list.');
  else if (body.availabilityWindows.length > 12)
    f.add('availabilityWindows', 'A campaign has at most 12 availability windows.');
  else {
    if (publish && body.availabilityWindows.length < 3)
      f.add('availabilityWindows', 'Add at least 3 availability windows.');
    const known = knownIds('availabilityWindows');
    const seen = new Set();
    body.availabilityWindows.forEach((row, i) => {
      const at = `availabilityWindows[${i}]`;
      if (!isObject(row)) {
        f.add(at, 'An availability window must be an object.');
        return;
      }
      const w = { id: rowId(`${at}.id`, row.id, known, seen) };
      w.startTime = time(`${at}.startTime`, row.startTime, 'Enter the start time.');
      w.endTime = time(`${at}.endTime`, row.endTime, 'Enter the end time.');
      if (publish && w.startTime && w.endTime) {
        if (w.endTime <= w.startTime)
          f.add(
            `${at}.endTime`,
            `The end time must be later than the start time (${w.startTime}).`,
          );
        else {
          const other = config.availabilityWindows.find(
            (o) =>
              o.startTime &&
              o.endTime &&
              o.endTime > o.startTime &&
              overlaps(toMin(w.startTime), toMin(w.endTime), toMin(o.startTime), toMin(o.endTime)),
          );
          if (other)
            f.add(
              `${at}.startTime`,
              `This window overlaps the window ${span(other.startTime, other.endTime)}.`,
            );
        }
      }
      config.availabilityWindows.push(w);
    });
    if (publish) windowsWithoutSlot(f, config.availabilityWindows);
  }

  f.check();
  return canonicalConfig(config);
}

/**
 * At least one slot duration of SLOT_MINUTES gives every published window an interview slot of its
 * own, counted as 06-schedule.md counts slots: every `slotMinutes` from the start of the earliest
 * window. An applicant who chose only windows without a slot of the chosen duration could not be
 * interviewed, and the windows are locked from the first application. When no duration does, the
 * windows without a slot of the duration that leaves the fewest of them (the shortest of the
 * durations that tie) are refused.
 */
function windowsWithoutSlot(f, windows) {
  const valid = windows.filter((w) => w.startTime && w.endTime && w.endTime > w.startTime);
  if (!valid.length) return;
  const earliest = Math.min(...valid.map((w) => toMin(w.startTime)));
  const first = (w, minutes) =>
    earliest + Math.ceil((toMin(w.startTime) - earliest) / minutes) * minutes;
  let best = null;
  for (const minutes of SLOT_MINUTES) {
    const missing = valid.filter((w) => first(w, minutes) + minutes > toMin(w.endTime));
    if (!missing.length) return;
    if (!best || missing.length < best.missing.length) best = { minutes, missing };
  }
  const durations = `${SLOT_MINUTES.slice(0, -1).join(', ')} or ${SLOT_MINUTES[SLOT_MINUTES.length - 1]} minutes`;
  const { minutes } = best;
  windows.forEach((w, i) => {
    const at = `availabilityWindows[${i}]`;
    if (!best.missing.includes(w) || f.has(`${at}.startTime`) || f.has(`${at}.endTime`)) return;
    const start = first(w, minutes);
    f.add(
      `${at}.endTime`,
      `No slot duration of ${durations} gives every window an interview slot of its own. With ${minutes} minutes, ` +
        `slots are counted every ${minutes} minutes from ${toTime(earliest)}, the start of the earliest window, and this window ` +
        `holds none: make it cover one, for example ${span(toTime(start), toTime(start + minutes))}.`,
    );
  });
}

/** The two 409 checks that follow the 400: a draft cannot hold a change that could never be published. */
function checkAgainstPublished(S, clock, config) {
  const published = S.campaign.published;
  if (!published) return;

  const kept = new Set(config.positions.map((p) => p.id));
  const removed = published.positions.filter(
    (p) => !kept.has(p.id) && applicationCount(S, p.id) > 0,
  );
  if (removed.length) {
    throw conflict(
      'POSITION_HAS_APPLICATIONS',
      'A position that already has applications cannot be removed.',
      [],
      removed.map((p) => {
        const n = applicationCount(S, p.id);
        return issue(
          'POSITION_HAS_APPLICATIONS',
          `${p.title} has ${n} ${plural(n, 'application', 'applications')} and must stay in the campaign.`,
          [p.id],
        );
      }),
    );
  }

  const lock = locks(S, clock);
  const received = 'because the campaign has received applications.';
  const f = new Fields();
  if (lock.opensOn && config.opensOn !== published.opensOn)
    f.add('opensOn', `The opening date is locked ${received}`);
  if (lock.closesOn && config.closesOn !== published.closesOn)
    f.add('closesOn', 'The closing date is locked because applications are closed.');
  if (lock.interviewDate && config.interviewDate !== published.interviewDate)
    f.add('interviewDate', `The interview date is locked ${received}`);
  if (
    lock.availabilityWindows &&
    !sameConfig(config.availabilityWindows, published.availabilityWindows)
  ) {
    f.add('availabilityWindows', `The availability windows are locked ${received}`);
  }
  if (f.list.length)
    throw conflict('CAMPAIGN_FIELD_LOCKED', 'Some fields can no longer be changed.', f.list);
}

/** Gives new rows their ids. Called only when the request is going to succeed. */
function assignIds(S, config) {
  for (const p of config.positions)
    if (p.id === null) p.id = `pos-${S.campaign.nextPositionNumber++}`;
  for (const w of config.availabilityWindows)
    if (w.id === null) w.id = `win-${S.campaign.nextWindowNumber++}`;
}

// ---------------------------------------------------------------- endpoints

export function getCampaign({ S, clock }) {
  if (!S.campaign.published) throw notFound('No campaign has been published yet.');
  return { status: 200, json: publicCampaign(S, clock) };
}

export function getDraft({ S, clock }) {
  return { status: 200, json: workingCopy(S, clock) };
}

/** Save as Draft. */
export function putDraft({ S, clock, json }) {
  if (confirmed(S)) throw scheduleConfirmed();
  const config = readConfiguration(S, clock, json(), false);
  checkAgainstPublished(S, clock, config);
  assignIds(S, config);
  S.campaign.draft = config;
  S.campaign.savedAt = clock.now();
  return { status: 200, json: workingCopy(S, clock) };
}

/** Publish Campaign. */
export function publish({ S, clock, json }) {
  if (confirmed(S)) throw scheduleConfirmed();
  const config = readConfiguration(S, clock, json(), true);
  checkAgainstPublished(S, clock, config);
  assignIds(S, config);
  const c = S.campaign;
  // The closing instant follows the dates only while applications are not closed. Once closed,
  // in either way, no publication writes it again, so publishing never reopens the campaign.
  if (applicationState(S, clock) !== 'closed') {
    c.closesAt = startOfDay(dayAfter(config.closesOn));
    c.closedEarly = false;
  }
  c.draft = config;
  c.published = structuredClone(config);
  c.savedAt = clock.now();
  c.publishedAt = clock.now();
  // A position that left the campaign cannot stay assigned to an interviewer.
  const positionIds = new Set(config.positions.map((p) => p.id));
  for (const i of S.setup.interviewers)
    i.positionIds = i.positionIds.filter((id) => positionIds.has(id));
  return { status: 200, json: workingCopy(S, clock) };
}

/** Close applications: the early closing of PO-03. */
export function closeApplications({ S, clock }) {
  const state = applicationState(S, clock);
  const c = S.campaign;
  if (state === 'closed')
    throw conflict(
      'APPLICATIONS_ALREADY_CLOSED',
      `Applications are already closed, since ${c.closesAt}.`,
    );
  if (state === 'unpublished')
    throw conflict(
      'CAMPAIGN_NOT_OPEN',
      'No campaign is published yet, so there are no applications to close.',
    );
  if (state === 'upcoming')
    throw conflict(
      'CAMPAIGN_NOT_OPEN',
      `Applications have not opened yet. They open at ${startOfDay(c.published.opensOn)}.`,
    );
  c.closesAt = clock.now();
  c.closedEarly = true;
  // The working copy follows the effective closing; nothing else in it is touched.
  c.published.closesOn = clock.today();
  c.draft.closesOn = clock.today();
  return { status: 200, json: workingCopy(S, clock) };
}
