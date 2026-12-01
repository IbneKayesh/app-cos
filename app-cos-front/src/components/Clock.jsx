import cx from "../lib/cx";
import useNow from "../hooks/useNow";

const formatDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatTime = (date, withSeconds) =>
  date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
  });

/**
 * Clock — live date and time, ticking once per second.
 *
 *   <Clock />                        // 10:42:07 over Wed, 25 Sep 2026
 *   <Clock showDate={false} className="..." />
 *
 * The time shows first, with the date underneath. Props: showDate,
 * showSeconds, hidden, className.
 */
const Clock = ({
  showDate = true,
  showSeconds = true,
  hidden = false,
  className = null,
}) => {
  const now = useNow();

  return (
    <div className={cx("sidebar-clock", className, hidden && "d-none")}>
      <span className="sidebar-clock-time">{formatTime(now, showSeconds)}</span>
      {showDate && (
        <span className="sidebar-clock-date" title={formatDate(now)}>
          {formatDate(now)}
        </span>
      )}
    </div>
  );
};


export default Clock;
