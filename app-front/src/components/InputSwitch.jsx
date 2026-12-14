/**
 * On/off switch. Calls `onChange({ target: { checked, name } })` like a checkbox.
 */
export default function InputSwitch({
  label,
  checked = false,
  onChange,
  disabled = false,
  required = false,
  hint = '',
  error = '',
  wide = false,
  className = '',
  name,
  ...props
}) {
  const control = (
    <input
      type="checkbox"
      role="switch"
      className="switch-input"
      checked={checked}
      name={name}
      disabled={disabled}
      required={required}
      aria-invalid={error ? 'true' : undefined}
      onChange={(event) =>
        onChange?.({
          target: { checked: event.target.checked, value: event.target.checked, name },
        })
      }
      {...props}
    />
  );

  if (!label && !hint && !error) return control;

  return (
    <label
      className={`switch-field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''} ${className}`.trim()}
    >
      <span className="switch-line">
        <span className="switch-control">
          {control}
          <span className="switch-track" />
        </span>
        {label && (
          <span className="switch-label">
            {label}
            {required && <em className="required">*</em>}
          </span>
        )}
      </span>
      {hint && <small className="checkbox-hint">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
