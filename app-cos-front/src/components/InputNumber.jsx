import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";

/**
 * InputNumber — numeric input with optional stepper buttons.
 *
 *   <InputNumber label="Qty" required error={errors.qty}
 *     value={qty} onChange={(value) => setQty(value)} min={0} step={1} />
 *
 * `onChange` receives the string value first, then a `{ name, id, event }`
 * descriptor — same shape as Dropdown.
 * Props: label, error, required, hint, size, invalid, fullWidth, showButtons,
 * hidden, className.
 */
const InputNumber = forwardRef(function InputNumber(
  {
    size = "md",
    invalid = false,
    fullWidth = false,
    showButtons = false,
    label = null,
    error = null,
    required = false,
    hint = null,
    min = undefined,
    max = undefined,
    step = 1,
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
    <div
      className={cx(
        "number-input",
        showButtons && "number-input-buttons",
        fullWidth && "input-block",
        className,
        hidden && "d-none",
      )}
    >
      {showButtons && <span className="number-input-step">-</span>}
      <input
        ref={ref}
        id={id}
        name={name}
        type="number"
        className={cx("input", size !== "md" && `input-${size}`, isInvalid && "is-invalid")}
        min={min}
        max={max}
        step={step}
        value={inputValue}
        onChange={onChange ? (event) => onChange(event.target.value, { name: name ?? undefined, id: id ?? undefined, event }) : undefined}
        aria-invalid={isInvalid || undefined}
        {...rest}
      />
      {showButtons && <span className="number-input-step">+</span>}
    </div>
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

InputNumber.displayName = "InputNumber";

export default InputNumber;
