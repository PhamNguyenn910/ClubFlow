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
export const validation = (fields) => new ApiError(400, 'VALIDATION_FAILED', 'Some fields are not valid.', fields);
export const invalidBody = (message) => validation([{ field: 'body', message }]);
export const unauthenticated = () =>
  new ApiError(401, 'UNAUTHENTICATED', 'Sign in to continue: the Authorization header is missing or its token is not valid.');
export const forbidden = (message) => new ApiError(403, 'FORBIDDEN', message);
export const forbiddenRole = (role) => forbidden(`Your role (${role}) cannot use this endpoint.`);
export const notFound = (message) => new ApiError(404, 'NOT_FOUND', message);
export const conflict = (code, message, fields = [], details = []) => new ApiError(409, code, message, fields, details);
export const scheduleConfirmed = () =>
  conflict('SCHEDULE_CONFIRMED', 'The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.');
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
export const toTime = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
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

// ---------------------------------------------------------------- request bodies

/**
 * Reads the request body into memory, up to `limit` bytes. A larger body is read to its end
 * without being kept, so the client still receives a normal answer.
 * @returns {Promise<{buffer: Buffer} | {tooLarge: true}>}
 */
export function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= limit) chunks.push(chunk);
      else chunks.length = 0;
    });
    req.on('end', () => resolve(size > limit ? { tooLarge: true } : { buffer: Buffer.concat(chunks) }));
    req.on('error', reject);
    // A client that goes away in the middle of a body: settle, so nothing waits for it for ever.
    req.on('close', () => reject(new Error('the request was closed before its body was complete')));
  });
}

/** The JSON object of a body, or a 400 on `body`. */
export function parseJson(body) {
  if (body.tooLarge) throw invalidBody('The body is too large.');
  let value;
  try {
    value = JSON.parse(body.buffer.toString('utf8'));
  } catch {
    throw invalidBody('The body is not valid JSON.');
  }
  if (!isObject(value)) throw invalidBody('The body must be a JSON object.');
  return value;
}

/**
 * Parses multipart/form-data held in memory.
 * @returns {{texts: Map<string, string[]>, files: Map<string, {filename: string, data: Buffer}[]>} | null}
 *   null when the body is not well-formed multipart.
 */
export function parseMultipart(buffer, contentType) {
  const m = /^multipart\/form-data\s*;.*?boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType || '');
  if (!m) return null;
  const delimiter = Buffer.from(`--${m[1] || m[2]}`);
  const texts = new Map();
  const files = new Map();
  let at = buffer.indexOf(delimiter);
  if (at < 0) return null;
  for (;;) {
    at += delimiter.length;
    if (buffer.subarray(at, at + 2).toString('latin1') === '--') return { texts, files }; // closing delimiter
    const headEnd = buffer.indexOf('\r\n\r\n', at);
    const next = buffer.indexOf(delimiter, headEnd < 0 ? at : headEnd + 4);
    if (headEnd < 0 || next < 0) return null;
    const head = buffer.subarray(at, headEnd).toString('utf8');
    const data = buffer.subarray(headEnd + 4, next - 2); // the part ends with CRLF before the delimiter
    const disposition = /content-disposition:\s*form-data\s*;([^\r\n]*)/i.exec(head);
    const name = disposition && /(?:^|;)\s*name="([^"]*)"/i.exec(disposition[1]);
    if (!name) return null;
    const filename = /(?:^|;)\s*filename="([^"]*)"/i.exec(disposition[1]);
    const target = filename ? files : texts;
    if (!target.has(name[1])) target.set(name[1], []);
    target.get(name[1]).push(filename ? { filename: filename[1], data: Buffer.from(data) } : data.toString('utf8'));
    at = next;
  }
}
