// Field errors of a form, in the form the API reports them (docs/api/README.md, section 6):
// a list of { field, message } where `field` is a path such as "email", "positions[4].quota" or
// "interviewers[1].availability[0].endTime". The same paths are used for the checks a form makes
// itself, so one lookup serves both.

/** error.fields -> { "positions[4].quota": "The quota must be…" } (the first message of a field wins). */
export function fieldErrorsFrom(error) {
  const errors = {};
  for (const item of (error && error.fields) || []) {
    if (item && typeof item.field === 'string' && !(item.field in errors))
      errors[item.field] = item.message;
  }
  return errors;
}

/** fieldPath('positions', 4, 'quota') -> "positions[4].quota": the path of an input in a repeated row. */
export function fieldPath(...parts) {
  let path = '';
  for (const part of parts)
    path += typeof part === 'number' ? `[${part}]` : path ? `.${part}` : part;
  return path;
}

/** "positions[4].quota" -> "positions-4-quota": a value that is valid as an element id. */
export function fieldId(path) {
  return path.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** The messages whose field has no input on the form (for example "body"), to show above it. */
export function unplacedMessages(errors, placedPaths) {
  return Object.entries(errors)
    .filter(([path]) => !placedPaths.includes(path))
    .map(([, message]) => message);
}

/**
 * A field path with the positions of its rows replaced by the rows' own keys:
 * "positions[2].title" -> "positions[#p7].title". Messages of the API are stored under this
 * form of the path, so that a message stays with its row when a row above it is removed.
 *
 * @param {string} path
 * @param {(listPath: string, index: number) => string | undefined} keyOf
 *   the key of row `index` of the list at `listPath` ("positions", "interviewers[1].availability");
 *   undefined for a list whose rows never move
 */
export function pinnedPath(path, keyOf) {
  let done = '';
  let rest = path;
  for (;;) {
    const m = /^([^[\]]*)\[(\d+)\]/.exec(rest);
    if (!m) return done + rest;
    const listPath = done + m[1];
    const key = keyOf(listPath, Number(m[2]));
    done = `${listPath}[${key === undefined ? m[2] : `#${key}`}]`;
    rest = rest.slice(m[0].length);
  }
}

/** { path: message } -> { pinned path: message } */
export function pinErrors(errors, keyOf) {
  return Object.fromEntries(
    Object.entries(errors).map(([path, message]) => [pinnedPath(path, keyOf), message]),
  );
}
