// The one place the mock reads time from (docs/api/README.md, section 5).
//
// Every instant in the API is Vietnam time, UTC+7, written with the +07:00 offset. The mock uses
// a deterministic demo clock: it starts at DEMO_NOW and does not tick. PA#4 keeps this module's
// interface and adds a real clock behind it.

const HOUR = 3600 * 1000;
const OFFSET = 7 * HOUR;

/** Milliseconds since the epoch -> "2026-11-12T09:00:00+07:00". */
export const toInstant = (ms) => `${new Date(ms + OFFSET).toISOString().slice(0, 19)}+07:00`;
/** "2026-11-12T09:00:00+07:00" -> milliseconds since the epoch (NaN when it is not an instant). */
export const toMs = (instant) => Date.parse(instant);
/** 00:00 of a calendar date, as an instant. */
export const startOfDay = (date) => `${date}T00:00:00+07:00`;
/** A time of day on a calendar date, as an instant. */
export const instantOf = (date, time) => `${date}T${time}:00+07:00`;
/** The calendar date after the given one. */
export const dayAfter = (date) => toInstant(toMs(startOfDay(date)) + 24 * HOUR).slice(0, 10);

/**
 * @param {string} start  the instant the clock starts at (DEMO_NOW)
 * @param {'step'|'fixed'} mode  whether stepTo() may move the clock (DEMO_CLOCK)
 */
export function createClock(start, mode) {
  let ms = toMs(start);
  return {
    /** The current instant. */
    now: () => toInstant(ms),
    /** The current calendar date in Vietnam. */
    today: () => toInstant(ms).slice(0, 10),
    /** True when the clock has reached the instant. */
    reached: (instant) => ms >= toMs(instant),
    /**
     * Test-environment behaviour, not a business rule: moves the demo clock forward to the
     * instant. It never moves backward, and it does nothing with DEMO_CLOCK=fixed.
     */
    stepTo(instant) {
      const target = toMs(instant);
      if (mode === 'step' && target > ms) ms = target;
    },
  };
}
