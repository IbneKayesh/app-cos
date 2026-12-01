import cx from "../lib/cx";

/**
 * DescriptionList — read-only label/value pairs for detail views (supplier
 * profile, order summary), where a table would be overkill.
 *
 *   <DescriptionList
 *     columns={2}
 *     items={[
 *       { label: "Supplier", value: "Acme Traders" },
 *       { label: "Terms", value: "Net 30" },
 *       { label: "Reference", value: "PO-2026-0117" },
 *     ]}
 *   />
 *
 * Pass `children` instead for a custom `<dt>`/`<dd>` layout. Props: items,
 * columns (1|2|3), size (sm|md|lg), separated (draws a divider per row),
 * hidden, className.
 */
const DescriptionList = ({
  items = [],
  columns = 2,
  size = "md",
  separated = false,
  hidden = false,
  className = null,
  children = null,
  ...rest
}) => (
  <dl
    className={cx(
      "description-list",
      `is-cols-${columns}`,
      size !== "md" && `is-${size}`,
      separated && "is-separated",
      className,
      hidden && "d-none",
    )}
    {...rest}
  >
    {children ??
      items.map((item, index) => (
        <div className="description-item" key={item.label ?? index}>
          <dt className="description-label">{item.label}</dt>
          <dd className="description-value">
            {item.value === null || item.value === undefined || item.value === ""
              ? "—"
              : item.value}
          </dd>
        </div>
      ))}
  </dl>
);

export default DescriptionList;
