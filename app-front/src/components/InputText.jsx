import { useId } from 'react';

/** Single-line text input. `type` accepts text, email, tel, password, search. */
export default function InputText({
  label,
  required = false,
  wide = false,
  error = '',
  className = '',
  type = 'text',
  id,
  ...props
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = error ? `${inputId}-error` : undefined;

  const controlClass = label
    ? `input ${error ? 'input-error' : ''}`.trim()
    : `input ${error ? 'input-error' : ''} ${className}`.trim();

  const control = (
    <input
      type={type}
      className={controlClass}
      required={required}
      {...props}
      id={inputId}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={errorId}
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
      {error && (
        <small className="field-error" id={errorId}>
          {error}
        </small>
      )}
    </label>
  );
}
