import { Fragment } from 'react';
import { Link } from 'react-router-dom';

const BLOCKERS = {
  SCHEDULE_NOT_CONFIRMED: { title: 'The interview schedule is not confirmed', fix: 'schedule' },
  MISSING_DECISIONS: { title: 'Applications without a final decision', fix: 'decision' },
  UNPROCESSED_INTERVIEWS: { title: 'Interviews without a recorded outcome', fix: 'outcome' },
};

/** Moves to the part of a result card where an issue is dealt with. */
function goTo(targetId) {
  const target = document.getElementById(targetId);
  if (target) {
    target.scrollIntoView({ block: 'center' });
    target.focus();
  }
}

/**
 * The blockers of publication as the server listed them (`code`, `message`, `ids`), each with a
 * way to the place where it is dealt with. Nothing is recorded from here.
 * `actions`: the result cards can be changed now, so the buttons lead to their controls.
 */
export function ResultBlockers({ blockers, actions }) {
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
              {info.fix === 'schedule' ? (
                <Link className="btn btn-small btn-secondary" to="/executive/schedule">
                  Go to Interview Scheduling
                </Link>
              ) : null}
              {info.fix === 'decision' && actions
                ? ids.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => goTo(`decision-${id}`)}
                    >
                      Decide {id}
                    </button>
                  ))
                : null}
              {info.fix === 'outcome' && actions
                ? ids.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => goTo(`outcome-${id}`)}
                    >
                      Record the outcome of {id}
                    </button>
                  ))
                : null}
              {(info.fix === 'decision' || info.fix === 'outcome') && !actions
                ? ids.map((id) => (
                    <a key={id} className="btn btn-small" href={`#result-${id}`}>
                      See {id}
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

/** The warnings of the results: told before publishing, but they do not stop it. */
export function ResultWarnings({ warnings }) {
  return (
    <ul className="blocker-list">
      {warnings.map((warning) => {
        const ids = Array.isArray(warning.ids) ? warning.ids : [];
        return (
          <li key={warning.code} className="blocker warning-item" data-warning={warning.code}>
            <p className="blocker-title">
              {warning.code === 'MISSING_ASSESSMENTS'
                ? 'Completed interviews without an assessment'
                : warning.code}
            </p>
            <p>{warning.message}</p>
            {ids.length ? (
              <p className="muted">
                Applications:{' '}
                {ids.map((id, i) => (
                  <Fragment key={id}>
                    {i ? ', ' : ''}
                    <a href={`#result-${id}`}>{id}</a>
                  </Fragment>
                ))}
                . A warning does not stop publication.
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
