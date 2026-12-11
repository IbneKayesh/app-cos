/** Checkbox with label, optional hint and error text. */
export default function InputCheckbox({
  label,
  hint = '',
  checked = false,
  required = false,
  wide = false,
  error = '',
  className = '',
  ...props
}) {
  const control = (
    <input
      type="checkbox"
      className="checkbox-input"
      checked={checked}
      required={required}
      aria-invalid={error ? 'true' : undefined}
      {...props}
    />
  );

  if (!label && !hint && !error) return control;

  return (
    <label
      className={`checkbox-field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''} ${className}`.trim()}
    >
      <span className="checkbox-line">
        {control}
        {label && (
          <span className="checkbox-label">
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
