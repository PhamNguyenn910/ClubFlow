import { Link } from 'react-router-dom';
import { ROLES } from '../auth/roles.js';
import { Badge } from './Badge.jsx';
import { PageHeader } from './PageHeader.jsx';

/**
 * The parts the three role homes share: who is signed in (from the API's user object) and the
 * links to that role's screens. `children` is the place for what only one role shows.
 */
export function RoleHome({ user, intro, children }) {
  const role = ROLES[user.role];
  const details = [
    ['Name', user.fullName],
    ['Role', role.label],
    ['E-mail', user.email],
    ['Student ID', user.studentId],
    ['Faculty', user.faculty],
    ['Phone', user.phone],
  ].filter(([, value]) => value); // the API sends null where a role has no such detail

  return (
    <>
      <PageHeader eyebrow={`${role.label} home`} title={`Welcome, ${user.fullName}`}>
        <p className="lead">{intro}</p>
      </PageHeader>

      <section className="card" aria-labelledby="account-title">
        <h2 id="account-title">Your account</h2>
        <dl className="facts">
          {details.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {children}

      <section className="section" aria-labelledby="areas-title">
        <h2 id="areas-title">Your screens</h2>
        <ul className="area-list">
          {role.areas.map((area) => (
            <li className="card area" key={area.to}>
              <h3>
                <Link to={area.to}>{area.label}</Link>
              </h3>
              <p>{area.about}</p>
              <div className="badge-row">
                <Badge>Step {area.step}</Badge>
                {area.built ? null : <Badge tone="warning">Not built yet</Badge>}
              </div>
            </li>
          ))}
          <li className="card area">
            <h3>
              <Link to="/">Published campaign</Link>
            </h3>
            <p>The campaign as visitors and applicants see it.</p>
            <div className="badge-row">
              <Badge>Step C1</Badge>
            </div>
          </li>
        </ul>
      </section>
    </>
  );
}
