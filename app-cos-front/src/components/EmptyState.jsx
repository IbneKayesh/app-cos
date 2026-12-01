import cx from "../lib/cx";

/**
 * EmptyState — shown when a list/table has no rows.
 *
 *   <EmptyState title="No purchase requests" action={<Button label="New" />} />
 *
 * Props: icon, title, description, action, size (sm|md|lg), hidden, className.
 */
const EmptyState = ({
  icon = null,
  title = "No data found",
  description = null,
  action = null,
  size = "md",
  hidden = false,
  className = null,
}) => {
  return (
    <div
      className={cx(
        "empty-state",
        size !== "md" && `empty-state-${size}`,
        className,
        hidden && "d-none",
      )}
      role="status"
    >
      {icon && <div className="empty-state-icon">{icon}</div>}
      <p className="empty-state-title">{title}</p>
      {description && <p className="empty-state-description">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

export default EmptyState;
