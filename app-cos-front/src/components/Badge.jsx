import { forwardRef } from "react";
import cx from "../lib/cx";
import { resolveVariant } from "./Button";

const notEmpty = (value) => value !== null && value !== undefined && value !== "";

/**
 * Badge — compact status/count indicator.
 *
 *   <Badge value={4} variant="danger" />
 *   <Badge variant="success" />        // renders as a dot
 *
 * Props: value, variant (severity is the older spelling), size, hidden,
 * className.
 */
const Badge = forwardRef(function Badge(
  {
    value = null,
    severity = null,
    variant = null,
    size = "md",
    hidden = false,
    className = null,
    ...rest
  },
  ref,
) {
  const resolved = resolveVariant(variant, severity);
  const hasValue = notEmpty(value);

  return (
    <span
      ref={ref}
      className={cx(
        "badge",
        `badge-${resolved}`,
        size === "sm" && "badge-sm",
        size === "lg" && "badge-lg",
        !hasValue && "badge-dot",
        hasValue && String(value).length === 1 && "badge-single",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {hasValue ? value : null}
    </span>
  );
});

Badge.displayName = "Badge";

export default Badge;
