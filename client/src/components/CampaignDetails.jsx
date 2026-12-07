import { Badge } from './Badge.jsx';

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Stands where a value of the campaign has not been filled in (only the preview meets this). */
export function Missing({ children = 'Not filled in yet' }) {
  return <span className="missing">{children}</span>;
}

/** The positions in the order they were given, grouped under their departments. */
function byDepartment(positions) {
  const groups = [];
  for (const position of positions) {
    let group = groups.find((g) => g.name === position.department);
    if (!group) {
      group = { name: position.department, positions: [] };
      groups.push(group);
    }
    group.positions.push(position);
  }
  return groups;
}

/**
 * The body of the campaign page: dates, how to apply, and the positions by department.
 * The public campaign (C1) shows the published campaign with it; the preview of Manage campaign
 * (C3) shows the values of the form with it, so both look the same.
 *
 * @param {object} props
 * @param {{ label: string, value: import('react').ReactNode }[]} props.dates
 * @param {import('react').ReactNode} [props.datesNote]
 * @param {string} props.instructions
 * @param {{ key: string, department: string, title: string, quota: number | null, description: string, requirements: string }[]} props.positions
 * @param {import('react').ReactNode} props.noPositions  what to show when the list is empty
 * @param {(position: object, titleId: string) => import('react').ReactNode} [props.positionAction]
 */
export function CampaignDetails({
  dates,
  datesNote,
  instructions,
  positions,
  noPositions,
  positionAction,
}) {
  const departments = byDepartment(positions);
  return (
    <>
      <section className="card" aria-labelledby="dates-title">
        <h2 id="dates-title">Dates</h2>
        <dl className="facts">
          {dates.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
        {datesNote ? <p className="muted">{datesNote}</p> : null}
      </section>

      <section className="card" aria-labelledby="instructions-title">
        <h2 id="instructions-title">How to apply</h2>
        <p className="prose">{instructions || <Missing />}</p>
      </section>

      <section className="section" aria-labelledby="positions-title">
        <h2 id="positions-title">Positions</h2>
        <p className="muted">
          {count(positions.length, 'position', 'positions')} in{' '}
          {count(departments.length, 'department', 'departments')}
        </p>
        {positions.length === 0
          ? noPositions
          : departments.map((department, d) => (
              <section className="department" key={department.name || `department-${d}`}>
                <h3>{department.name || <Missing>Department not filled in</Missing>}</h3>
                <ul className="position-list">
                  {department.positions.map((position) => {
                    const titleId = `position-${position.key}`;
                    return (
                      <li className="card position" key={position.key}>
                        <div className="position-head">
                          <h4 id={titleId}>
                            {position.title || <Missing>Title not filled in</Missing>}
                          </h4>
                          {position.quota === null ? (
                            <Badge>Quota not set</Badge>
                          ) : (
                            <Badge tone="primary">{count(position.quota, 'place', 'places')}</Badge>
                          )}
                        </div>
                        <p className="prose">
                          {position.description || <Missing>Description not filled in</Missing>}
                        </p>
                        <p className="prose">
                          <strong>Requirements:</strong> {position.requirements || <Missing />}
                        </p>
                        {positionAction ? positionAction(position, titleId) : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
      </section>
    </>
  );
}
