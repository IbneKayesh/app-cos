import { useState } from 'react';
import { IconEye, IconEyeOff } from '@/icons/index.jsx';

/** Password input with a show/hide toggle. */
export default function InputPassword({
  label,
  required = false,
  wide = false,
  error = '',
  className = '',
  disabled = false,
  ...props
}) {
  const [visible, setVisible] = useState(false);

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
        aria-invalid={error ? 'true' : undefined}
        {...props}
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
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
