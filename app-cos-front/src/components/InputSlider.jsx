import { forwardRef } from "react";
import cx from "../lib/cx";
import Field from "./Field";

/**
 * InputSlider — single-thumb range input with optional value readout.
 *
 *   <InputSlider label="Tolerance" error={errors.level} value={qty}
 *     onChange={(value) => setQty(value)} min={0} max={100} showValue />
 *
 * `onChange` receives the number first, then the original event.
 * Props: label, error, required, hint, value, onChange, min, max, step, marks,
 * showValue, formatValue, size (sm|md|lg), disabled, invalid, hidden, className.
 */
const InputSlider = forwardRef(function InputSlider(
  {
    value = 0,
    onChange = null,
    min = 0,
    max = 100,
    step = 1,
    marks = null,
    showValue = false,
    formatValue = null,
    size = "md",
    disabled = false,
    invalid = false,
    label = null,
    error = null,
    required = false,
    hint = null,
    hidden = false,
    className = null,
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const numeric = Number(value);
  const safeValue = Number.isFinite(numeric) ? Math.min(Math.max(numeric, min), max) : min;
  const percent = max === min ? 0 : ((safeValue - min) / (max - min)) * 100;
  const display = formatValue ? formatValue(safeValue) : safeValue;

  const control = (
    <div
      className={cx(
        "slider",
        size !== "md" && `slider-${size}`,
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
      style={{ "--slider-fill": `${percent}%` }}
    >
      <div className="slider-row">
        <input
          ref={ref}
          type="range"
          className="slider-input"
          min={min}
          max={max}
          step={step}
          value={safeValue}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          onChange={(event) => onChange?.(Number(event.target.value), event)}
          {...rest}
        />
        {showValue && <output className="slider-value">{display}</output>}
      </div>

      {marks && marks.length > 0 && (
        <div className="slider-marks">
          {marks.map((mark) => {
            const markValue = typeof mark === "object" ? mark.value : mark;
            const markLabel = typeof mark === "object" ? mark.label : mark;
            const markPercent =
              max === min ? 0 : ((markValue - min) / (max - min)) * 100;

            return (
              <button
                key={String(markValue)}
                type="button"
                className={cx("slider-mark", safeValue === markValue && "is-active")}
                style={{ left: `${markPercent}%` }}
                disabled={disabled}
                onClick={() => onChange?.(markValue)}
              >
                <span className="slider-mark-dot" aria-hidden="true" />
                {markLabel !== undefined && (
                  <span className="slider-mark-label">{markLabel}</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!label && !error && !hint) return control;

  return (
    <Field
      label={label}
      required={required}
      hint={hint}
      error={error}
      hidden={hidden}
    >
      {control}
    </Field>
  );
});

InputSlider.displayName = "InputSlider";

export default InputSlider;
