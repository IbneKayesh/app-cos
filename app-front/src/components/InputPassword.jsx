import { useId, useState } from 'react';
import { IconEye, IconEyeOff } from '@/icons/index.jsx';

/** Password input with a show/hide toggle. */
export default function InputPassword({
  label,
  required = false,
  wide = false,
  error = '',
  className = '',
  disabled = false,
  id,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = error ? `${inputId}-error` : undefined;

  const controlClass = label
    ? `input ${error ? 'input-error' : ''} password-input`.trim()
    : `input ${error ? 'input-error' : ''} password-input ${className}`.trim();

  const control = (
    <span className="password-wrap">
      <input
        type={visible ? 'text' : 'password'}
        className={controlClass}
        required={required}
        disabled={disabled}
        {...props}
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={errorId}
      />
      <button
        type="button"
        className="password-toggle"
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        disabled={disabled}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? <IconEyeOff size={15} /> : <IconEye size={15} />}
      </button>
    </span>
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
