import cx from "../../lib/cx";

/** The label half of a `SummaryRow` — the text on the left. */
export const Label = ({
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <span className={cx("print-summary-label", className, hidden && "d-none")} {...rest}>
    {children}
  </span>
);

/** The value half of a `SummaryRow` — the amount on the right. */
export const Value = ({
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <span className={cx("print-summary-value", className, hidden && "d-none")} {...rest}>
    {children}
  </span>
);

/**
 * SummaryRow — one line of the totals block: a label on the left, a value on
 * the right. Write it with props…
 *
 *   <SummaryRow label="Sub total" value="9,850.00" />
 *
 * …or nest `Label` / `Value` when a line needs its own markup:
 *
 *   <SummaryRow>
 *     <Label>Total</Label>
 *     <Value>LKR 11,623.00</Value>
 *   </SummaryRow>
 *
 * `grand` gives the line the emphasised "grand total" treatment: a step up the
 * sheet's type scale, over an ink rule — not a heavier weight.
 *
 * Props: label, value, grand, children, hidden, className.
 */
export const SummaryRow = ({
  label = null,
  value = null,
  grand = false,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div
    className={cx("print-total-row", grand && "is-grand", className, hidden && "d-none")}
    {...rest}
  >
    {children ?? (
      <>
        <Label>{label}</Label>
        <Value>{value}</Value>
      </>
    )}
  </div>
);

/**
 * PrintSummary — the totals block, sitting under the table. Build it from
 * `SummaryRow`s, or pass your own children.
 *
 *   <PrintSummary position="right">
 *     <SummaryRow label="Sub total" value="9,850.00" />
 *     <SummaryRow label="Discount" value="0.00" />
 *     <SummaryRow label="Tax" value="1,773.00" />
 *     <SummaryRow label="Total" value="11,623.00" grand />
 *   </PrintSummary>
 *
 * `position` is `right` (the default) or `left` — which side of the sheet the
 * block hugs, at its own fixed width.
 *
 * `repeat` keeps the block at the foot of every printed page; the default is
 * `false` — first page only.
 *
 * Props: position, repeat, children, hidden, className.
 */
const PrintSummary = ({
  position = "right",
  repeat = false,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div
    className={cx(
      "print-summary",
      position === "left" ? "is-left" : "is-right",
      repeat && "is-repeat",
      className,
      hidden && "d-none",
    )}
    {...rest}
  >
    <div className="print-totals">{children}</div>
  </div>
);

export default PrintSummary;
