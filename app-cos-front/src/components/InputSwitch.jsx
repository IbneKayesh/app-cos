import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";

/**
 * InputSwitch — on/off toggle.
 *
 *   <InputSwitch label="Active" checked={active}
 *     onChange={(checked) => setActive(checked)} />
 *
 * `onChange` receives the boolean first, then the original event.
 * Props: label, error, required, hint, checked, onChange, onLabel, offLabel,
 * size (sm|md|lg), disabled, invalid, hidden, className.
 */
const InputSwitch = forwardRef(function InputSwitch(
  {
    checked = false,
    onChange = null,
    label = null,
    error = null,
    required = false,
    hint = null,
    onLabel = null,
    offLabel = null,
    size = "md",
    disabled = false,
    invalid = false,
    hidden = false,
    className = null,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const showState = Boolean(onLabel || offLabel);
  // React warns when a controlled input gets `null`; treat it as off.
  const safeChecked = checked === null ? false : checked;

  const control = (
    <label
      className={cx(
        "switch",
        size !== "md" && `switch-${size}`,
        safeChecked && "is-checked",
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        className="switch-input"
        checked={safeChecked}
        disabled={disabled}
        aria-invalid={isInvalid || undefined}
        onChange={(event) => onChange?.(event.target.checked, event)}
        {...rest}
      />
      <span className="switch-track" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
      {showState && <span className="switch-state">{safeChecked ? onLabel : offLabel}</span>}
    </label>
  );

  if (!label && !error && !hint) return control;

  // Inline (label beside the switch) only when there is no message below it.
  const hasMessage = Boolean(hint || error);

  return (
    <Field
      label={label}
      required={required}
      hint={hint}
      error={error}
      inline={!hasMessage}
      hidden={hidden}
    >
      {control}
    </Field>
  );
});

InputSwitch.displayName = "InputSwitch";

export default InputSwitch;
