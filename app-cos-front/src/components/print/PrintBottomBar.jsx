import { useContext } from "react";
import cx from "../../lib/cx";
import { PrintPageContext } from "./printContext";
import { formatPrintedAt } from "./formatPrintedAt";
import { LeftBlock, RightBlock } from "./PrintBlocks";

/**
 * PrintBottomBar — the last band of a printed document: the printed date/time
 * on the left, the page number on the right, both on one line.
 *
 *   <PrintBottomBar repeat />
 *
 * With no children the two slots are filled in for you: the left from
 * `printedAt` (or the moment the sheet is printed), the right from the page
 * count `PrintCard` detected — `Page 1 / 2`. Pass your own blocks to replace
 * either one:
 *
 *   <PrintBottomBar repeat>
 *     <LeftBlock>Confidential</LeftBlock>
 *     <RightBlock>PO-2026-004182</RightBlock>
 *   </PrintBottomBar>
 *
 * `repeat` keeps the bar at the foot of every printed page; the default is
 * `false` — first page only. The right-hand side is the page number, read from
 * `PrintPageContext` — `Page 1 / 2` — so a document that hands `PrintCard` its
 * own `page` / `pages` sees those on the bar.
 *
 * Both facts on that line are the preview's. On paper they come from the page's
 * own bottom margin boxes: `@bottom-right` carries `counter(page)` and
 * `counter(pages)` — the pages the browser really prints, whether the document
 * breaks them itself or the flow spills over — and `@bottom-left` carries the
 * printed date/time. Those two boxes share the bottom margin's line, so the
 * paper reads like the preview. For that, the bar's own copy of the line steps
 * out of the way on paper (see App.css): a band that repeats is one copy of its
 * DOM laid on every page, so a counter inside it could not be the page's number
 * and the date/time it carries would print on every page.
 *
 * A bar given children keeps them: only the number moves to a margin box, so a
 * bar with a line of its own still prints it.
 *
 * Props: repeat, printedAt, page, pages, children, hidden, className.
 */

/** A CSS string token for text that may carry a quote or a backslash. */
const cssString = (value) =>
  `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/**
 * What the page's bottom margin boxes share: the bottom of the bottom margin,
 * so the two boxes keep to one line, and the type — the page context has none of
 * the sheet's tokens (it is not the sheet's descendant), so it is spelled out,
 * at the sheet's `xs` step (0.78 of the 8.5pt print base).
 */
const MARGIN_BOX_FONT = `vertical-align: bottom;
    font-family: var(--font-family, "Inter", system-ui, sans-serif);
    font-size: 6.6pt;
    color: #6b7280;`;

const PrintBottomBar = ({
  repeat = false,
  printedAt = null,
  page = null,
  pages = null,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => {
  const facts = useContext(PrintPageContext);
  const currentPage = page ?? facts.page ?? 1;
  const totalPages = pages ?? facts.pages ?? 1;
  const when = printedAt ?? facts.printedAt ?? null;

  // The line a printed page closes on is written by the page's own bottom
  // margin boxes (see the note above). Only a bar with children of its own
  // keeps its line on paper, so only then does the number travel alone.
  const defaultContent = children === null;
  const marginStyle = `@page {
  @bottom-right {
    content: "Page " counter(page) " / " counter(pages);
    ${MARGIN_BOX_FONT}
  }${
    defaultContent
      ? `
  @bottom-left {
    content: ${cssString(`Printed ${formatPrintedAt(when)}`)};
    ${MARGIN_BOX_FONT}
  }`
      : ""
  }
}`;

  return (
    <>
      <style>{marginStyle}</style>

      <footer
        className={cx(
          "print-bottombar",
          defaultContent && "has-margin-footer",
          repeat && "is-repeat",
          className,
          hidden && "d-none",
        )}
        {...rest}
      >
        {children ?? (
          <>
            <LeftBlock>Printed {formatPrintedAt(when)}</LeftBlock>
            {/* The preview's count; on paper the margin box prints it. */}
            <RightBlock className="print-bottombar-page">
              Page {currentPage} / {totalPages}
            </RightBlock>
          </>
        )}
      </footer>
    </>
  );
};

export default PrintBottomBar;
