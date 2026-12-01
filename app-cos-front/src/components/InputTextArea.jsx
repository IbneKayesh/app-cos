import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";

/**
 * InputTextArea — multi-line text input.
 *
 *   <InputTextArea label="Remarks" error={errors.remarks} rows={4}
 *     value={notes} onChange={(value) => setNotes(value)} />
 *
 * `onChange` receives the string value first, then a `{ name, id, event }`
 * descriptor — same shape as Dropdown.
 * Props: label, error, required, hint, rows, size, invalid, fullWidth, resize,
 * hidden, className.
 */
const InputTextArea = forwardRef(function InputTextArea(
  {
    rows = 3,
    size = "md",
    invalid = false,
    fullWidth = false,
    resize = "vertical",
    label = null,
    error = null,
    required = false,
    hint = null,
    value = undefined,
    onChange = null,
    hidden = false,
    className = null,
    id,
    name,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);

  // React warns when a controlled input gets `null`. Normalize null to ""
  // (empty controlled field) while leaving undefined uncontrolled.
  const inputValue = value === null ? "" : value;

  const control = (
    <textarea
      ref={ref}
      id={id}
      name={name}
      rows={rows}
      className={cx(
        "input",
        "textarea",
        size !== "md" && `input-${size}`,
        isInvalid && "is-invalid",
        fullWidth && "input-block",
        `resize-${resize}`,
        className,
        hidden && "d-none",
      )}
      value={inputValue}
      onChange={onChange ? (event) => onChange(event.target.value, { name: name ?? undefined, id: id ?? undefined, event }) : undefined}
      aria-invalid={isInvalid || undefined}
      {...rest}
    />
  );

  if (!label && !error && !hint) return control;

  return (
    <Field
      label={label}
      htmlFor={id}
      required={required}
      hint={hint}
      error={error}
      hidden={hidden}
    >
      {control}
    </Field>
  );
});

InputTextArea.displayName = "InputTextArea";

export default InputTextArea;
