import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import cx from "../lib/cx";
import Field from "./Field";
import { fromISODate, toISODate } from "./InputCalendar";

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

const pad = (value) => String(value).padStart(2, "0");

/** `HH:MM` (optionally with seconds) -> `{ hours, minutes }`. */
const parseTime = (value) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value || ""));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return { hours, minutes };
};

/** `{ hours, minutes }` -> "14:30" or "02:30 PM". */
const formatTime = (time, hour12) => {
  if (!time) return "";
  if (!hour12) return `${pad(time.hours)}:${pad(time.minutes)}`;
  const suffix = time.hours < 12 ? "AM" : "PM";
  return `${pad(time.hours % 12 || 12)}:${pad(time.minutes)} ${suffix}`;
};

/** `YYYY-MM-DD HH:MM` -> `{ date, time }` (either part may be empty). */
const splitDateTime = (value) => {
  const text = String(value ?? "")
    .trim()
    .replace("T", " ");
  if (!text) return { date: "", time: "" };

  const [datePart, timePart = ""] = text.split(/\s+/);
  const timeMatch = /^(\d{1,2}):(\d{2})/.exec(timePart);

  return {
    date: /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : "",
    time: timeMatch
      ? `${String(timeMatch[1]).padStart(2, "0")}:${timeMatch[2]}`
      : "",
  };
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
 * DateTime — one field for a date and a time, `YYYY-MM-DD HH:MM`.
 *
 *   <DateTime value={start} onChange={(value) => setStart(value)} />
 *
 * Like an `<input type="datetime-local">`, there is a single trigger and one
 * popup: a month grid next to the time slots. Times show 12-hour with AM/PM by
 * default; the 12h / 24h switch in the popup header changes the display. The
 * value itself is always 24-hour, so form and API payloads stay unchanged
 * (seconds in an incoming value are dropped on the first edit).
 *
 * `onChange` receives the combined string first, then a `{ date, time }`
 * descriptor. Props: value, onChange, min, max (date bounds), minTime, maxTime,
 * step (minutes between time slots), defaultTime (used when only a date is
 * picked), hour12 (initial display format), placeholder, disabled, invalid,
 * size (sm|md|lg), clearable, label, error, required, hint, hidden, className.
 */
const DateTime = forwardRef(function DateTime(
  {
    value = "",
    onChange = null,
    min = null,
    max = null,
    minTime = null,
    maxTime = null,
    step = 30,
    defaultTime = "00:00",
    hour12: hour12Prop = true,
    placeholder = "Select date & time...",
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
    "aria-label": ariaLabel = "Date and time",
    ...rest
  },
  ref,
) {
  const isInvalid = invalid || Boolean(error);
  const { date: dateValue, time: timeValue } = useMemo(
    () => splitDateTime(value),
    [value],
  );
  const selectedDate = useMemo(() => fromISODate(dateValue), [dateValue]);
  const selectedTime = useMemo(() => parseTime(timeValue), [timeValue]);

  const [open, setOpen] = useState(false);
  const [hour12, setHour12] = useState(Boolean(hour12Prop));
  const [cursor, setCursor] = useState(() => selectedDate || new Date());
  const rootRef = useRef(null);

  useEffect(() => {
    if (selectedDate) setCursor(selectedDate);
  }, [selectedDate]);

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
    Boolean((minDate && date < minDate) || (maxDate && date > maxDate));

  const timeSlots = useMemo(() => {
    const interval = Math.max(1, Math.min(60, Number(step) || 30));
    const minParsed = parseTime(minTime);
    const maxParsed = parseTime(maxTime);
    const minStamp = minParsed
      ? minParsed.hours * 60 + minParsed.minutes
      : null;
    const maxStamp = maxParsed
      ? maxParsed.hours * 60 + maxParsed.minutes
      : null;

    const slots = [];
    for (let minutes = 0; minutes < 24 * 60; minutes += interval) {
      const time = { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
      const afterMin = minStamp === null || minutes >= minStamp;
      const beforeMax = maxStamp === null || minutes <= maxStamp;
      slots.push({
        ...time,
        value: `${pad(time.hours)}:${pad(time.minutes)}`,
        label: formatTime(time, hour12),
        disabled: !(afterMin && beforeMax),
      });
    }
    return slots;
  }, [hour12, maxTime, minTime, step]);

  const descriptor = { name: name ?? undefined, id: id ?? undefined };

  // A date without a time can't be expressed as one datetime value, so a
  // pick always completes the pair (`defaultTime` fills the missing time).
  const emit = (nextDate, nextTime) => {
    if (!nextDate) {
      onChange?.("", { ...descriptor, date: null, time: null });
      return;
    }
    const time = nextTime || defaultTime;
    onChange?.(`${nextDate} ${time}`, {
      ...descriptor,
      date: nextDate,
      time,
    });
  };

  const pickDate = (date) => {
    if (isBlocked(startOfDay(date))) return;
    emit(toISODate(date), timeValue);
  };

  const pickTime = (slot) => {
    if (slot.disabled) return;
    // A time with no date yet falls back to today, unless today is out of range.
    if (!dateValue && isBlocked(today)) return;
    emit(dateValue || toISODate(today), slot.value);
  };

  const shiftMonth = (delta) =>
    setCursor(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + delta, 1),
    );

  const cells = monthGrid(cursor.getFullYear(), cursor.getMonth());
  const displayDate = selectedDate
    ? selectedDate.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
      })
    : "";
  const displayValue =
    selectedDate && selectedTime
      ? `${displayDate}, ${formatTime(selectedTime, hour12)}`
      : displayDate;

  const control = (
    <div
      ref={rootRef}
      className={cx(
        "datetime",
        open && "is-open",
        disabled && "is-disabled",
        isInvalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <div className="datetime-control">
        <button
          ref={ref}
          type="button"
          id={id}
          name={name}
          className={cx(
            "input",
            "datetime-input",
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
          <span className={cx("datetime-text", !displayValue && "is-placeholder")}>
            {displayValue || placeholder}
          </span>
          <span className="datetime-icon" aria-hidden="true">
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
            className="datetime-clear"
            aria-label="Clear date and time"
            onClick={() =>
              onChange?.("", { ...descriptor, date: null, time: null })
            }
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
        <div className="datetime-panel" role="dialog" aria-label={ariaLabel}>
          <div className="datetime-panel-header">
            <span>Select date &amp; time</span>
            <span className="datetime-format" role="group" aria-label="Time format">
              <button
                type="button"
                className={cx("datetime-format-option", hour12 && "is-active")}
                aria-pressed={hour12}
                onClick={() => setHour12(true)}
              >
                12h
              </button>
              <button
                type="button"
                className={cx("datetime-format-option", !hour12 && "is-active")}
                aria-pressed={!hour12}
                onClick={() => setHour12(false)}
              >
                24h
              </button>
            </span>
          </div>

          <div className="datetime-body">
            <div className="datetime-date">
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
                    selectedDate && toISODate(date) === toISODate(selectedDate);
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
                      onClick={() => pickDate(date)}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="datetime-time">
              <span className="datetime-time-label">Time</span>
              <ul className="timepicker-list datetime-time-list">
                {timeSlots.map((slot) => {
                  const isSelected = selectedTime
                    ? slot.hours === selectedTime.hours &&
                      slot.minutes === selectedTime.minutes
                    : false;

                  return (
                    <li key={slot.value}>
                      <button
                        type="button"
                        className={cx(
                          "timepicker-slot",
                          isSelected && "is-selected",
                        )}
                        disabled={slot.disabled}
                        aria-pressed={isSelected}
                        onClick={() => pickTime(slot)}
                      >
                        {slot.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="datepicker-footer">
            <button
              type="button"
              className="datepicker-action"
              disabled={isBlocked(today)}
              onClick={() => emit(toISODate(today), timeValue)}
            >
              Today
            </button>
            <button
              type="button"
              className="datepicker-action"
              disabled={isBlocked(today)}
              onClick={() => {
                const now = new Date();
                emit(
                  toISODate(now),
                  `${pad(now.getHours())}:${pad(now.getMinutes())}`,
                );
              }}
            >
              Now
            </button>
            <button
              type="button"
              className="datepicker-action"
              onClick={() => {
                onChange?.("", { ...descriptor, date: null, time: null });
                setOpen(false);
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className="datepicker-action"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </div>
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

DateTime.displayName = "DateTime";

export default DateTime;
