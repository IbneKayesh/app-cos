import { useContext, useEffect, useRef, useState } from "react";
import cx from "../../lib/cx";
import {
  DEFAULT_ROWS_PER_PAGE,
  PrintOrientationContext,
  PrintPageContext,
  PrintRowsContext,
} from "./printContext";

/**
 * PrintCard — the sheet: it holds one complete printed document and owns its
 * paper, its page margins and the room the repeating bands need.
 *
 *   <PrintCard orientation="portrait">
 *     <PrintTopbar>…</PrintTopbar>          the letterhead — first page only
 *     <PrintHeader repeat>…</PrintHeader>   the running head
 *     <PrintTable data={items} repeat />
 *     <PrintSummary position="right">…</PrintSummary>
 *     <PrintNote repeat>…</PrintNote>
 *     <PrintSignature repeat>…</PrintSignature>
 *     <PrintBottomBar repeat />
 *   </PrintCard>
 *
 * Every band is written out as a child, in document order; `PrintCard` only
 * arranges them — the parts carry their own `repeat`, and the ones that anchor
 * to the foot of the sheet do it by themselves (the first of the note /
 * signature / bar group takes the slack, so the group stays together at the
 * foot and the summary stays under the table).
 *
 * `orientation` is `portrait` or `landscape`; inside `PrintModal` it is
 * inherited from the modal's switch, so a nested document needs no prop.
 *
 * `pageMargin` is the sheet's margin on screen and on paper (12mm by default),
 * which keeps the preview and the printed page identical. `pageMarginTop` is
 * that margin's top side alone (8mm by default): a page wants less room above
 * its letterhead than in its side margins, and both the preview and the paper
 * follow it. `pageMarginLeft` is the left side alone on paper (9mm by default,
 * and the one margin the preview does not follow): the flow's full-width bands
 * — the items table above all — are what the sheet is read for, so the left
 * side gives up a few millimetres to them while the right keeps its margin
 * whole under the page number.
 *
 * Nothing else about a printed page follows the app theme: the sheet is always
 * paper-white and the type is deliberately smaller on paper so long line lists
 * fit.
 *
 * The `@page` rule the sheet emits carries the paper size and the margins and
 * nothing else:
 *
 *   @page { size: A4 portrait; margin: 12mm; }
 *
 * The page number is the DOM's — `PrintBottomBar` prints it in the preview, and
 * the pages are counted in JavaScript from the explicit page breaks the table
 * inserts. On paper the page's own bottom margin boxes print the number and the
 * printed date/time instead (see `PrintBottomBar`).
 *
 * `maxRowsPerPages` is how many rows of a table one printed page holds, kept as
 * the sheet's own cap: every `PrintTable` on it follows by default, so the line
 * list is capped in one place instead of once per table. The default follows
 * the paper — 30 rows on a portrait sheet, 15 on a landscape one, which is the
 * shorter page — and `rowsPerPage` is accepted as the older spelling. Give a
 * table its own `maxRowsPerPages` when it needs a cap of its own.
 *
 * Props: orientation, paper, pageMargin, pageMarginTop, pageMarginLeft,
 * maxRowsPerPages, printedAt, page, pages, hidden, className.
 */
