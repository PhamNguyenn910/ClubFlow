/**
 * A checkbox or a radio button with its visible label. The label surrounds the input, so the
 * whole box can be pressed and it is as tall as a button.
 *
 *   <Choice id="roomIds-room-a101" label="A101" checked={…} onChange={…} />
 *   <Choice type="radio" name="slotMinutes" id="slotMinutes-20" label="20 minutes" … />
 *
 * `invalid` marks a checkbox of a group that has a message; `describedBy` is the id of that message.
 */
export function Choice({
  type = 'checkbox',
  id,
  name,
  label,
  checked,
  disabled,
  onChange,
  invalid = false,
  describedBy,
}) {
  return (
    <label className={disabled ? 'choice choice-disabled' : 'choice'} htmlFor={id}>
      <input
        type={type}
        id={id}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-describedby={describedBy}
        aria-invalid={invalid && type === 'checkbox' ? 'true' : undefined}
        data-invalid={invalid ? 'true' : undefined}
      />
      <span>{label}</span>
    </label>
  );
}
