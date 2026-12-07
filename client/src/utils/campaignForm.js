import { windowsWithoutSlot } from './slots.js';

// The campaign form of Manage campaign (C3): from what the API sent to the values of the inputs,
// back to the body of PUT /api/campaign/draft and POST /api/campaign/publish, and the checks
// the form makes before it sends. The rules and their messages follow docs/api/02-campaign.md,
// "The configuration"; the API checks everything again and has the last word.

let made = 0;
/** A key for one row on the screen. It is never sent: the server gives rows their ids. */
export const rowKey = (prefix) => `${prefix}${++made}`;

const text = (value) => (typeof value === 'string' ? value : '');
const orNull = (value) => (value === undefined || value === '' ? null : value);

/**
 * The configuration of a campaign, taken from the working copy (GET /api/campaign/draft) or
 * from the published campaign (GET /api/campaign): the keys both requests take, nothing else.
 */
export function configurationOf(source) {
  return {
    name: text(source.name),
    club: text(source.club),
    description: text(source.description),
    instructions: text(source.instructions),
    opensOn: orNull(source.opensOn),
    closesOn: orNull(source.closesOn),
    interviewDate: orNull(source.interviewDate),
    positions: (source.positions || []).map((p) => ({
      id: orNull(p.id),
      department: text(p.department),
      title: text(p.title),
      quota: orNull(p.quota),
      description: text(p.description),
      requirements: text(p.requirements),
    })),
    availabilityWindows: (source.availabilityWindows || []).map((w) => ({
      id: orNull(w.id),
      startTime: orNull(w.startTime),
      endTime: orNull(w.endTime),
    })),
  };
}

/**
 * The configuration the form starts from. It is the working copy, with one exception: once
 * applications are closed the closing date is locked to the published one, so a different date
 * still waiting in the working copy could never be sent again. The published date is used then.
 */
export function startingConfiguration(copy, published) {
  const configuration = configurationOf(copy);
  if (copy.locks.closesOn && published) configuration.closesOn = published.closesOn;
  return configuration;
}

/** { position id: number of applications }, from the working copy. */
export function applicationCounts(copy) {
  return Object.fromEntries((copy.positions || []).map((p) => [p.id, p.applicationCount || 0]));
}

export const emptyPosition = () => ({
  key: rowKey('p'),
  id: null,
  department: '',
  title: '',
  quota: '',
  description: '',
  requirements: '',
  applicationCount: 0,
});
export const emptyWindow = () => ({ key: rowKey('w'), id: null, startTime: '', endTime: '' });

/** A configuration -> the values of the inputs. Empty inputs are '' whatever the API sent (null or ""). */
export function formFrom(configuration, counts = {}) {
  return {
    name: configuration.name,
    club: configuration.club,
    description: configuration.description,
    instructions: configuration.instructions,
    opensOn: configuration.opensOn || '',
    closesOn: configuration.closesOn || '',
    interviewDate: configuration.interviewDate || '',
    positions: configuration.positions.map((p) => ({
      key: rowKey('p'),
      id: p.id,
      department: p.department,
      title: p.title,
      quota: p.quota === null ? '' : String(p.quota),
      description: p.description,
      requirements: p.requirements,
      applicationCount: (p.id && counts[p.id]) || 0,
    })),
    availabilityWindows: configuration.availabilityWindows.map((w) => ({
      key: rowKey('w'),
      id: w.id,
      startTime: w.startTime || '',
      endTime: w.endTime || '',
    })),
  };
}

/** The quota input -> null (empty), a whole number, or the text itself when it is neither. */
export function quotaOf(input) {
  const t = String(input).trim();
  if (!t) return null;
  return /^\d{1,4}$/.test(t) ? Number(t) : t;
}

/**
 * The values of the inputs -> the body of Save as Draft and Publish Campaign. Every key is
 * always there. An empty text is "", an empty date, time or quota is null, a new row has
 * id null, and a row the server already knows keeps its id.
 */
export function configurationFrom(form) {
  return {
    name: form.name.trim(),
    club: form.club.trim(),
    description: form.description.trim(),
    instructions: form.instructions.trim(),
    opensOn: form.opensOn || null,
    closesOn: form.closesOn || null,
    interviewDate: form.interviewDate || null,
    positions: form.positions.map((p) => ({
      id: p.id,
      department: p.department.trim(),
      title: p.title.trim(),
      quota: quotaOf(p.quota),
      description: p.description.trim(),
      requirements: p.requirements.trim(),
    })),
    availabilityWindows: form.availabilityWindows.map((w) => ({
      id: w.id,
      startTime: w.startTime || null,
      endTime: w.endTime || null,
    })),
  };
}

export const sameConfiguration = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const MAX_POSITIONS = 20;
export const MAX_WINDOWS = 12;
export const MIN_WINDOWS = 3;

// key, minimum when published, maximum, message when empty at publication, name in messages
const TEXTS = [
  ['name', 3, 120, 'Enter the campaign name.', 'The campaign name'],
  ['club', 2, 120, 'Enter the name of the club.', 'The club name'],
  ['description', 1, 2000, 'Describe the campaign.', 'The description'],
  ['instructions', 1, 2000, 'Enter the application instructions.', 'The instructions'],
];
const POSITION_TEXTS = [
  ['department', 80, 'Enter the department.', 'The department'],
  ['title', 80, 'Enter the position title.', 'The position title'],
  ['description', 1000, 'Describe the position.', 'The description'],
  ['requirements', 1000, 'Enter the requirements of the position.', 'The requirements'],
];

