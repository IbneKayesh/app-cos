/**
 * Labelled text/number/date input. Use `multiline` for a textarea.
 * Renders just the control when no label is given.
 */
export default function Input({
  label,
  required = false,
  multiline = false,
  wide = false,
  className = '',
  ...props
}) {
  // With no label the caller styles the control itself (e.g. a toolbar search box).
  const controlClass = label ? 'input' : `input ${className}`.trim();

  const control = multiline ? (
    <textarea className={controlClass} rows={2} required={required} {...props} />
  ) : (
    <input className={controlClass} required={required} {...props} />
  );

  if (!label) return control;

  return (
    <label className={`field ${wide ? 'field-wide' : ''} ${className}`.trim()}>
      <span>
        {label}
        {required && <em className="required">*</em>}
      </span>
      {control}
    </label>
  );
}
