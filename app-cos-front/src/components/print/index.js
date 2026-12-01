/**
 * Print system — a sheet (`PrintCard`) plus the bands a document is written
 * from, and the modal that previews and prints it. Import everything from this
 * one place:
 *
 *   import { PrintCard, PrintTable, PrintModal } from "@/components/print";
 *
 * ---------------------------------------------------------------------------
 * 1. A document
 * ---------------------------------------------------------------------------
 * `PrintCard` is the sheet. Every band is a child of it, in document order:
 *
 *   <PrintCard orientation="portrait">
 *     <PrintTopbar>          the letterhead — first page only
 *       <LeftBlock>…</LeftBlock>
 *       <CenterBlock>…</CenterBlock>
 *       <RightBlock>…</RightBlock>
 *     </PrintTopbar>
 *
 *     <PrintHeader repeat>   the running head — repeat it on every page
 *       <LeftBlock>…</LeftBlock>
 *       <RightBlock>…</RightBlock>
 *     </PrintHeader>
 *
 *     <PrintTable columns={COLUMNS} data={items} repeat />
 *
 *     <PrintSummary position="right">
 *       <SummaryRow label="Sub total" value="9,850.00" />
 *       <SummaryRow label="Total" value="11,623.00" grand />
 *     </PrintSummary>
 *
 *     <PrintNote repeat>…</PrintNote>
 *
 *     <PrintSignature repeat>
 *       <Signature name="Mr. ABC" date="27-09-2026" text="Prepared by" />
 *       <Signature text="Authorised Signature" />
 *     </PrintSignature>
 *
 *     <BottomNote />
 *     <PrintBottomBar repeat />
 *   </PrintCard>
 *
 * `repeat` is `false` everywhere by default, which keeps a band on the first
 * page only: `repeat` puts it on every printed page instead.
 *
 * ---------------------------------------------------------------------------
 * 2. Previewing and printing
 * ---------------------------------------------------------------------------
 * `PrintModal` shows the scaled sheet and owns the printing — it holds the
 * portrait / landscape switch in its header, next to Print and Close:
 *
 *   const [open, setOpen] = useState(false);
 *
 *   <Button label="Print" onClick={() => setOpen(true)} />
 *
 *   <PrintModal open={open} onClose={() => setOpen(false)} title="Purchase Order">
 *     <PrintLocalPO po={po} />
 *   </PrintModal>
 *
 * The preview scales the paper to the width of its dialog — down to fit it,
 * never up: the dialog itself stops growing at the sheet's life-size width, so
 * a wide window shows the page at its true size instead of a magnified one.
 *
 * The modal's orientation reaches the sheet through context, so a nested
 * `PrintCard` needs no `orientation` of its own and the preview and the printed
 * copy stay in step. A child (or the `document` prop) may also be a render
 * function, which is handed the current orientation.
 *
 * ---------------------------------------------------------------------------
 * 3. Parts
 * ---------------------------------------------------------------------------
 *   PrintCard        the sheet: paper, page margins, the rows a page holds,
 *                    and the room the repeating bands need      (orientation,
 *                                                                 paper,
 *                                                                 pageMargin,
 *                                                                 pageMarginTop,
 *                                                                 maxRowsPerPages)
 *   PrintTopbar      the letterhead band                         (first page)
 *   PrintHeader      the running head band                       (repeat)
 *   PrintKeyValue    a label/value list — the details block of a band
 *   PrintTable       the data grid: columns + data, capped at the sheet's
 *                    rows a page                               (maxRowsPerPages,
 *                                                               repeat)
 *   PrintPageBreak   an explicit break between two blocks
 *   PrintSummary     the totals block                            (position,
 *                                                                 repeat)
 *   SummaryRow       one totals line — label + value, or Label / Value
 *   PrintNote        the report notes band                       (repeat)
 *   PrintSignature   the sign-off row of `Signature` slots       (repeat)
 *   BottomNote       the closing note at the foot of the last page
 *   PrintBottomBar   printed date/time left, page number right   (repeat)
 *   LeftBlock / CenterBlock / RightBlock
 *                    the three slots every band is laid out from
 *   PrintModal       preview dialog + the printed copy
 *
 * ---------------------------------------------------------------------------
 * 4. Multi-page documents
 * ---------------------------------------------------------------------------
 * How many rows one printed page holds belongs to the sheet: `PrintCard`'s
 * `maxRowsPerPages` reaches every `PrintTable` on it, so a document states the
 * number once instead of at each table, and `PrintTable` follows the sheet
 * unless it is given a cap of its own. The default is the paper's — 30 rows on
 * a portrait sheet, 15 on the shorter landscape one. A capped table is split
 * into one table per page, separated by an explicit page break, so a 34-line
 * document at 30 rows a page prints 30 and 4, and the page count in
 * `PrintBottomBar` follows by itself. Index-based cells
 * (`body: (row, index) => index + 1`) keep counting across the break, so a `#`
 * column runs 1…30, 31… rather than restarting.
 *
 * A column carries its totals as `footer: () => node` — the cell the table
 * prints in its foot: one totals row closing the list, under the rows of the
 * last page the table splits into.
 *
 * A repeating band is fixed on paper, out of the flow, and `PrintCard` measures
 * it and reserves that room with `box-decoration-break: clone`, so the flow on
 * *every* page starts below a repeating header and ends above a repeating
 * summary, note, signature row or bar — nothing overlaps.
 *
 * ---------------------------------------------------------------------------
 * 5. Typography and paper
 * ---------------------------------------------------------------------------
 * The sheet is always paper-white and independent of the app theme, and the
 * preview and the printed page share one layout: the same content width and the
 * same margins, from `pageMargin` (12mm by default) and its top side,
 * `pageMarginTop` (8mm by default). Only the type is deliberately smaller on
 * paper, so long line lists fit.
 *
 * Every band sizes from one type scale, defined once on the sheet as
 * `--print-fs-xs` / `-sm` / `-base` / `-lg` / `-xl` (plus `-table` for the
 * dense line list) and read by every print rule — no band picks a size of its
 * own:
 *
 *     xs    0.78 x base   notices, labels, fine print, the sign-off row
 *     sm    0.88 x base   secondary lines — the text under a value
 *     base  1 x base      body: a value, a sentence, a total
 *     lg    1.15 x base   the grand total
 *     xl    1.3 x base    the document's own name
 *     table 0.62 x base   the items grid, smaller in proportion
 *
 * Emphasis is weight and colour, not a bigger size: a heading is 600 at `base`
 * or `sm` in `--print-muted`, so it reads as a heading without printing heavy.
 * The grand total is the one line a step up, and it takes the size and an ink
 * rule rather than a heavier weight. Because every step is a multiple of the
 * sheet's base size, the whole document scales from that one value — including
 * the smaller print size in `@media print`.
 *
 * A step nested in another divides by it (see `.print-note small`) instead of
 * compounding: the steps are numbers, so the scale composes.
 *
 * The `@page` rule the sheet emits carries the paper size and the margins, and
 * nothing else:
 *
 *     @page { size: A4 portrait; margin: 12mm; }
 *
 * The bottom line of a page has two forms. The bar's — printed date/time on the
 * left, `Page 1 / 2` on the right, from the count `PrintCard` detects across the
 * explicit page breaks — is the preview's, and it is hidden on paper. On paper
 * the same two facts come from the page's own bottom margin boxes,
 * `@bottom-left` and `@bottom-right` (`counter(page)` / `counter(pages)`), so
 * they share one line and count the pages the browser really prints;
 * `PrintBottomBar` emits them at the sheet's `xs` step. A bar with children of
 * its own keeps its line and moves only the number.
 */
export { default as PrintCard } from "./PrintCard";
export { default as PrintTopbar } from "./PrintTopbar";
export { default as PrintHeader } from "./PrintHeader";
export { default as PrintKeyValue } from "./PrintKeyValue";
export { default as PrintTable } from "./PrintTable";
export { default as PrintPageBreak } from "./PrintPageBreak";
export {
  default as PrintSummary,
  SummaryRow,
  Label,
  Value,
} from "./PrintSummary";
export { default as PrintNote } from "./PrintNote";
export { default as PrintSignature, Signature } from "./PrintSignature";
export { default as BottomNote } from "./BottomNote";
export { default as PrintBottomBar } from "./PrintBottomBar";
export { LeftBlock, CenterBlock, RightBlock } from "./PrintBlocks";
export { default as PrintModal } from "./PrintModal";
