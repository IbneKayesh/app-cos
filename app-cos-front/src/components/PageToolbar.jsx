import cx from "../lib/cx";

/**
 * PageToolbar — the action/filter row that sits above a table or form, so pages
 * stop repeating the same flex recipe. `left` holds filters/search, `right`
 * holds actions; anything passed as children defaults to the left side.
 *
 *   <PageToolbar
 *     left={<SearchInput value={q} onChange={(value) => setQ(value)} />}
 *     right={<Button label="New" icon={<IconPlus />} />}
 *   />
 *
 * Props: left, right, children (left side), bordered, dense, align, hidden,
 * className.
 */
const PageToolbar = ({
  left = null,
  right = null,
  children = null,
  bordered = false,
  dense = false,
  align = "center",
  hidden = false,
  className = null,
  ...rest
}) => (
  <div
    className={cx(
      "page-toolbar",
      `is-align-${align}`,
      bordered && "is-bordered",
      dense && "is-dense",
      className,
      hidden && "d-none",
    )}
    {...rest}
  >
    <div className="page-toolbar-side">{left ?? children}</div>
    {right && <div className="page-toolbar-side is-right">{right}</div>}
  </div>
);

export default PageToolbar;
