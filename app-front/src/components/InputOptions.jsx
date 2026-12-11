import { useId } from 'react';

/** Radio option group. `options` is [{ value, label }]. */
export default function InputOptions({
  label,
  options = [],
  value = '',
  onChange,
  name,
  required = false,
  inline = false,
  wide = false,
  error = '',
  className = '',
}) {
  const autoName = useId();
  const groupName = name || autoName;

  return (
    <fieldset
      className={`options-field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''} ${className}`.trim()}
    >
      {label && (
        <legend>
          {label}
          {required && <em className="required">*</em>}
        </legend>
      )}

      <div className={`options-list ${inline ? 'is-inline' : ''}`.trim()}>
        {options.map((option) => (
          <label className="option-item" key={option.value}>
            <input
              type="radio"
              className="option-input"
              name={groupName}
              value={option.value}
              checked={String(value) === String(option.value)}
              required={required}
              onChange={() =>
                onChange?.({ target: { value: String(option.value), name: groupName } })
              }
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>

      {error && <small className="field-error">{error}</small>}
    </fieldset>
  );
}
