import cx from "../../lib/cx";

/**
 * PrintPageBreak — an explicit break between two blocks of a printed document.
 *
 * `PrintTable` inserts one between the chunks its `maxRowsPerPages` produces,
 * and `PrintCard` counts them to work out the page total shown in
 * `PrintBottomBar`. Use it directly to break anywhere else in a document.
 *
 * Props: hidden, className.
 */
const PrintPageBreak = ({ hidden = false, className = null, ...rest }) => (
  <div
    className={cx("print-page-break", className, hidden && "d-none")}
    aria-hidden="true"
    {...rest}
  />
);

export default PrintPageBreak;
