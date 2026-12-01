import cx from "../../lib/cx";

/**
 * PrintNote — the report notes band, sitting above the signature row at the
 * foot of the sheet.
 *
 *   <PrintNote label="Notes" repeat>
 *     Goods remain our property until paid in full.
 *   </PrintNote>
 *
 * `repeat` keeps the notes at the foot of every printed page; the default is
 * `false` — first page only. Write the notes as children; `label` adds the
 * small uppercase heading above them.
 *
 * Props: label, repeat, children, hidden, className.
 */
const PrintNote = ({
  label = null,
  repeat = false,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <section
    className={cx("print-note", repeat && "is-repeat", className, hidden && "d-none")}
    {...rest}
  >
    {label && <p className="print-block-label">{label}</p>}
    {children}
  </section>
);

export default PrintNote;
