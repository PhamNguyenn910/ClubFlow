import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { isAborted } from '../api/client.js';

/**
 * Loads one thing from the API for a screen and says in which of its states the screen is.
 *
 *   const campaign = useApiData((signal) => getCampaign({ signal }), []);
 *   campaign.status   'loading' | 'error' | 'ready'
 *   campaign.data     the answer, when ready
 *   campaign.error    the ApiError, when it failed
 *   campaign.reload() loads again: the Retry button, or a refresh after a change
 *   campaign.setData  puts the API's answer to a change on the screen without another request
 *
 * One request per load. When `deps` change or the screen goes away the request is cancelled and
 * its answer, should it still arrive, is ignored. Nothing is retried by itself. An answer put on
 * the screen with setData is newer than any load still out, so that load's answer is ignored too.
 *
 * Every answer is kept with the `deps` it was loaded for. In the render in which the deps change,
 * before the new request has even been sent, the hook already says 'loading': the answer for an
 * earlier id or query is never handed out as the answer for the current one. A screen that wants
 * to keep showing its previous answer while the *same* thing is loaded again (a refresh after a
 * change) keeps it itself and checks that it belongs to the same deps.
 *
 * @param {(signal: AbortSignal) => Promise<any>} load
 * @param {Array<string|number|boolean|null>} deps  the values the request depends on (ids, a search string)
 */
export function useApiData(load, deps = []) {
  const key = JSON.stringify(deps); // the deps are plain values, so equal deps give the same key
  const [state, setState] = useState(() => ({ key, status: 'loading', data: null, error: null }));
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0); // the number of the load whose answer may still be shown
  const currentKey = useRef(key); // the deps of the screen as it is committed now
  useLayoutEffect(() => {
    currentKey.current = key;
  }, [key]);
  // `load` is a new function on every render. The load below runs again only when the caller's
  // deps (key) change or reload() is pressed (attempt), and then calls the `load` of that render.
  const loadRef = useRef(load);
  useLayoutEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    const controller = new AbortController();
    const mine = ++latest.current;
    const current = () => !controller.signal.aborted && mine === latest.current;
    setState((before) =>
      before.key === key && before.status === 'loading'
        ? before
        : { key, status: 'loading', data: null, error: null },
    );
    loadRef.current(controller.signal).then(
      (data) => {
        if (current()) setState({ key, status: 'ready', data, error: null });
      },
      (error) => {
        if (current() && !isAborted(error)) setState({ key, status: 'error', data: null, error });
      },
    );
    return () => controller.abort();
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  // Bound to the deps of the render it comes from: an answer to a change made for an earlier id
  // that arrives after the screen moved on is not put on the screen of the new id.
  const setData = useCallback(
    (data) => {
      if (currentKey.current !== key) return;
      latest.current += 1; // a load that is still out must not replace this
      setState({ key, status: 'ready', data, error: null });
    },
    [key],
  );

  const shown = state.key === key ? state : { key, status: 'loading', data: null, error: null };
  return { status: shown.status, data: shown.data, error: shown.error, reload, setData };
}
