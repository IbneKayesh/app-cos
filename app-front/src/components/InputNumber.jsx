/** Numeric input; passes through min, max, step and the usual input props. */
export default function InputNumber({
  label,
  required = false,
  wide = false,
  error = '',
  className = '',
  ...props
}) {
  const controlClass = label
    ? `input ${error ? 'input-error' : ''}`.trim()
    : `input ${error ? 'input-error' : ''} ${className}`.trim();

  const control = (
    <input
      type="number"
      className={controlClass}
      required={required}
      aria-invalid={error ? 'true' : undefined}
      {...props}
    />
  );

  if (!label) return control;

  return (
    <label
      className={`field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''} ${className}`.trim()}
    >
      <span>
        {label}
        {required && <em className="required">*</em>}
      </span>
      {control}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
