import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import cx from "../lib/cx";
import Field from "./Field";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/** `Date` -> `YYYY-MM-DD` (local time, no timezone drift). */
export const toISODate = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

/** `YYYY-MM-DD` -> local `Date` (null when unparsable). */
export const fromISODate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
};

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const monthGrid = (year, month) => {
  const first = new Date(year, month, 1);
  // Monday-first offset (getDay: 0 = Sunday).
  const offset = (first.getDay() + 6) % 7;
  const cells = [];
  for (let index = 0; index < 42; index += 1) {
    cells.push(new Date(year, month, index - offset + 1));
  }
  return cells;
};

/**
 * InputCalendar — date picker with a popup month grid.
 *
 *   <InputCalendar value={date} onChange={(isoDate) => setDate(isoDate)} />
 *
 * Values are `YYYY-MM-DD` strings. Like Dropdown, `onChange` receives the
 * string value first, then a `{ date, name, id }` descriptor.
 * Props: value, onChange, min, max, placeholder, disabled, invalid,
 * size (sm|md|lg), clearable, weekStartsOnMonday, label, hidden, className.
 */
const InputCalendar = forwardRef(function InputCalendar(
  {
    value = "",
    onChange = null,
    min = null,
    max = null,
    placeholder = "Select date...",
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
    "aria-label": ariaLabel = "Date",
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const selected = useMemo(() => fromISODate(value), [value]);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => selected || new Date());
  const rootRef = useRef(null);

  useEffect(() => {
    if (selected) setCursor(selected);
  }, [selected]);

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

  const minDate = useMemo(
    () => (min ? startOfDay(fromISODate(min) || new Date(min)) : null),
    [min],
  );
  const maxDate = useMemo(
    () => (max ? startOfDay(fromISODate(max) || new Date(max)) : null),
    [max],
  );
  const today = startOfDay(new Date());

  const isBlocked = (date) =>
    (minDate && date < minDate) || (maxDate && date > maxDate);

  const pick = (date) => {
    if (isBlocked(date)) return;
    setOpen(false);
    onChange?.(toISODate(date), { date, name: name ?? undefined, id: id ?? undefined });
  };

  const shiftMonth = (delta) =>
    setCursor(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + delta, 1),
    );

  const cells = monthGrid(cursor.getFullYear(), cursor.getMonth());
  const displayValue = selected
    ? selected.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
      })
    : "";

  const control = (
    <div
      ref={rootRef}
      className={cx(
        "datepicker",
        open && "is-open",
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <div className="datepicker-control">
        <button
          ref={ref}
          type="button"
          id={id}
          name={name}
          className={cx(
            "input",
            "datepicker-input",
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
          <span
            className={cx("datepicker-text", !displayValue && "is-placeholder")}
          >
            {displayValue || placeholder}
          </span>
          <span className="datepicker-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
              <rect
                x="3"
                y="4.5"
                width="14"
                height="12"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M3 8.5h14M7 3v3M13 3v3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </button>

        {clearable && value && !disabled && (
          <button
            type="button"
            className="datepicker-clear"
            aria-label="Clear date"
            onClick={(event) => {
              event.stopPropagation();
              onChange?.("", { date: null, name: name ?? undefined, id: id ?? undefined });
            }}
          >
            <svg viewBox="0 0 16 16" width="10" height="10">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {open && (
        <div className="datepicker-panel" role="dialog" aria-label={ariaLabel}>
          <div className="datepicker-header">
            <button
              type="button"
              className="datepicker-nav"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
            >
              <svg viewBox="0 0 16 16" width="11" height="11">
                <path
                  d="M10 3L5 8l5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span className="datepicker-month">
              {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
            </span>
            <button
              type="button"
              className="datepicker-nav"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
            >
              <svg viewBox="0 0 16 16" width="11" height="11">
                <path
                  d="M6 3l5 5-5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="datepicker-weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day} className="datepicker-weekday">
                {day}
              </span>
            ))}
          </div>

          <div className="datepicker-grid">
            {cells.map((date) => {
              const outside = date.getMonth() !== cursor.getMonth();
              const isSelected =
                selected && toISODate(date) === toISODate(selected);
              const isToday = toISODate(date) === toISODate(today);
              const blocked = isBlocked(startOfDay(date));

              return (
                <button
                  key={toISODate(date)}
                  type="button"
                  className={cx(
                    "datepicker-day",
                    outside && "is-outside",
                    isSelected && "is-selected",
                    isToday && "is-today",
                    blocked && "is-disabled",
                  )}
                  disabled={Boolean(blocked)}
                  aria-pressed={Boolean(isSelected)}
                  onClick={() => pick(date)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="datepicker-footer">
            <button
              type="button"
              className="datepicker-action"
              disabled={Boolean(isBlocked(today))}
              onClick={() => pick(today)}
            >
              Today
            </button>
            <button
              type="button"
              className="datepicker-action"
              onClick={() => {
                setCursor(selected || new Date());
                onChange?.("", { date: null, name: name ?? undefined, id: id ?? undefined });
              }}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (!label && !error && !hint) return control;  return (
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

InputCalendar.displayName = "InputCalendar";

export default InputCalendar;
