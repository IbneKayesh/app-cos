import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import cx from "../lib/cx";
import Field from "./Field";

const pad = (value) => String(value).padStart(2, "0");

const parseTime = (value) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ""));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
};

const toMinutes = (time) => time.hours * 60 + time.minutes;

/**
 * InputTime — time picker (`HH:MM`, 24-hour) with a popup hour/minute list.
 *
 *   <InputTime value={start} onChange={(time) => setStart(time)} step={15} />
 *
 * `onChange` receives the `HH:MM` string first, then the source. Props: value,
 * onChange, step (minutes between slots), min, max, disabled, invalid,
 * size (sm|md|lg), clearable, hidden, className.
 */
const InputTime = forwardRef(function InputTime(
  {
    value = "",
    onChange = null,
    step = 30,
    min = null,
    max = null,
    disabled = false,
    invalid = false,
    size = "md",
    clearable = true,
    label = null,
    error = null,
    required = false,
    hint = null,
    hidden = false,
    className = null,
    id,
    name,
    "aria-label": ariaLabel = "Time",
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = useMemo(() => parseTime(value), [value]);

  const slots = useMemo(() => {
    const interval = Math.max(1, Math.min(60, Number(step) || 30));
    const list = [];
    for (let minutes = 0; minutes < 24 * 60; minutes += interval) {
      const hours = Math.floor(minutes / 60);
      const minute = minutes % 60;
      const time = { hours, minutes: minute };
      const stamp = toMinutes(time);
      const afterMin = min ? stamp >= toMinutes(parseTime(min) || { hours: 0, minutes: 0 }) : true;
      const beforeMax = max ? stamp <= toMinutes(parseTime(max) || { hours: 23, minutes: 59 }) : true;
      list.push({ ...time, value: `${pad(hours)}:${pad(minute)}`, disabled: !(afterMin && beforeMax) });
    }
    return list;
  }, [max, min, step]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const pick = (slot) => {
    setOpen(false);
    onChange?.(slot.value, slot);
  };

  const control = (
    <div
      ref={rootRef}
      className={cx(
        "timepicker",
        open && "is-open",
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <div className="timepicker-control">
        <button
          ref={ref}
          type="button"
          id={id}
          name={name}
          className={cx(
            "input",
            "timepicker-input",
            size !== "md" && `input-${size}`,
            isInvalid && "is-invalid",
          )}
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={ariaLabel}
          onClick={() => setOpen((previous) => !previous)}
          {...rest}
        >
          <span className={cx("timepicker-text", !value && "is-placeholder")}>
            {value || "--:--"}
          </span>
          <span className="timepicker-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6.5V10l2.6 1.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
        </button>

        {clearable && value && !disabled && (
          <button
            type="button"
            className="timepicker-clear"
            aria-label="Clear time"
            onClick={() => onChange?.("", null)}
          >
            <svg viewBox="0 0 16 16" width="10" height="10">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      {open && (
        <div className="timepicker-panel" role="dialog" aria-label={ariaLabel}>
          <div className="timepicker-header">
            <span>Select time</span>
            <button
              type="button"
              className="datepicker-action"
              onClick={() => {
                const now = new Date();
                const slot = { hours: now.getHours(), minutes: now.getMinutes() };
                pick({ ...slot, value: `${pad(slot.hours)}:${pad(slot.minutes)}` });
              }}
            >
              Now
            </button>
          </div>

          <ul className="timepicker-list">
            {slots.map((slot) => {
              const isSelected = selected
                ? slot.hours === selected.hours && slot.minutes === selected.minutes
                : false;

              return (
                <li key={slot.value}>
                  <button
                    type="button"
                    className={cx("timepicker-slot", isSelected && "is-selected")}
                    disabled={slot.disabled}
                    aria-pressed={isSelected}
                    onClick={() => pick(slot)}
                  >
                    {slot.value}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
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

InputTime.displayName = "InputTime";

export default InputTime;
