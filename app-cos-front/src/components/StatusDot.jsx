import cx from "../lib/cx";
import { resolveVariant } from "./Button";

/**
 * StatusDot — small coloured dot (with optional label) for row/status columns,
 * where a full `Badge` is too heavy.
 *
 *   <StatusDot variant="success" label="Posted" />
 *   <StatusDot variant="warning" pulse label="Syncing" />
 *
 * Props: variant (primary|danger|warning|success|info|help|neutral), severity
 * (alias), label, size (sm|md|lg), pulse, hidden, className.
 */
const StatusDot = ({
  variant = "neutral",
  severity = null,
  label = null,
  size = "md",
  pulse = false,
  hidden = false,
  className = null,
  ...rest
}) => {
  const resolved = resolveVariant(variant, severity);

  return (
    <span
      className={cx(
        "status-dot",
        `status-dot-${resolved}`,
        size !== "md" && `status-dot-${size}`,
        pulse && "is-pulse",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      <span className="status-dot-mark" aria-hidden="true" />
      {label && <span className="status-dot-label">{label}</span>}
    </span>
  );
};

export default StatusDot;
