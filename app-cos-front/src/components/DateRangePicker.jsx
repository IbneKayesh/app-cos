import cx from "../lib/cx";
import InputCalendar from "./InputCalendar";

/**
 * DateRangePicker — from/to pair for reports and filters (InputCalendar is
 * single-date only). It reuses InputCalendar wholesale and keeps the two dates
 * in order: the "to" field can't be before "from" and vice versa.
 *
 *   <DateRangePicker
 *     value={{ from, to }}
 *     onChange={({ from, to }) => setRange({ from, to })}
 *   />
 *
 * Props: value ({ from, to } — `YYYY-MM-DD`), onChange, fromLabel, toLabel,
 * fromPlaceholder, toPlaceholder, min, max, disabled, size, hidden, className.
 */
const DateRangePicker = ({
  value = {},
  onChange = null,
  fromLabel = "From",
  toLabel = "To",
  fromPlaceholder = "Start date...",
  toPlaceholder = "End date...",
  min = null,
  max = null,
  disabled = false,
  size = "md",
  hidden = false,
  className = null,
  clearable = true,
  ...rest
}) => {
  // `from`/`to` may arrive as null before data loads; normalize so the child
  // InputCalendar never receives a null value.
  const { from: rawFrom, to: rawTo } = value || {};
  const from = rawFrom ?? "";
  const to = rawTo ?? "";

  return (
    <div
      className={cx(
        "date-range",
        disabled && "is-disabled",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      <InputCalendar
        label={fromLabel}
        value={from}
        placeholder={fromPlaceholder}
        min={min}
        max={to || max}
        size={size}
        disabled={disabled}
        onChange={(next) => onChange?.({ from: next, to })}
        clearable={clearable}
      />

      <InputCalendar
        label={toLabel}
        value={to}
        placeholder={toPlaceholder}
        min={from || min}
        max={max}
        size={size}
        disabled={disabled}
        onChange={(next) => onChange?.({ from, to: next })}
        clearable={clearable}
      />
    </div>
  );
};

export default DateRangePicker;
