import cx from "../../lib/cx";

/**
 * PrintTopbar — the letterhead: the top-most band of a printed document, on the
 * first page only. It is never repeated onto later pages — that is what
 * `PrintHeader` is for — so keep it to what only page one needs: the company on
 * the left, the document's own name, number and date on the right.
 *
 *   <PrintTopbar>
 *     <LeftBlock>
 *       <div className="print-brand">
 *         <img className="print-brand-logo" src={`${import.meta.env.BASE_URL}logo-with-slogan.png`} alt="" />
 *         <p className="print-brand-name">MRP Industrial Supplies</p>
 *         <p className="print-brand-meta">12/A Industrial Estate, Colombo 15</p>
 *       </div>
 *     </LeftBlock>
 *
 *     <RightBlock>
 *       <h1 className="print-title">Purchase Order</h1>
 *       <p className="print-subtitle">PO-2026-004182</p>
 *       <p className="print-subtitle">Date 27-09-2026</p>
 *     </RightBlock>
 *   </PrintTopbar>
 *
 * The band is a flex row of the block slots, so it takes a `LeftBlock` and a
 * `RightBlock` and the two halves hold the two edges of the sheet. The left one
 * stacks the logo and the company name and address under it (`.print-brand`);
 * anything the later pages need as well (supplier, deliver-to, order details)
 * belongs in `PrintHeader`, which takes `repeat`.
 *
 * Props: children, hidden, className.
 */
const PrintTopbar = ({ children = null, hidden = false, className = null, ...rest }) => (
  <header className={cx("print-topbar", className, hidden && "d-none")} {...rest}>
    {children}
  </header>
);

export default PrintTopbar;
