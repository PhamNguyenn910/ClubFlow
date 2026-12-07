import { Choice } from '../../components/Choice.jsx';
import { Field } from '../../components/Field.jsx';
import { MAX_SPANS } from '../../utils/setupForm.js';
import { fieldPath } from '../../utils/fieldErrors.js';

/**
 * One interviewer: the published positions they interview for and the spans of the interview
 * day in which they are available. `index` is the interviewer's place in the list of the API,
 * which is also their place in the request ("interviewers[1].availability[0].endTime").
 */
export function InterviewerCard({
  index,
  person,
  values,
  positions,
  readOnly,
  errorAt,
  positionsError,
  onTogglePosition,
  onChangeSpan,
  onAddSpan,
  onRemoveSpan,
}) {
  const base = `interviewers-${index}`;
  const listPath = fieldPath('interviewers', index, 'availability');
  const listError = errorAt(listPath);
  const full = values.availability.length >= MAX_SPANS;
  return (
    <article className="card" aria-labelledby={`${base}-name`}>
      <div>
        <h3 id={`${base}-name`}>{person.fullName}</h3>
        <p className="muted interviewer-email">{person.email}</p>
      </div>

      <fieldset className="choice-group">
        <legend>Positions {person.fullName} interviews for</legend>
        {positions.length === 0 ? (
          <p className="muted">The published campaign lists no position.</p>
        ) : (
          <div className="choice-list">
            {positions.map((position) => (
              <Choice
                key={position.id}
                id={`${base}-positionIds-${position.id}`}
                label={`${position.title} (${position.department})`}
                checked={values.positionIds.includes(position.id)}
                onChange={(event) => onTogglePosition(position.id, event.target.checked)}
                invalid={Boolean(positionsError)}
                describedBy={positionsError ? `${base}-positionIds-error` : undefined}
              />
            ))}
          </div>
        )}
        {positionsError ? (
          <p className="field-error" id={`${base}-positionIds-error`}>
            {positionsError}
          </p>
        ) : null}
        {values.positionIds.length === 0 && positions.length > 0 ? (
          <p className="field-hint">
            No position selected: this interviewer is not scheduled for any interview.
          </p>
        ) : null}
      </fieldset>

      <div className="section">
        <h4>Availability on the interview day</h4>
        {values.availability.length === 0 ? (
          <p className="muted">No availability span yet: this interviewer cannot be scheduled.</p>
        ) : (
          <ol className="row-list row-list-compact">
            {values.availability.map((row, j) => {
              const path = (field) => fieldPath('interviewers', index, 'availability', j, field);
              return (
                <li key={row.key}>
                  <fieldset className="row-card">
                    <legend>Span {j + 1}</legend>
                    <div className="field-grid field-grid-2">
                      <Field
                        label="Start time"
                        type="time"
                        name={path('startTime')}
                        value={row.startTime}
                        onChange={(event) => onChangeSpan(row.key, 'startTime', event.target.value)}
                        error={errorAt(path('startTime'))}
                      />
                      <Field
                        label="End time"
                        type="time"
                        name={path('endTime')}
                        value={row.endTime}
                        onChange={(event) => onChangeSpan(row.key, 'endTime', event.target.value)}
                        error={errorAt(path('endTime'))}
                      />
                    </div>
                    {readOnly ? null : (
                      <div className="button-row">
                        <button
                          type="button"
                          className="btn btn-small btn-danger"
                          id={`${base}-availability-${j}-remove`}
                          aria-label={`Remove span ${j + 1} of ${person.fullName}`}
                          onClick={() => onRemoveSpan(row.key)}
                        >
                          Remove span {j + 1}
                        </button>
                      </div>
                    )}
                  </fieldset>
                </li>
              );
            })}
          </ol>
        )}
        {listError ? (
          <p className="field-error" id={`${base}-availability-error`}>
            {listError}
          </p>
        ) : null}
        {readOnly ? null : (
          <div className="button-row">
            <button
              type="button"
              className="btn btn-secondary btn-small"
              id={`${base}-availability-add`}
              aria-label={`Add availability span for ${person.fullName}`}
              onClick={onAddSpan}
              disabled={full}
              data-invalid={listError ? 'true' : undefined}
              aria-describedby={listError ? `${base}-availability-error` : undefined}
            >
              Add availability span
            </button>
            {full ? (
              <span className="muted">An interviewer has at most {MAX_SPANS} spans.</span>
            ) : null}
          </div>
        )}
      </div>
    </article>
  );
}
