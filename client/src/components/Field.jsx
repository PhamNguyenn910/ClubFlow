import { fieldId } from '../utils/fieldErrors.js';

/**
 * One labelled input with its hint and its error message.
 *
 *   <Field label="E-mail" name="email" type="email" value={email} onChange={…} error={errors.email} />
 *   <Field as="textarea" label="Description" name={fieldPath('positions', 2, 'description')} … />
 *   <Field as="select" label="Slot duration" name="slotMinutes" …><option>…</option></Field>
 *
 * `name` is the field's path as the API reports it ("positions[2].description"), so the message
 * of a 400 answer is found with errors[name]. The element id is derived from it. The message is
 * tied to the input with aria-describedby, and aria-invalid is set while there is one.
 */
export function Field({
  as: Control = 'input',
  label,
  name,
  error,
  hint,
  children,
  ...controlProps
}) {
  const id = fieldId(name);
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={error ? 'field field-invalid' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        name={name}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...controlProps}
      >
        {children}
      </Control>
      {hint ? (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
