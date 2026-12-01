import cx from "../../lib/cx";

/**
 * BottomNote — the closing line of a printed document, centred at the foot of
 * its last page: who generated the sheet and what produced it.
 *
 *   <BottomNote />
 *
 * With no children the line is written for you:
 *
 *   System Generated Document. Signature not required.
 *   Powered By: City Group IT
 *
 * Pass children to write the note yourself instead.
 *
 * The band is the document's last in the flow and carries no `repeat`, so it is
 * printed on the last page alone: a band that repeats is fixed at the foot of
 * every page, and a band in the flow is drawn once, where the content ends.
 * Write it after the sign-off row and before the bar, which owns the page's own
 * bottom margin boxes:
 *
 *   <PrintSignature>…</PrintSignature>
 *   <BottomNote />
 *   <PrintBottomBar repeat />
 *
 * Props: children, hidden, className.
 */
const BottomNote = ({ children = null, hidden = false, className = null, ...rest }) => (
  <section className={cx("print-bottomnote", className, hidden && "d-none")} {...rest}>
    {children ?? (
      <>
        <small>System Generated Document. Signature not required.</small>
        <small>Powered By: City Group IT</small>
      </>
    )}
  </section>
);

export default BottomNote;
