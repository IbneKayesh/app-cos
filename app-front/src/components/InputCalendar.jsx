/**
 * Date / date-time picker built on the native calendar control.
 *
 * `format` (or `type`) accepts `date`, `datetime` / `datetime-local`, `time`
 * or `month`. Values are normalised for the picked mode; `min`/`max` (also
 * `minDate`/`maxDate`) constrain the selectable range.
 */
export default function InputCalendar({
  label,
  required = false,
  wide = false,
  error = '',
  className = '',
  format,
  type,
  min,
  max,
  minDate,
  maxDate,
  value = '',
  ...props
}) {
  const requested = format || type || 'date';
  const inputType =
    requested === 'datetime' || requested === 'datetime-local'
      ? 'datetime-local'
      : requested;

  const normalise = (current) => {
    if (!current) return '';
    const text = String(current);
    if (inputType === 'date') return text.slice(0, 10);
    if (inputType === 'month') return text.slice(0, 7);
    if (inputType === 'time') return text.length > 5 ? text.slice(-5) : text;
    if (inputType === 'datetime-local') {
      if (text.includes('T')) return text.slice(0, 16);
      if (text.includes(' ')) return text.replace(' ', 'T').slice(0, 16);
      return `${text.slice(0, 10)}T00:00`;
    }
    return text;
  };

  const controlClass = label
    ? `input ${error ? 'input-error' : ''}`.trim()
    : `input ${error ? 'input-error' : ''} ${className}`.trim();

  const control = (
    <input
      type={inputType}
      className={controlClass}
      value={normalise(value)}
      min={minDate ?? min}
      max={maxDate ?? max}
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
