import cx from "../../lib/cx";

/**
 * The three slots every horizontal band of a printed document is built from —
 * `PrintTopbar`, `PrintHeader` and `PrintBottomBar` lay them out left, centre
 * and right on one row:
 *
 *   <PrintHeader repeat>
 *     <LeftBlock>MRP Industrial Supplies</LeftBlock>
 *     <CenterBlock>{po.POM_NO}</CenterBlock>
 *     <RightBlock>Page 1</RightBlock>
 *   </PrintHeader>
 *
 * The band itself is a flex row, so a block may hold any content — a heading, a
 * value with a few lines under it, a `dl` of label/value pairs. A topbar takes
 * the left and right blocks, a header all three, and they share the row evenly.
 *
 * Props: children, hidden, className.
 */
const Slot = ({ position, children = null, hidden = false, className = null, ...rest }) => (
  <div
    className={cx(
      "print-block",
      `print-block-${position}`,
      className,
      hidden && "d-none",
    )}
    {...rest}
  >
    {children}
  </div>
);

/** Left-most slot of a band — fills the space to its right. */
export const LeftBlock = ({ children = null, hidden = false, className = null, ...rest }) => (
  <Slot position="left" hidden={hidden} className={className} {...rest}>
    {children}
  </Slot>
);

/** Centre slot of a band — centred between the left and right slots. */
export const CenterBlock = ({ children = null, hidden = false, className = null, ...rest }) => (
  <Slot position="center" hidden={hidden} className={className} {...rest}>
    {children}
  </Slot>
);

/** Right-most slot of a band — fills the space to its left. */
export const RightBlock = ({ children = null, hidden = false, className = null, ...rest }) => (
  <Slot position="right" hidden={hidden} className={className} {...rest}>
    {children}
  </Slot>
);
