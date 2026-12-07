// Interview slots as docs/api/06-schedule.md, "Slots", counts them: the interview date is cut
// into slots of the slot duration, counted from the start of the campaign's earliest availability
// window; a slot exists when it lies inside the windows (windows that touch count as one span).
// The server works out the slots of the schedule itself; these functions only let a form check,
// before sending, the rules the contract states with the same counting (02-campaign.md and
// 06-schedule.md), and say where a duration leaves windows without a slot of their own.
// client/tests/slots.check.mjs compares them with the mock's own functions.

/**
 * The slot durations of the contract (06-schedule.md): every published window holds a slot of its
 * own with at least one of them (02-campaign.md).
 */
export const SLOT_DURATIONS = [15, 20, 30];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const toMin = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const toTime = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** The windows with two valid times and an end after the start. */
const usable = (windows) =>
  (windows || []).filter(
    (w) =>
      w && TIME.test(w.startTime || '') && TIME.test(w.endTime || '') && w.endTime > w.startTime,
  );

/** The start of the earliest usable window in minutes, or null. */
function earliestStart(windows) {
  const starts = usable(windows).map((w) => toMin(w.startTime));
  return starts.length ? Math.min(...starts) : null;
}

/** Every slot of the interview date for `minutes`: [{ startTime, endTime }], earliest first. */
export function daySlots(windows, minutes) {
  const spans = [];
  for (const [s, e] of usable(windows)
    .map((w) => [toMin(w.startTime), toMin(w.endTime)])
    .sort((a, b) => a[0] - b[0])) {
    const last = spans[spans.length - 1];
    if (last && last[1] >= s) last[1] = Math.max(last[1], e);
    else spans.push([s, e]);
  }
  const slots = [];
  if (!spans.length || !minutes) return slots;
  for (let start = spans[0][0]; start + minutes <= spans[spans.length - 1][1]; start += minutes) {
    if (spans.some(([a, b]) => a <= start && start + minutes <= b))
      slots.push({ startTime: toTime(start), endTime: toTime(start + minutes) });
  }
  return slots;
}

/**
 * The first slot of `minutes` that starts in the window, counted from `earliest`, as
 * { startTime, endTime }, and whether it ends inside the window.
 */
function firstSlotOf(window, earliest, minutes) {
  const start = toMin(window.startTime);
  const first = earliest + Math.ceil((start - earliest) / minutes) * minutes;
  return {
    startTime: toTime(first),
    endTime: toTime(first + minutes),
    fits: first + minutes <= toMin(window.endTime),
  };
}

/**
 * The publication rule of 02-campaign.md: at least one slot duration of 15, 20 or 30 minutes gives
 * every window a slot of its own, the slots counted from the start of the earliest window. Returns
 * {} when one does. Otherwise returns { index of the row: message } for the rows whose times are
 * valid and hold no slot with the duration that leaves the fewest such windows (the shortest of
 * the durations that tie); the message is the API's.
 */
export function windowsWithoutSlot(windows) {
  const earliest = earliestStart(windows);
  const problems = {};
  if (earliest === null) return problems;
  const rows = (windows || []).map((w, i) => [w, i]).filter(([w]) => usable([w]).length);
  let best = null;
  for (const minutes of SLOT_DURATIONS) {
    const missing = rows.filter(([w]) => !firstSlotOf(w, earliest, minutes).fits);
    if (missing.length === 0) return problems;
    if (!best || missing.length < best.missing.length) best = { minutes, missing };
  }
  const durations = `${SLOT_DURATIONS.slice(0, -1).join(', ')} or ${SLOT_DURATIONS[SLOT_DURATIONS.length - 1]} minutes`;
  for (const [w, i] of best.missing) {
    const slot = firstSlotOf(w, earliest, best.minutes);
    problems[i] =
      `No slot duration of ${durations} gives every window an interview slot of its own. With ${best.minutes} minutes, ` +
      `slots are counted every ${best.minutes} minutes from ${toTime(earliest)}, the start of the earliest window, and this window ` +
      `holds none: make it cover one, for example ${slot.startTime}–${slot.endTime}.`;
  }
  return problems;
}

/** "09:00–09:20": a window or a slot as the screens write it. */
const label = (x) => `${x.startTime}–${x.endTime}`;
/** True when the two time spans share more than a point ("HH:mm" compares as text). */
const overlap = (x, y) => x.startTime < y.endTime && y.startTime < x.endTime;
const byStart = (x, y) => (x.startTime < y.startTime ? -1 : x.startTime > y.startTime ? 1 : 0);

/** The usable windows with none of `slots` inside the window itself. */
function withoutOwnSlot(windows, slots) {
  return usable(windows).filter(
    (w) => !slots.some((s) => w.startTime <= s.startTime && s.endTime <= w.endTime),
  );
}

/**
 * Where the slots of `minutes` lie, for the note of Interview setup. An applicant is placed only
 * in a slot that lies inside the windows they chose, windows that touch counting as one span
 * (06-schedule.md): a window with no slot of its own may still share one with a window it
 * touches, and only an applicant who chose every window of that slot can be placed there. Returns
 *   { slots, across, none, touching }
 * - slots: every slot of the day (daySlots);
 * - across: for the windows with no slot of their own, each slot that lies partly in them, with
 *   every window it lies across, earliest first, as
 *   [{ slot: '09:00–09:30', windows: ['09:00–09:15', '09:15–09:30'] }]: windows never overlap
 *   (02-campaign.md), so an applicant is placed in such a slot only after choosing all of them;
 * - none: the windows, as "09:00–09:15" texts in the order given, that no slot reaches, even
 *   with the windows they touch: an applicant who chose only such windows cannot be placed;
 * - touching: the windows that touch another window, in the order given, so that the note says
 *   "even together with the windows they touch" only where some do.
 * Every window holds a slot of its own when `across` and `none` are both empty.
 */
export function slotCover(windows, minutes) {
  const slots = daySlots(windows, minutes);
  const list = usable(windows);
  const across = new Map();
  const none = [];
  for (const w of withoutOwnSlot(list, slots)) {
    const shared = slots.filter((s) => overlap(w, s));
    if (shared.length === 0) none.push(label(w));
    for (const s of shared) {
      if (!across.has(label(s)))
        across.set(label(s), {
          slot: label(s),
          windows: list
            .filter((v) => overlap(v, s))
            .sort(byStart)
            .map(label),
        });
    }
  }
  const touching = list
    .filter((w) =>
      list.some((v) => v !== w && (v.endTime === w.startTime || v.startTime === w.endTime)),
    )
    .map(label);
  return {
    slots,
    across: [...across.values()].sort((x, y) => (x.slot < y.slot ? -1 : 1)),
    none,
    touching,
  };
}

/** The durations among `durations` with which every window holds a slot of its own. */
export function durationsForEveryWindow(windows, durations) {
  if (usable(windows).length === 0) return [];
  return durations.filter(
    (minutes) => withoutOwnSlot(windows, daySlots(windows, minutes)).length === 0,
  );
}

/** The slots of `minutes` that lie inside the time window from `start` to `end`. */
export const slotsBetween = (windows, minutes, start, end) =>
  daySlots(windows, minutes).filter((s) => s.startTime >= start && s.endTime <= end);
