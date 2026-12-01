import cx from "../../lib/cx";

/**
 * Signature — one sign-off slot, printed top to bottom as the signer's name,
 * the date, a line to sign on and the role:
 *
 *   Mr Abc
 *   27-09-2026
 *   ───────────────
 *   Prepared by
 *
 * Every part is optional; the line is always drawn, so an empty slot is still
 * something to sign. `name` and `date` normally stay blank until the flow has
 * stamped them.
 *
 * Props: name, designation, date, text, hidden, className.
 */
export const Signature = ({
  name = null,
  designation = null,
  date = null,
  text = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("print-sign-slot", className, hidden && "d-none")} {...rest}>
    {name && <span className="print-sign-name">{name}</span>}
    {designation && <span className="print-sign-name">{designation}</span>}
    {date && <span className="print-sign-date">{date}</span>}
    <span className="print-sign-line" />
    {text && <span className="print-sign-label">{text}</span>}
  </div>
);

/**
 * PrintSignature — the sign-off row: any number of `Signature` slots sharing one
 * row, wrapping onto a second row when they no longer fit across the sheet.
 *
 *   <PrintSignature repeat>
 *     <Signature name="Mr. ABC" date="27-09-2026" text="Prepared by" />
 *     <Signature name="Mr. XYZ" date="27-09-2026" text="Approved by" />
 *     <Signature text="Authorised Signature" />
 *   </PrintSignature>
 *
 * `repeat` signs the document off on every printed page; the default is `false`
 * — first page only, where the row sits at the foot of the sheet. On a
 * multi-page document the row is kept whole (never split across a break).
 *
 * Props: repeat, children, hidden, className.
 */
const PrintSignature = ({
  repeat = false,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <footer
    className={cx("print-sign", repeat && "is-repeat", className, hidden && "d-none")}
    {...rest}
  >
    {children}
  </footer>
);

export default PrintSignature;
