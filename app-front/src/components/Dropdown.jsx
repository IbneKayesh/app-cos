/**
 * Labelled <select>. `options` is [{ value, label }].
 */
export default function Dropdown({
  label,
  required = false,
  options = [],
  placeholder = 'Select...',
  wide = false,
  className = '',
  ...props
}) {
  const controlClass = label ? 'input' : `input ${className}`.trim();

  const control = (
    <select className={controlClass} required={required} {...props}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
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
