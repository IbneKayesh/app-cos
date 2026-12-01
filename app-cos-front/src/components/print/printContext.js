import { createContext } from "react";

/**
 * The orientation `PrintModal` is showing. `PrintCard` falls back to it when it
 * is not given one of its own, so a document nested in the modal follows the
 * Portrait / Landscape switch without being handed the value:
 *
 *   <PrintModal open={open} onClose={close}>
 *     <PrintLocalPO po={po} />
 *   </PrintModal>
 *
 * `null` outside a modal, which means `portrait`.
 */
export const PrintOrientationContext = createContext(null);

/**
 * The page facts `PrintCard` publishes for the bands it wraps: how many pages
 * the sheet runs to (counted from the explicit breaks `PrintTable` inserts) and
 * when it is being printed. `PrintBottomBar` reads them for its default
 * "Page 1 / 2" right block, so a bar needs no page props:
 *
 *   <PrintBottomBar repeat />
 *
 * The number reaches the paper as it is written: a repeating bar is one copy of
 * its DOM laid on every page, so it prints the same `page` / `pages` on each of
 * them — the count is the document's, not the sheet's.
 */
export const PrintPageContext = createContext({ page: 1, pages: 1, printedAt: null });

/**
 * The rows a printed page holds unless the sheet is told otherwise, for each
 * orientation: a portrait A4 is the taller sheet — 297mm against landscape's
 * 210mm — so it takes the longer list, 30 line items against 15. The sheet's
 * own default, so every table on it is capped the same way and a document
 * states the number once, on `PrintCard`:
 *
 *   <PrintCard maxRowsPerPages={40}>…</PrintCard>
 *
 * The counts are what a list of one-line rows takes; a document whose rows run
 * taller or shorter than that says so on the sheet.
 */
export const DEFAULT_ROWS_PER_PAGE = { portrait: 30, landscape: 15 };

/**
 * How many rows one printed page holds, published by `PrintCard` for the tables
 * on its sheet. It carries the count for the sheet's own orientation; the value
 * here is the portrait one, because portrait is where a sheet falls back when
 * nothing says otherwise and a lone `PrintTable` has no sheet to ask.
 * `PrintTable` reads it as the fallback for its own `maxRowsPerPages`, so a
 * table needs no cap of its own to be split into pages — and one that wants a
 * different cap still gets it by saying so.
 */
export const PrintRowsContext = createContext(DEFAULT_ROWS_PER_PAGE.portrait);

export default PrintOrientationContext;
