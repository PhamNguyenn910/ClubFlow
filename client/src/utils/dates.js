// ClubFlow runs on Vietnam time, UTC+7 (docs/api/README.md, section 5). These functions only
// format what the API sent. Nothing here reads the browser's clock or decides what is open.

const ZONE = 'Asia/Ho_Chi_Minh';
const instantFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "2026-11-21T00:00:00+07:00" -> "21 Nov 2026, 00:00" in Vietnam time, whatever zone the browser is in. */
export function formatInstant(instant) {
  const date = new Date(instant);
  return Number.isNaN(date.getTime()) ? String(instant ?? '') : instantFormat.format(date);
}

/** A sentence of the API with its instants written for people: "closed at 2026-11-12T09:00:00+07:00." -> "closed at 12 Nov 2026, 09:00." */
export const withReadableInstants = (text) =>
  String(text ?? '').replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00/g, formatInstant);

/** "2026-11-24" -> "Tue, 24 Nov 2026". A calendar date has no time zone, so none is applied. */
export function formatDate(day) {
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? String(day ?? '') : dateFormat.format(date);
}

/**
 * The calendar date in Vietnam (YYYY-MM-DD) of an instant the API sent, such as `serverTime`:
 * "2026-11-12T09:00:00+07:00" -> "2026-11-12". Null when there is no valid instant. It converts
 * the given instant; the browser's clock is not read.
 */
export function vietnamDateOf(instant) {
  const ms = typeof instant === 'string' ? Date.parse(instant) : NaN;
  return Number.isNaN(ms) ? null : new Date(ms + 7 * 3600 * 1000).toISOString().slice(0, 10);
}
