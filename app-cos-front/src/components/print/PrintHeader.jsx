import cx from "../../lib/cx";

/**
 * PrintHeader — the running head of a printed document: the same slots as
 * `PrintTopbar`, but it carries what every page needs, and `repeat` keeps it on
 * all of them.
 *
 *   <PrintHeader repeat>
 *     <LeftBlock>Supplier / Acme Traders</LeftBlock>
 *     <CenterBlock>Deliver to / Central warehouse</CenterBlock>
 *     <RightBlock>Order details / 27-09-2026</RightBlock>
 *   </PrintHeader>
 *
 * `repeat` keeps the band at the top of every printed page (it is measured by
 * `PrintCard`, which reserves room for it, so the page content never runs under
 * it). The default is `false` — first page only. When it does repeat, keep it
 * to the few facts a continuation page is lost without: it costs its own height
 * on every page.
 *
 * The three blocks share the row evenly, so a band written as supplier /
 * deliver-to / order-details reads as three columns.
 *
 * Props: repeat, children, hidden, className.
 */
const PrintHeader = ({
  repeat = false,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <header
    className={cx("print-head", repeat && "is-repeat", className, hidden && "d-none")}
    {...rest}
  >
    {children}
  </header>
);

export default PrintHeader;
