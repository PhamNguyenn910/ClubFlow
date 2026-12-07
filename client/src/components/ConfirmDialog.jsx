import { useEffect, useId, useRef } from 'react';

/**
 * Asks before an action that cannot be taken back. Built on the native <dialog>: the browser
 * keeps the focus inside while it is open, closes it on Escape and returns the focus to the
 * button that opened it.
 *
 *   <ConfirmDialog open={asking} title="Close applications?" confirmLabel="Close applications"
 *     onConfirm={close} onCancel={() => setAsking(false)}>…what will happen…</ConfirmDialog>
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault(); // Escape: the parent decides, so `open` stays the one truth
        if (!busy) onCancel();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      <div className="dialog-body">{children}</div>
      <div className="button-row dialog-actions">
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </button>
        <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={busy}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
