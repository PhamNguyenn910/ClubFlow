/** A short status label. `tone` is 'neutral', 'primary', 'success', 'warning' or 'danger'. */
export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
