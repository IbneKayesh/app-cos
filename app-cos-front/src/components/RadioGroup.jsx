import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";

/**
 * RadioGroup — single choice from a short, visible list (see todo — the set
 * had no radio control). `Checkbox` is for multi-select, `InputSwitch` for a
 * boolean; use this when every option should stay on screen.
 *
 *   <RadioGroup
 *     label="Payment terms"
 *     value={terms}
 *     onChange={(value) => setTerms(value)}
 *     options={[
 *       { label: "Cash", value: "cash" },
 *       { label: "Net 30", value: "net30", description: "Due in 30 days" },
 *     ]}
 *   />
 *
 * Options may be strings or objects. `onChange` receives the chosen value first,
 * then a `{ option }` descriptor. Props: label, options, value, onChange, name,
 * optionLabel, optionValue, direction (vertical|horizontal), disabled, invalid,
 * required, error, hint, size (sm|md|lg), hidden, className.
 */
const RadioGroup = forwardRef(function RadioGroup(
  {
    label = null,
    options = [],
    value = "",
    onChange = null,
    name,
    optionLabel = "label",
    optionValue = "value",
    direction = "vertical",
    disabled = false,
    invalid = false,
    required = false,
    error = null,
    hint = null,
    size = "md",
    hidden = false,
    className = null,
    id,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const groupName = name || id || undefined;

  const control = (
    <div
      ref={ref}
      id={id}
      role="radiogroup"
      aria-invalid={isInvalid || undefined}
      aria-disabled={disabled || undefined}
      className={cx(
        "radio-group",
        direction === "horizontal" ? "is-horizontal" : "is-vertical",
        size !== "md" && `radio-${size}`,
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {options.map((option, index) => {
        const isObject = option !== null && typeof option === "object";
        const optValue = isObject ? option[optionValue] : option;
        const optLabel = isObject ? option[optionLabel] : String(option);
        const optDescription = isObject ? option.description : null;
        const optDisabled = disabled || Boolean(isObject && option.disabled);

        return (
          <label
            key={String(optValue ?? index)}
            className={cx("radio-option", optDisabled && "is-disabled")}
          >
            <input
              type="radio"
              className="radio-input"
              name={groupName}
              value={optValue ?? ""}
              checked={optValue === value}
              disabled={optDisabled}
              onChange={() => onChange?.(optValue, { option })}
            />
            <span className="radio-dot" aria-hidden="true" />
            <span className="radio-text">
              <span className="radio-label">{optLabel}</span>
              {optDescription && (
                <span className="radio-description">{optDescription}</span>
              )}
            </span>
          </label>
        );
      })}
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

RadioGroup.displayName = "RadioGroup";

export default RadioGroup;
