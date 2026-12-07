import { EmptyState } from '../../components/DataStates.jsx';
import { Field } from '../../components/Field.jsx';
import { MAX_POSITIONS } from '../../utils/campaignForm.js';
import { fieldPath } from '../../utils/fieldErrors.js';

const count = (n) => `${n} ${n === 1 ? 'application' : 'applications'}`;

/**
 * The positions of the campaign, one card per row. A row is found by its `key`, which only
 * lives on the screen; the field paths ("positions[2].title") use the row's place in the list,
 * as the API does.
 */
export function PositionRows({ rows, errorAt, readOnly, onChange, onAdd, onRemove }) {
  const listError = errorAt('positions');
  return (
    <section className="card" aria-labelledby="positions-title">
      <h2 id="positions-title">Positions and requirements</h2>
      <p className="muted">
        A campaign that goes public has 1 to {MAX_POSITIONS} positions, each with a department, a
        title, a quota from 1 to 50, a description and its requirements. A position that has
        received applications stays in the campaign.
      </p>

      {rows.length === 0 ? (
        <EmptyState title="No positions yet">
          <p>
            {readOnly
              ? 'This campaign lists no position.'
              : 'Add the first position of the campaign.'}
          </p>
        </EmptyState>
      ) : (
        <ol className="row-list">
          {rows.map((row, i) => {
            const path = (field) => fieldPath('positions', i, field);
            const change = (field) => (event) => onChange(row.key, field, event.target.value);
            const noteId = `positions-${i}-note`;
            return (
              <li key={row.key}>
                <fieldset className="row-card">
                  <legend>
                    Position {i + 1}
                    {row.id ? '' : ' (new)'}
                  </legend>
                  <div className="field-grid field-grid-3">
                    <Field
                      label="Department"
                      name={path('department')}
                      value={row.department}
                      onChange={change('department')}
                      error={errorAt(path('department'))}
                      maxLength={80}
                      autoComplete="off"
                    />
                    <Field
                      label="Position title"
                      name={path('title')}
                      value={row.title}
                      onChange={change('title')}
                      error={errorAt(path('title'))}
                      maxLength={80}
                      autoComplete="off"
                    />
                    <Field
                      label="Quota"
                      name={path('quota')}
                      value={row.quota}
                      onChange={change('quota')}
                      error={errorAt(path('quota'))}
                      hint="Places: a whole number from 1 to 50"
                      inputMode="numeric"
                      maxLength={4}
                      autoComplete="off"
                    />
                  </div>
                  <Field
                    as="textarea"
                    label="Description"
                    name={path('description')}
                    value={row.description}
                    onChange={change('description')}
                    error={errorAt(path('description'))}
                    maxLength={1000}
                    rows={3}
                  />
                  <Field
                    as="textarea"
                    label="Requirements"
                    name={path('requirements')}
                    value={row.requirements}
                    onChange={change('requirements')}
                    error={errorAt(path('requirements'))}
                    maxLength={1000}
                    rows={3}
                  />
                  {row.applicationCount > 0 ? (
                    <p className="lock-note" id={noteId}>
                      {count(row.applicationCount)} received: this position can be edited but not
                      removed.
                    </p>
                  ) : readOnly ? null : (
                    <div className="button-row">
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        id={`positions-${i}-remove`}
                        aria-label={`Remove position ${i + 1}${row.title.trim() ? `: ${row.title.trim()}` : ''}`}
                        onClick={() => onRemove(row.key)}
                      >
                        Remove position {i + 1}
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
        <p className="field-error" id="positions-error">
          {listError}
        </p>
      ) : null}
      {readOnly ? null : (
        <div className="button-row">
          <button
            type="button"
            className="btn btn-secondary"
            id="positions-add"
            onClick={onAdd}
            disabled={rows.length >= MAX_POSITIONS}
            data-invalid={listError ? 'true' : undefined}
            aria-describedby={listError ? 'positions-error' : undefined}
          >
            Add position
          </button>
          {rows.length >= MAX_POSITIONS ? (
            <span className="muted">A campaign has at most {MAX_POSITIONS} positions.</span>
          ) : null}
        </div>
      )}
    </section>
  );
}
