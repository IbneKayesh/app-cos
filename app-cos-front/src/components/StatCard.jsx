import cx from "../lib/cx";
import { resolveVariant } from "./Button";

/**
 * StatCard — dashboard KPI tile (count, amount, trend). Complements PageCard
 * for the top row of a home/report screen.
 *
 *   <StatCard
 *     label="Pending approvals"
 *     value={12}
 *     delta="+3"
 *     trend="up"
 *     hint="since yesterday"
 *     icon={<IconCheck />}
 *     variant="warning"
 *   />
 *
 * Props: label, value, hint, delta, trend (up|down|flat), icon, variant
 * (primary|danger|warning|success|info|help|neutral), severity (alias), footer,
 * size (sm|md|lg), hidden, className.
 */
const StatCard = ({
  label = null,
  value = null,
  hint = null,
  delta = null,
  trend = "flat",
  icon = null,
  variant = "primary",
  severity = null,
  footer = null,
  size = "md",
  hidden = false,
  className = null,
  ...rest
}) => {
  const resolved = resolveVariant(variant, severity);

  return (
    <div
      className={cx(
        "stat-card",
        `stat-card-${resolved}`,
        size !== "md" && `stat-card-${size}`,
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      <div className="stat-card-head">
        {label && <span className="stat-card-label">{label}</span>}
        {icon && <span className="stat-card-icon">{icon}</span>}
      </div>

      {value !== null && value !== undefined && (
        <div className="stat-card-value">{value}</div>
      )}

      {(delta !== null || hint) && (
        <div className="stat-card-foot">
          {delta !== null && delta !== undefined && (
            <span className={cx("stat-card-delta", `is-${trend}`)}>{delta}</span>
          )}
          {hint && <span className="stat-card-hint">{hint}</span>}
        </div>
      )}

      {footer && <div className="stat-card-footer">{footer}</div>}
    </div>
  );
};

export default StatCard;
