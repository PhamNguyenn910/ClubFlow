import { useCallback, useEffect, useState } from 'react';

/**
 * Moves the keyboard focus after the next render. The forms with rows need it: when a button is
 * pressed, the element to focus (the new row, the first field with a message, the message that
 * tells how an action ended) is often not on the screen yet.
 *
 *   const focusOn = useFocusRequest(rootRef);
 *   focusOn({ id: 'positions-3-department' });  // an element by its id
 *   focusOn({ id: 'positions-2-remove', orId: 'positions-add' });  // the second when the first is not there
 *   focusOn('invalid');   // the first field with a message, or else the message region
 *   focusOn('message');   // the element marked data-message inside the root
 */
export function useFocusRequest(rootRef) {
  const [request, setRequest] = useState(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!request || !root) return;
    let target = null;
    if (request.id)
      target =
        document.getElementById(request.id) ||
        (request.orId ? document.getElementById(request.orId) : null);
    if (request.to === 'invalid') {
      target = root.querySelector(
        '[aria-invalid="true"]:not(:disabled), [data-invalid="true"]:not(:disabled)',
      );
    }
    if (!target && (request.to === 'invalid' || request.to === 'message'))
      target = root.querySelector('[data-message]');
    if (target) target.focus();
  }, [request, rootRef]);

  // A new object each time, so that asking twice for the same target focuses twice.
  return useCallback(
    (target) => setRequest(typeof target === 'string' ? { to: target } : { ...target }),
    [],
  );
}
