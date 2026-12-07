// Errors, request bodies and small validation helpers shared by the endpoint modules.

// ---------------------------------------------------------------- errors (README, section 3)

/** An answer that is not a success. Thrown by a handler, turned into JSON by server.mjs. */
export class ApiError extends Error {
  constructor(status, code, message, fields = [], details = []) {
    super(message);
    this.status = status;
    this.body = { error: { code, message, fields, details } };
  }
}

export const issue = (code, message, ids = []) => ({ code, message, ids });
export const validation = (fields) =>
  new ApiError(400, 'VALIDATION_FAILED', 'Some fields are not valid.', fields);
export const invalidBody = (message) => validation([{ field: 'body', message }]);
export const unauthenticated = () =>
  new ApiError(
    401,
    'UNAUTHENTICATED',
    'Sign in to continue: the Authorization header is missing or its token is not valid.',
  );
export const forbidden = (message) => new ApiError(403, 'FORBIDDEN', message);
export const forbiddenRole = (role) => forbidden(`Your role (${role}) cannot use this endpoint.`);
export const notFound = (message) => new ApiError(404, 'NOT_FOUND', message);
export const conflict = (code, message, fields = [], details = []) =>
  new ApiError(409, code, message, fields, details);
export const scheduleConfirmed = () =>
  conflict(
    'SCHEDULE_CONFIRMED',
    'The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.',
  );
export const resultsPublished = () =>
  conflict('RESULTS_PUBLISHED', 'The final results are published and can no longer be changed.');

/** Collects the rejected inputs of one request: at most one message per field, in the order added. */
export class Fields {
  list = [];

  add(field, message) {
    if (!this.list.some((f) => f.field === field)) this.list.push({ field, message });
  }

  has(field) {
    return this.list.some((f) => f.field === field);
  }

  /** Throws the 400 when anything was rejected. */
  check() {
    if (this.list.length) throw validation(this.list);
  }
}

// ---------------------------------------------------------------- values

// PostgreSQL UTF-8 text and JSONB accept Unicode scalar values except U+0000.
export const isStorageText = (value) =>
  typeof value === 'string' && value.isWellFormed() && !value.includes('\u0000');
export const INVALID_TEXT = 'Use valid Unicode text without a null character.';

export const REQUIRED = 'This field is required.';
export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const plural = (n, one, many) => (n === 1 ? one : many);

export const isDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
export const isTime = (v) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const toMin = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const toTime = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const span = (startTime, endTime) => `${startTime}–${endTime}`;
/** Two spans overlap when each starts before the other ends (README, section 5). */
export const overlaps = (s1, e1, s2, e2) => s1 < e2 && s2 < e1;
/** Sorted spans with touching or overlapping ones joined: [[start, end], ...] in minutes. */
export const mergeSpans = (spans) => {
  const out = [];
  for (const [s, e] of [...spans].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && last[1] >= s) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
};
export const SLOT_MINUTES = [15, 20, 30];
