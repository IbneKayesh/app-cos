import { useId, useRef, useState } from 'react';

/**
 * File picker with the chosen file names next to the button.
 *
 *   <InputFile label="Photo" accept="image/*" onChange={handleFile} />
 *
 * `onChange` gets the native change event, as the other inputs do. A clear
 * button resets the input and calls `onChange` with an empty file list.
 * Use `multiple` to allow more than one file.
 */
export default function InputFile({
  label,
  accept,
  multiple = false,
  required = false,
  error = '',
  hint = '',
  wide = false,
  className = '',
  disabled = false,
  placeholder = 'No file chosen',
  onChange,
  name,
  id,
  ...props
}) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = error ? `${inputId}-error` : undefined;

  const names = files.map((file) => file.name).join(', ');

  const handleChange = (event) => {
    setFiles([...event.target.files]);
    onChange?.(event);
  };

  const clear = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (inputRef.current) inputRef.current.value = '';
    setFiles([]);
    onChange?.({ target: { files: [], value: [], name } });
  };

  const control = (
    <span
      className={`file-control ${error ? 'input-error' : ''} ${disabled ? 'is-disabled' : ''}`.trim()}
    >
      <input
        ref={inputRef}
        type="file"
        className="file-input"
        accept={accept}
        multiple={multiple}
        required={required}
        disabled={disabled}
        name={name}
        onChange={handleChange}
        {...props}
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={errorId}
      />

      <span className="file-button">
        {multiple ? 'Choose files' : 'Choose file'}
      </span>

      <span className={`file-name ${names ? 'has-files' : ''}`.trim()}>
        {names || placeholder}
      </span>

      {files.length > 0 && (
        <em
          role="button"
          tabIndex={0}
          title="Clear file"
          aria-label="Clear file"
          className="file-clear"
          onMouseDown={(event) => event.preventDefault()}
          onClick={clear}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              clear(event);
            }
          }}
        >
          ×
        </em>
      )}
    </span>
  );

  if (!label && !hint && !error) return control;

  return (
    <label
      className={`field file-field ${wide ? 'field-wide' : ''} ${error ? 'field-has-error' : ''} ${className}`.trim()}
    >
      {label && (
        <span>
          {label}
          {required && <em className="required">*</em>}
        </span>
      )}
      {control}
      {hint && <small className="checkbox-hint">{hint}</small>}
      {error && (
        <small className="field-error" id={errorId}>
          {error}
        </small>
      )}
    </label>
  );
}
