/** The top of a screen: its one <h1>, with an optional line above (eyebrow) and text below. */
export function PageHeader({ eyebrow, title, children }) {
  return (
    <div className="page-intro">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1>{title}</h1>
      {children}
    </div>
  );
}
