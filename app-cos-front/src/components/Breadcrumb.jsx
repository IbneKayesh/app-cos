import { Link } from "react-router-dom";
import cx from "../lib/cx";

/**
 * Breadcrumb — navigation trail for nested screens.
 *
 *   <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Setup" }, { label: "Suppliers" }]} />
 *
 * The last item is rendered as the current page (no link). When `maxItems` is
 * exceeded, the middle of the trail collapses behind an ellipsis.
 * Props: items, maxItems, hidden, className.
 */
const CollapsedMark = () => (
  <span className="breadcrumb-ellipsis" aria-hidden="true">
    &hellip;
  </span>
);

const Breadcrumb = ({
  items = [],
  maxItems = 0,
  hidden = false,
  className = null,
}) => {
  const shouldCollapse = maxItems > 0 && items.length > maxItems;
  const head = shouldCollapse ? items.slice(0, 1) : items;
  const tail = shouldCollapse ? items.slice(items.length - (maxItems - 1)) : [];
  const visible = shouldCollapse ? [...head, ...tail] : items;

  return (
    <nav
      className={cx("breadcrumb", className, hidden && "d-none")}
      aria-label="Breadcrumb"
    >
      <ol className="breadcrumb-list">
        {shouldCollapse && (
          <>
            <li className="breadcrumb-item">
              {visible[0].to ? (
                <Link className="breadcrumb-link" to={visible[0].to}>
                  {visible[0].icon}
                  <span>{visible[0].label}</span>
                </Link>
              ) : (
                <span className="breadcrumb-current">{visible[0].label}</span>
              )}
            </li>
            <li className="breadcrumb-item">
              <CollapsedMark />
            </li>
          </>
        )}

        {(shouldCollapse ? visible.slice(1) : visible).map((item, index, list) => {
          const isLast = index === list.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="breadcrumb-item">
              {!shouldCollapse && index > 0 && (
                <span className="breadcrumb-sep" aria-hidden="true">
                  /
                </span>
              )}
              {shouldCollapse && <span className="breadcrumb-sep" aria-hidden="true">/</span>}
              {isLast || !item.to ? (
                <span className="breadcrumb-current" aria-current="page">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              ) : (
                <Link className="breadcrumb-link" to={item.to}>
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
