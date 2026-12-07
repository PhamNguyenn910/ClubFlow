import { useEffect, useRef } from 'react';

/**
 * Asks before work that is only in memory is lost, while `active` is true:
 *  - reloading, closing the tab or typing another address: the browser's own question;
 *  - a link of the app that leads to another screen: `onLeave(to)` is called instead of
 *    following it, and the screen asks in its own dialog, then navigates if the user agrees.
 * Links inside the same screen (an anchor to a row) are followed as usual.
 */
export function useLeaveGuard(active, onLeave) {
  const handler = useRef(onLeave);
  useEffect(() => {
    handler.current = onLeave;
  }, [onLeave]);

  useEffect(() => {
    if (!active) return undefined;
    const beforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = ''; // the browser shows its own text
    };
    const click = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download'))
        return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search)
        return;
      // Captured before the router sees the click: the screen decides.
      event.preventDefault();
      event.stopPropagation();
      handler.current(`${url.pathname}${url.search}${url.hash}`);
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', click, true);
    };
  }, [active]);
}
