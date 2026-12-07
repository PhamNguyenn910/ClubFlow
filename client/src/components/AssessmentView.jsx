import { formatInstant } from '../utils/dates.js';
import { SCORE_FIELDS, recommendationOf } from '../utils/interviews.js';

/**
 * A submitted assessment as the server returned it: the written assessment, each optional score
 * ("not given" when the interviewer gave none, never 0) and the optional recommendation, which is
 * advice and never the final decision.
 */
export function AssessmentView({ assessment }) {
  return (
    <div className="assessment-view">
      <p className="muted">
        Submitted{' '}
        <time dateTime={assessment.submittedAt}>{formatInstant(assessment.submittedAt)}</time>. An
        assessment cannot be edited.
      </p>
      <div className="assessment-comments">
        <p className="assessment-label">Written assessment</p>
        <p className="prose">{assessment.comments}</p>
      </div>
      <dl className="facts assessment-scores">
        {SCORE_FIELDS.map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              {Number.isInteger(assessment[key]) ? (
                `${assessment[key]} of 5`
              ) : (
                <span className="missing">Not given</span>
              )}
            </dd>
          </div>
        ))}
        <div>
          <dt>Recommendation (advice only)</dt>
          <dd>
            {assessment.recommendation ? (
              recommendationOf(assessment.recommendation)
            ) : (
              <span className="missing">No recommendation given</span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
