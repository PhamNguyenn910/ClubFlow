/**
 * A message above a form or a section. `tone` is 'danger', 'warning', 'success' or 'info'.
 * A danger or warning alert is announced to screen readers when it appears.
 */
export function Alert({ tone = 'info', title, children }) {
  const urgent = tone === 'danger' || tone === 'warning';
  return (
    <div className={`alert alert-${tone}`} role={urgent ? 'alert' : 'status'}>
      {title ? <p className="alert-title">{title}</p> : null}
      <div className="alert-body">{children}</div>
    </div>
  );
}