const PrintCard = ({
  orientation = null,
  paper = "A4",
  pageMargin = null,
  pageMarginTop = null,
  pageMarginLeft = null,
  maxRowsPerPages = null,
  rowsPerPage = null,
  printedAt = null,
  page = 1,
  pages = null,
  hidden = false,
  className = null,
  children,
}) => {
  // A document nested in `PrintModal` follows the modal's switch unless it is
  // given an orientation of its own.
  const surroundingOrientation = useContext(PrintOrientationContext);
  const landscape =
    (orientation ?? surroundingOrientation ?? "portrait") === "landscape";

  const sheetRef = useRef(null);
  const [detectedPages, setDetectedPages] = useState(1);

  // Without an explicit `pages`, count the page breaks the table renders so the
  // preview's page count follows the document. Re-measure when it changes.
  useEffect(() => {
    if (pages != null) return;
    const count = sheetRef.current?.querySelectorAll(".print-page-break").length ?? 0;
    setDetectedPages(count + 1);
  }, [pages, children]);

  // A band that repeats is fixed on paper, out of the flow, so the sheet has to
  // reserve the room each one takes — otherwise the flow runs under it. The top
  // band pushes the content down; the bottom bands stack upwards from the foot,
  // in reverse document order, each one a `--print-gap` above the band below it.
  const [space, setSpace] = useState({});
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return undefined;

    const measure = () => {
      const size = (element) => element?.offsetHeight ?? 0;
      // The space between two bands is the sheet's own row gap, read back as
      // pixels, so the offsets below are measured the way the sheet lays out.
      const gap = parseFloat(getComputedStyle(sheet).rowGap) || 0;

      // The letterhead is the whole first page gets: when a header repeats
      // below it, the letterhead is lifted out of the flow on paper and printed
      // in the room reserved for it, so it leads page 1 instead of appearing
      // under the running head.
      const letterhead = sheet.querySelector(":scope > .print-topbar");
      const head = sheet.querySelector(":scope > .print-head.is-repeat");
      const letterheadHeight = letterhead && head ? size(letterhead) : 0;
      const bottomBands = [
        ["summary", sheet.querySelector(".print-summary.is-repeat")],
        ["note", sheet.querySelector(".print-note.is-repeat")],
        ["signature", sheet.querySelector(".print-sign.is-repeat")],
        ["bar", sheet.querySelector(".print-bottombar.is-repeat")],
      ];

      // Walk the bottom bands from the last to the first: each one sits a gap
      // above the ones already counted, so their offsets and the total add up.
      const offsets = {};
      let offset = 0;
      let stacked = false;
      for (let i = bottomBands.length - 1; i >= 0; i -= 1) {
        const [name, element] = bottomBands[i];
        if (!element) {
          offsets[name] = offset;
          continue;
        }

        if (stacked) offset += gap;
        offsets[name] = offset;
        offset += size(element);
        stacked = true;
      }

      setSpace({
        // Everything printed above the flow is reserved: the letterhead, then
        // the header, then the gap under them. On paper those bands are out of
        // the flow, and the flow starts below the reserve.
        top: head ? letterheadHeight + size(head) + gap : 0,
        letterhead: letterheadHeight,
        bottom: offset,
        summaryBottom: offsets.summary,
        noteBottom: offsets.note,
        signatureBottom: offsets.signature,
        barBottom: offsets.bar,
      });
    };

    measure();

    // A band can still change size after this first pass — the letterhead's
    // logo arrives, a font swaps, a long name wraps onto a second line — and
    // the reservation is built from these heights. Without a second look, a
    // late logo leaves the paper's running head where the letterhead used to
    // end, printed over it. So measure again whenever a band changes size;
    // the bands themselves do not depend on what is measured, so this settles.
    const observer = new ResizeObserver(measure);
    [...sheet.children].forEach((band) => observer.observe(band));

    // Images are the one thing that can land later and move a whole band — the
    // letterhead's logo on a cold cache. A resize callback only comes with a
    // frame, so an unfinished image is waited for on its own load event.
    const loading = [...sheet.querySelectorAll("img")].filter(
      (image) => !image.complete,
    );
    loading.forEach((image) => image.addEventListener("load", measure));

    return () => {
      observer.disconnect();
      loading.forEach((image) => image.removeEventListener("load", measure));
    };
  }, [children]);

  // The sheet's own padding is the page margin on screen, and `@page` uses the
  // same values on paper — so the preview and the printed page share one layout.
  // The top side is its own value, and falls back to the rest when not given.
  const sheetPad = pageMargin ?? "12mm";
  const sheetPadTop = pageMarginTop ?? "8mm";
  // The left side alone is pulled in on paper — see the note above. It is the
  // one page margin the preview's sheet padding does not mirror.
  const sheetPadLeft = pageMarginLeft ?? "9mm";
  const totalPages = pages ?? detectedPages;
  // The cap every table on the sheet follows unless it names its own: the
  // paper's own count when the sheet was not told one, since a landscape sheet
  // is the shorter of the two and takes the shorter list.
  const requestedRows = Number(maxRowsPerPages ?? rowsPerPage);
  const rowsPerPageForSheet =
    requestedRows > 0
      ? requestedRows
      : DEFAULT_ROWS_PER_PAGE[landscape ? "landscape" : "portrait"];
  // Height of the letterhead that leads page 1, or 0 when page 1 opens with a
  // repeating header (or nothing repeats above the flow at all).
  const letterhead = space.letterhead ?? 0;

  return (
    <>
      {/* Page size and margins. A real page margin is what lets the sheet fill
          the page area on paper instead of carrying the margins itself (see
          App.css).

          A letterhead on page 1 changes the margins: pages after the first pull
          their top margin up by the letterhead's height, which is exactly the
          room the letterhead takes on page 1 — so the running head sits on the
          same line on every page, and `:first` keeps page 1's own margin. */}
      <style>{`@page {
  size: ${paper} ${landscape ? "landscape" : "portrait"};
  margin: ${sheetPad};
  margin-left: ${sheetPadLeft};
  margin-top: ${letterhead ? `max(0px, calc(${sheetPadTop} - ${letterhead}px))` : sheetPadTop};
}${letterhead ? `\n\n@page :first {
  margin-top: ${sheetPadTop};
}` : ""}`}</style>

      <article
        ref={sheetRef}
        style={{
          "--print-sheet-pad": sheetPad,
          "--print-sheet-pad-top": sheetPadTop,
          // Room reserved on every printed page for the fixed bands.
          "--print-top-space": `${space.top ?? 0}px`,
          // Height of the letterhead page 1 opens with (0 when there is none).
          "--print-letterhead-h": `${letterhead}px`,
          "--print-bottom-space": `${space.bottom ?? 0}px`,
          // Where each repeating bottom band stacks, measured from the foot.
          "--print-summary-bottom": `${space.summaryBottom ?? 0}px`,
          "--print-note-bottom": `${space.noteBottom ?? 0}px`,
          "--print-signature-bottom": `${space.signatureBottom ?? 0}px`,
          "--print-bar-bottom": `${space.barBottom ?? 0}px`,
        }}
        className={cx(
          "print-sheet",
          landscape && "is-landscape",
          letterhead > 0 && "has-letterhead",
          className,
          hidden && "d-none",
        )}
      >
        <PrintPageContext.Provider value={{ page, pages: totalPages, printedAt }}>
          <PrintRowsContext.Provider value={rowsPerPageForSheet}>
            {children}
          </PrintRowsContext.Provider>
        </PrintPageContext.Provider>
      </article>
    </>
  );
};

export default PrintCard;
