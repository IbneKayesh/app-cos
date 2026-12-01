import { forwardRef, useState, useSyncExternalStore } from "react";
import cx from "../lib/cx";
import Field from "./Field";
import { IconClose } from "../icons";
import {
  getCapsLock,
  getCapsLockServerSnapshot,
  subscribeCapsLock,
} from "../lib/capsLock";

/**
 * InputText — single-line text input.
 * `onChange` receives the string value first, then a `{ name, id, event }`
 * descriptor — same shape as Dropdown.
 *
 *   <InputText label="Username" required error={errors.username}
 *     value={name} onChange={(value) => setName(value)} />
 *
 * `clearable` (default false) shows a clear icon that empties the field by
 * emitting onChange("", { ... }) so handlers keep working.
 *
 * Password fields additionally show a Caps Lock hint (handy on the login
 * screen). The lock is tracked globally from keyboard events, so the hint
 * appears as soon as the field gains focus and clears when it loses focus.
 * Pass `showCapsLockWarning={false}` to opt out.
 * Props: label, error, required, hint, clearable, invalid, size, fullWidth,
 * showCapsLockWarning, hidden, className.
 */
const InputText = forwardRef(function InputText(
  {
    type = "text",
    size = "md",
    invalid = false,
    fullWidth = false,
    label = null,
    error = null,
    required = false,
    hint = null,
    clearable = false,
    value = undefined,
    onChange = null,
    onKeyDown = null,
    onKeyUp = null,
    onFocus = null,
    onBlur = null,
    showCapsLockWarning = true,
    hidden = false,
    className = null,
    id,
    name,
    disabled = false,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const isPassword = type === "password";
  const warnCapsLock = isPassword && showCapsLockWarning;

  const [focused, setFocused] = useState(false);
  // Tracked globally so the hint can show the moment the field is focused.
  const capsLock = useSyncExternalStore(
    subscribeCapsLock,
    getCapsLock,
    getCapsLockServerSnapshot,
  );

  const handleFocus = (event) => {
    setFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event) => {
    setFocused(false);
    onBlur?.(event);
  };

  const emit = (next, event) => {
    onChange?.(next, { name: name ?? undefined, id: id ?? undefined, event });
  };

  const clear = (event) => {
    emit("", event);
  };

  // React warns when a controlled input gets `null`. Normalize null to ""
  // (empty controlled field) while leaving undefined uncontrolled.
  const inputValue = value === null ? "" : value;

  const input = (
    <input
      ref={ref}
      id={id}
      name={name}
      type={type}
      value={inputValue}
      disabled={disabled}
      onChange={(event) => emit(event.target.value, event)}
      onKeyDown={onKeyDown || undefined}
      onKeyUp={onKeyUp || undefined}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cx(
        "input",
        size !== "md" && `input-${size}`,
        isInvalid && "is-invalid",
        fullWidth && "input-block",
        className,
        hidden && "d-none",
      )}
      aria-invalid={isInvalid || undefined}
      {...rest}
    />
  );

  const hasValue = value !== "" && value !== null && value !== undefined;

  const control = clearable ? (
    <div className="input-clearable">
      {input}
      {hasValue && !disabled && (
        <button type="button" className="input-clear" aria-label="Clear" onClick={clear}>
          <IconClose size={11} />
        </button>
      )}
    </div>
  ) : (
    input
  );

  const capsWarning =
    warnCapsLock && focused && capsLock ? (
      <p className="field-warning" role="status" aria-live="polite">
        Caps Lock is on.
      </p>
    ) : null;

  /*
   * Only wrap in a Field when there is something to show around the control.
   * Password fields with warnings enabled always wrap, so the hint appearing on
   * focus doesn't switch the tree from a bare input to a Field wrapper (which
   * would remount the input and drop focus).
   */
  if (!label && !error && !hint && !warnCapsLock) return control;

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
      {capsWarning}
    </Field>
  );
});

InputText.displayName = "InputText";

export default InputText;
