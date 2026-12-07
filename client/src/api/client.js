// The one module that talks to the API (docs/api/README.md). Every request goes through `send`:
// relative /api paths only, the Authorization header when someone is signed in, and one way of
// turning a failure into an ApiError that screens can show.

let currentToken = null;
let unauthenticatedHandler = () => {};

/** Called by the auth context whenever the session changes, so requests carry the right token. */
export function setAuthToken(token) {
  currentToken = token || null;
}

/** Called by the auth context once: what to do when the API says the token is not valid. */
export function setUnauthenticatedHandler(handler) {
  unauthenticatedHandler = handler || (() => {});
}

/**
 * Every failure of a request.
 *  - kind 'api': the API answered with its error shape. `status`, `code`, `message`, `fields`
 *    and `details` are the values of docs/api/README.md, section 3.
 *  - kind 'network': no answer at all (offline, the server is restarting).
 *  - kind 'unavailable': an answer that is not the API's (a proxy error page, HTML, broken JSON).
 *  - kind 'aborted': the screen cancelled the request. Never shown to the user.
 */
export class ApiError extends Error {
  constructor({ kind = 'api', status = 0, code = '', message, fields = [], details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }
}

export const isAborted = (error) => error instanceof ApiError && error.kind === 'aborted';

const aborted = () => new ApiError({ kind: 'aborted', message: 'The request was cancelled.' });
const unexpected = (status) =>
  new ApiError({
    kind: 'unavailable',
    status,
    code: 'UNEXPECTED_RESPONSE',
    message: `The server did not answer as expected (HTTP ${status}). Try again in a moment.`,
  });

/** /api/applications + { status: 'shortlisted', page: 2 } -> /api/applications?status=shortlisted&page=2 */
function buildUrl(path, query) {
  if (!path.startsWith('/api/'))
    throw new Error(`An API path is relative and starts with /api/: ${path}`);
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue; // left out means the default
    for (const item of Array.isArray(value) ? value : [value]) params.append(key, String(item));
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

/** Turns an answer that is not 2xx into an ApiError. */
async function errorFrom(response, token) {
  let payload = null;
  if ((response.headers.get('content-type') || '').includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }
  const e = payload && payload.error;
  if (!e || typeof e.code !== 'string' || typeof e.message !== 'string')
    return unexpected(response.status);
  // Only this answer means the session is over. A 403, a 500 or no answer never does.
  if (response.status === 401 && e.code === 'UNAUTHENTICATED' && token)
    unauthenticatedHandler(token);
  return new ApiError({
    status: response.status,
    code: e.code,
    message: e.message,
    fields: Array.isArray(e.fields) ? e.fields : [],
    details: Array.isArray(e.details) ? e.details : [],
  });
}

/**
 * Sends one request and returns the Response of a success, or throws an ApiError.
 * @param {string} method
 * @param {string} path           relative, starting with /api/
 * @param {object} [options]
 * @param {object} [options.query]      query parameters; empty values are left out
 * @param {object} [options.json]       a JSON body
 * @param {FormData} [options.form]     a multipart body; the browser writes its Content-Type
 * @param {AbortSignal} [options.signal]
 * @param {boolean} [options.auth=true] false for the public endpoints
 * @param {string} [options.accept]
 */
async function send(
  method,
  path,
  { query, json, form, signal, auth = true, accept = 'application/json' } = {},
) {
  const headers = { Accept: accept };
  const token = auth ? currentToken : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    body = form;
  }
  const url = buildUrl(path, query); // a wrong path is a mistake in the code, not a network failure
  let response;
  try {
    response = await fetch(url, { method, headers, body, signal });
  } catch (error) {
    if (error && error.name === 'AbortError') throw aborted();
    throw new ApiError({
      kind: 'network',
      message: 'The server could not be reached. Check the connection and try again.',
    });
  }
  if (!response.ok) throw await errorFrom(response, token);
  return response;
}

/** The JSON of a successful answer. */
async function readJson(response, signal) {
  if (!(response.headers.get('content-type') || '').includes('application/json'))
    throw unexpected(response.status);
  try {
    return await response.json();
  } catch {
    throw signal && signal.aborted ? aborted() : unexpected(response.status);
  }
}

/** `attachment; filename="clubflow-schedule.csv"` -> clubflow-schedule.csv */
function fileNameFrom(disposition) {
  const extended = /filename\*=UTF-8''([^;]+)/i.exec(disposition || '');
  if (extended) {
    try {
      return decodeURIComponent(extended[1]);
    } catch {
      // fall through to the plain form
    }
  }
  const plain = /filename="([^"]*)"/i.exec(disposition || '');
  return plain ? plain[1] : '';
}

const json =
  (method) =>
  async (path, options = {}) =>
    readJson(await send(method, path, options), options.signal);

export const api = {
  get: json('GET'),
  post: json('POST'),
  put: json('PUT'),
  patch: json('PATCH'),

  /**
   * A protected file (a CV, a CSV export), fetched with the Authorization header. A failure is
   * an ApiError like any other; it is never handed over as if it were the file.
   * @returns {Promise<{blob: Blob, type: string, fileName: string}>}
   */
  async getFile(path, options = {}) {
    const response = await send('GET', path, { ...options, accept: '*/*' });
    const type = response.headers.get('content-type') || '';
    if (type.includes('application/json') || type.includes('text/html'))
      throw unexpected(response.status);
    try {
      return {
        blob: await response.blob(),
        type,
        fileName: fileNameFrom(response.headers.get('content-disposition')),
      };
    } catch {
      throw options.signal && options.signal.aborted ? aborted() : unexpected(response.status);
    }
  },
};
