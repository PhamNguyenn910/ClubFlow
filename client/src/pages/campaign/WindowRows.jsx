import { EmptyState } from '../../components/DataStates.jsx';
import { Field } from '../../components/Field.jsx';
import { MAX_WINDOWS, MIN_WINDOWS } from '../../utils/campaignForm.js';
import { fieldPath } from '../../utils/fieldErrors.js';

/**
 * The windows of the interview day that applicants choose from, one card per row.
 * `locked` comes from the API's locks: once the campaign has received applications the windows
 * can be read but no longer changed.
 */
export function WindowRows({ rows, errorAt, readOnly, locked, onChange, onAdd, onRemove }) {
  const listError = errorAt('availabilityWindows');
  const fixed = readOnly || locked;
  return (
    <section className="card" aria-labelledby="windows-title">
      <h2 id="windows-title">Applicant availability windows</h2>
      <p className="muted">
        Applicants tick the windows of the interview day in which they can come. A campaign that
        goes public has {MIN_WINDOWS} to {MAX_WINDOWS} windows that do not overlap. Times are
        Vietnam time (UTC+7).
      </p>
      {locked && !readOnly ? (
        <p className="lock-note">
          Locked: the campaign has received applications, and their answers refer to these windows.
        </p>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState title="No availability windows yet">
          <p>
            {fixed
              ? 'This campaign lists no availability window.'
              : `Add at least ${MIN_WINDOWS} windows before the campaign is published.`}
          </p>
        </EmptyState>
      ) : (
        <ol className="row-list row-list-compact">
          {rows.map((row, i) => {
            const path = (field) => fieldPath('availabilityWindows', i, field);
            const change = (field) => (event) => onChange(row.key, field, event.target.value);
            return (
              <li key={row.key}>
                <fieldset className="row-card">
                  <legend>
                    Window {i + 1}
                    {row.id ? '' : ' (new)'}
                  </legend>
                  <div className="field-grid field-grid-2">
                    <Field
                      label="Start time"
                      type="time"
                      name={path('startTime')}
                      value={row.startTime}
                      onChange={change('startTime')}
                      error={errorAt(path('startTime'))}
                      disabled={locked}
                    />
                    <Field
                      label="End time"
                      type="time"
                      name={path('endTime')}
                      value={row.endTime}
                      onChange={change('endTime')}
                      error={errorAt(path('endTime'))}
                      disabled={locked}
                    />
                  </div>
                  {fixed ? null : (
                    <div className="button-row">
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        id={`availabilityWindows-${i}-remove`}
                        onClick={() => onRemove(row.key)}
                      >
                        Remove window {i + 1}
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
        <p className="field-error" id="availabilityWindows-error">
          {listError}
        </p>
      ) : null}
      {fixed ? null : (
        <div className="button-row">
          <button
            type="button"
            className="btn btn-secondary"
            id="availabilityWindows-add"
            onClick={onAdd}
            disabled={rows.length >= MAX_WINDOWS}
            data-invalid={listError ? 'true' : undefined}
            aria-describedby={listError ? 'availabilityWindows-error' : undefined}
          >
            Add window
          </button>
          {rows.length >= MAX_WINDOWS ? (
            <span className="muted">A campaign has at most {MAX_WINDOWS} windows.</span>
          ) : null}
        </div>
      )}
    </section>
  );
}
