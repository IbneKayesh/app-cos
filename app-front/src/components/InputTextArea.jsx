/** Multiline text input. */
export default function InputTextArea({
  label,
  required = false,
  wide = false,
  error = '',
  className = '',
  rows = 2,
  ...props
}) {
  const controlClass = label
    ? `input ${error ? 'input-error' : ''}`.trim()
    : `input ${error ? 'input-error' : ''} ${className}`.trim();

  const control = (
    <textarea
      className={controlClass}
      rows={rows}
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
