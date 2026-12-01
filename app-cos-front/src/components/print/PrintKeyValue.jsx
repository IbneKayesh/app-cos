import { Fragment } from "react";
import cx from "../../lib/cx";

/**
 * PrintKeyValue — the label/value list a band usually needs for its details:
 * the order-details block of a document header, a price breakdown, the terms.
 *
 *   <PrintKeyValue
 *     items={[
 *       { label: "PO date", value: "27-09-2026" },
 *       { label: "Delivery date", value: "05-10-2026" },
 *       { label: "Currency", value: "LKR" },
 *     ]}
 *   />
 *
 * Pass `items` (`[{ label, value }]`), or write your own `dt` / `dd` children
 * when a row needs markup of its own:
 *
 *   <PrintKeyValue>
 *     <dt>Total</dt>
 *     <dd><strong>LKR 11,623.00</strong></dd>
 *   </PrintKeyValue>
 *
 * Rows are keyed by their label. It renders the shared `.print-kv` list — two
 * columns, the label muted and the value heavy — which sits at any width, so it
 * fits inside a `LeftBlock` / `CenterBlock` / `RightBlock` as it is.
 *
 * Props: items, children, hidden, className.
 */
const PrintKeyValue = ({
  items = [],
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <dl className={cx("print-kv", className, hidden && "d-none")} {...rest}>
    {children ??
      items.map((item, index) => (
        <Fragment key={item?.label ?? index}>
          <dt>{item?.label}</dt>
          <dd>{item?.value}</dd>
        </Fragment>
      ))}
  </dl>
);

export default PrintKeyValue;
