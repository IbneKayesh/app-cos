import cx from "../lib/cx";
import { resolveVariant } from "./Button";

/**
 * ProgressBar — completion of a known (or unknown) amount.
 *
 *   <ProgressBar value={72} showValue label="Stock cover" variant="success" />
 *   <ProgressBar indeterminate />          // unknown duration
 *
 * Props: value, max, variant, size (sm|md|lg), label, showValue, valueText,
 * indeterminate, hidden, className.
 */
const ProgressBar = ({
  value = 0,
  max = 100,
  variant = "primary",
  severity = null,
  size = "md",
  label = null,
  showValue = false,
  valueText = null,
  indeterminate = false,
  hidden = false,
  className = null,
  ...rest
}) => {
  const resolved = resolveVariant(variant, severity);
  const safeMax = Number(max) > 0 ? Number(max) : 100;
  const safeValue = Number(value) || 0;
  const percent = Math.min(100, Math.max(0, (safeValue / safeMax) * 100));

  return (
    <div
      className={cx(
        "progress",
        `progress-${resolved}`,
        size !== "md" && `progress-${size}`,
        indeterminate && "is-indeterminate",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {(label || showValue) && (
        <div className="progress-head">
          <span className="progress-label">{label}</span>
          {showValue && (
            <span className="progress-value">
              {valueText ?? `${Math.round(percent)}%`}
            </span>
          )}
        </div>
      )}

      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : safeValue}
        aria-label={typeof label === "string" ? label : undefined}
      >
        <div
          className="progress-fill"
          style={{ width: indeterminate ? "40%" : `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