/**
 * Checks the form the way the API will: `action` 'draft' allows an incomplete campaign and only
 * refuses what could not be stored; 'publish' applies every rule of a campaign that goes public.
 * Returns { path: message } with the API's paths: "name", "positions[2].quota",
 * "availabilityWindows[1].endTime", and "positions" or "availabilityWindows" for a whole list.
 *
 * `context.today` is the server's current date (the date of `serverTime`, YYYY-MM-DD) and
 * `context.closesOnLocked` the lock of the closing date: while the date is not locked it cannot be
 * before that day. Without a server date that rule is left to the API, which puts its message on
 * the closing date. The browser's clock is never used.
 */
export function validate(form, action, context = {}) {
  const { today = null, closesOnLocked = false } = context;
  const publish = action === 'publish';
  const errors = {};
  const add = (path, message) => {
    if (!(path in errors)) errors[path] = message;
  };
  const checkText = (path, value, min, max, emptyMessage, what) => {
    const t = value.trim();
    if (publish && !t) add(path, emptyMessage);
    else if (t.length > max || (publish && t.length < min)) {
      add(
        path,
        publish && min > 1
          ? `${what} must have ${min} to ${max} characters.`
          : `${what} must have at most ${max} characters.`,
      );
    }
  };

  for (const [key, min, max, emptyMessage, what] of TEXTS)
    checkText(key, form[key], min, max, emptyMessage, what);

  if (publish) {
    if (!form.opensOn) add('opensOn', 'Enter the opening date.');
    if (!form.closesOn) add('closesOn', 'Enter the closing date.');
    else if (form.opensOn && form.closesOn < form.opensOn) {
      add('closesOn', `The closing date must be on or after the opening date (${form.opensOn}).`);
    } else if (today && !closesOnLocked && form.closesOn < today) {
      add('closesOn', `The closing date cannot be before today (${today}).`);
    }
    if (!form.interviewDate) add('interviewDate', 'Enter the interview date.');
    else if (form.closesOn && form.interviewDate <= form.closesOn) {
      add(
        'interviewDate',
        `The interview date must be later than the closing date (${form.closesOn}).`,
      );
    }
  }

  if (form.positions.length > MAX_POSITIONS)
    add('positions', `A campaign has at most ${MAX_POSITIONS} positions.`);
  else if (publish && form.positions.length === 0) add('positions', 'Add at least one position.');
  const pairs = new Set();
  form.positions.forEach((row, i) => {
    const at = `positions[${i}]`;
    for (const [key, max, emptyMessage, what] of POSITION_TEXTS)
      checkText(`${at}.${key}`, row[key], 1, max, emptyMessage, what);
    const department = row.department.trim().toLowerCase();
    const title = row.title.trim().toLowerCase();
    if (publish && department && title) {
      const pair = `${department}\n${title}`;
      if (pairs.has(pair))
        add(`${at}.title`, 'Another position already has this department and title.');
      pairs.add(pair);
    }
    const quota = quotaOf(row.quota);
    if (publish) {
      if (typeof quota !== 'number' || quota < 1 || quota > 50)
        add(`${at}.quota`, 'The quota must be a whole number from 1 to 50.');
    } else if (quota !== null) {
      if (typeof quota !== 'number')
        add(
          `${at}.quota`,
          'Enter a whole number, or leave the quota empty while the campaign is a draft.',
        );
      else if (quota > 50) add(`${at}.quota`, 'The quota must be a whole number from 0 to 50.');
    }
  });

  if (form.availabilityWindows.length > MAX_WINDOWS)
    add('availabilityWindows', `A campaign has at most ${MAX_WINDOWS} availability windows.`);
  else if (publish && form.availabilityWindows.length < MIN_WINDOWS)
    add('availabilityWindows', `Add at least ${MIN_WINDOWS} availability windows.`);
  if (publish) {
    const earlier = [];
    form.availabilityWindows.forEach((row, i) => {
      const at = `availabilityWindows[${i}]`;
      if (!row.startTime) add(`${at}.startTime`, 'Enter the start time.');
      if (!row.endTime) add(`${at}.endTime`, 'Enter the end time.');
      if (!row.startTime || !row.endTime) return;
      if (row.endTime <= row.startTime) {
        add(`${at}.endTime`, `The end time must be later than the start time (${row.startTime}).`);
        return;
      }
      // "HH:mm" compares as text; two windows that only touch do not overlap
      const other = earlier.find((o) => row.startTime < o.endTime && o.startTime < row.endTime);
      if (other)
        add(
          `${at}.startTime`,
          `This window overlaps the window ${other.startTime}–${other.endTime}.`,
        );
      earlier.push(row);
    });
    // at least one slot duration of 15, 20 or 30 minutes gives every window a slot of its own (02-campaign.md)
    for (const [i, message] of Object.entries(windowsWithoutSlot(form.availabilityWindows))) {
      const at = `availabilityWindows[${i}]`;
      if (!(`${at}.startTime` in errors) && !(`${at}.endTime` in errors))
        add(`${at}.endTime`, message);
    }
  }
  return errors;
}
