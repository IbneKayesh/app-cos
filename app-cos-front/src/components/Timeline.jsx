import cx from "../lib/cx";
import { resolveVariant } from "./Button";

/**
 * Timeline — a history whose flow can be horizontal or vertical.
 *
 *   <Timeline orientation="horizontal" ... />
 *   <Timeline orientation="vertical"  ... />   // default
 *
 * Each item: `{ id, title, description, time, variant, icon }`.
 * `variant` picks the marker colour; `icon` replaces the dot.
 * Props: items, orientation, hidden, className.
 */
const Timeline = ({
  items = [],
  orientation = "vertical",
  hidden = false,
  className = null,
  ...rest
}) => {
  const isHorizontal = orientation === "horizontal";

  return (
    <ol
      className={cx(
        "timeline",
        `timeline-${isHorizontal ? "horizontal" : "vertical"}`,
        className,
        hidden && "d-none",
      )}
      style={isHorizontal ? { flexDirection: "column" } : undefined}
      {...rest}
    >
      {items.map((item, index) => {
        const resolved = resolveVariant(item.variant, item.severity);

        return (
          <li
            key={item.id ?? index}
            className={cx(
              "timeline-item",
              `status-dot-${resolved}`,
              isHorizontal && "timeline-item--horizontal",
            )}
          >
            <span className="timeline-marker" aria-hidden="true">
              {item.icon ?? <span className="timeline-dot" />}
            </span>

            <div className="timeline-content">
              <div className="timeline-head">
                {item.title && <span className="timeline-title">{item.title}</span>}
                {item.time && <span className="timeline-time">{item.time}</span>}
              </div>
              {item.description && (
                <p className="timeline-text">{item.description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default Timeline;
