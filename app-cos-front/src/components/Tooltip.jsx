import cx from "../lib/cx";

/**
 * Tooltip — short hint on hover/focus, so icon-only actions and truncated
 * cells explain themselves (see todo — only native `title` existed).
 *
 *   <Tooltip content="Edit purchase request">
 *     <Button icon={<IconEdit />} aria-label="Edit" />
 *   </Tooltip>
 *
 * Purely CSS-driven (no portal), so it is trimmed inside `overflow: hidden`
 * containers. Props: content, placement (top|bottom|left|right), disabled,
 * hidden, className.
 *
 * With no hint to show it renders its child on its own — there is no wrapper
 * element then, and therefore nothing for `hidden` to take off the screen.
 */
const Tooltip = ({
  content = null,
  placement = "top",
  disabled = false,
  hidden = false,
  children,
  className = null,
  ...rest
}) => {
  if (!content || disabled) return children;

  return (
    <span
      className={cx(
        "tooltip",
        `tooltip-${placement}`,
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {children}
      <span className="tooltip-bubble" role="tooltip">
        {content}
      </span>
    </span>
  );
};

export default Tooltip;
