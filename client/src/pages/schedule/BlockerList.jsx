import { Link } from 'react-router-dom';
import { BLOCKERS } from '../../utils/schedule.js';

/**
 * The blockers of confirmation as the server listed them (`code`, `message`, `ids`), each with
 * the place where the Executive clears it. Nothing is cleared from here: the campaign is changed
 * in Manage campaign, screening in Application Review, interviews in the list below.
 * `editable`: the interviews of the list can be opened in the slot editor now.
 */
export function BlockerList({ blockers, editable, onOpen }) {
  return (
    <ul className="blocker-list">
      {blockers.map((blocker) => {
        const info = BLOCKERS[blocker.code] || { title: blocker.code, fix: null };
        const ids = Array.isArray(blocker.ids) ? blocker.ids : [];
        return (
          <li key={blocker.code} className="blocker" data-blocker={blocker.code}>
            <p className="blocker-title">{info.title}</p>
            <p>{blocker.message}</p>
            {ids.length ? <p className="muted">Applications: {ids.join(', ')}</p> : null}
            <div className="button-row">
              {info.fix === 'campaign' ? (
                <Link className="btn btn-small btn-secondary" to="/executive/campaign">
                  {info.action}
                </Link>
              ) : null}
              {info.fix === 'review' ? (
                <Link className="btn btn-small btn-secondary" to="/executive/applications">
                  {info.action}
                </Link>
              ) : null}
              {info.fix === 'unreviewed' ? (
                <>
                  <Link
                    className="btn btn-small btn-secondary"
                    to={{ pathname: '/executive/applications', search: '?status=submitted' }}
                  >
                    {info.action}
                  </Link>
                  {ids.map((id) => (
                    <Link
                      key={id}
                      className="btn btn-small"
                      to={{
                        pathname: `/executive/applications/${encodeURIComponent(id)}`,
                        search: '?status=submitted',
                      }}
                    >
                      Review {id}
                    </Link>
                  ))}
                </>
              ) : null}
              {(info.fix === 'assign' || info.fix === 'resolve') && editable
                ? ids.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => onOpen(id)}
                    >
                      {info.fix === 'assign' ? `+ Assign Slot to ${id}` : `Resolve ${id}`}
                    </button>
                  ))
                : null}
              {(info.fix === 'assign' || info.fix === 'resolve') && !editable
                ? ids.map((id) => (
                    <a key={id} className="btn btn-small" href={`#row-${id}`}>
                      See {id} in the list
                    </a>
                  ))
                : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
