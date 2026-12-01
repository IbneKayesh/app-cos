import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../../lib/cx";
import Button from "../Button";
import SegmentedControl from "../SegmentedControl";
import { IconClose, IconCompress, IconExpand, IconPrinter } from "../../icons";
import { PrintOrientationContext } from "./printContext";

/** Two buttons, one per orientation — the selected one is the sheet on screen. */
const ORIENTATION_OPTIONS = [
  { value: "portrait", label: "Portrait", icon: <IconCompress size={12} /> },
  { value: "landscape", label: "Landscape", icon: <IconExpand size={12} /> },
];

/**
 * PrintModal — the print preview at full size, plus the copy that actually goes
 * to the printer. Nest the document inside it:
 *
 *   <PrintModal
 *     open={open}
 *     onClose={close}
 *     title="Purchase Order"
 *     subtitle={po.POM_NO}
 *   >
 *     <PrintLocalPO po={po} />
 *   </PrintModal>
 *
 * The header carries the title and subtitle on the left, and on the right the
 * portrait / landscape buttons, Print and Close — Print is the shared `Button`,
 * so the action reads as a label next to its icon. `document` (or a child) may
 * also be a render function that is handed the current orientation:
 *
 *   <PrintModal open={open} onClose={close}>
 *     {(orientation) => <MyDocument data={data} orientation={orientation} />}
 *   </PrintModal>
 *
 * The orientation reaches a nested `PrintCard` through context, so both copies
 * — the preview and the one the printer gets — stay in step with the switch.
 *
 * The dialog stays put and the sheet scrolls inside `.print-preview` rather
 * than the window scrolling under it. The preview scales the paper to the
 * dialog's width — down to fit, never up: the dialog itself stops growing at
 * the sheet's life-size width, so a wide window shows the page actual size
 * instead of magnifying it to fill the room. The printer copy is portalled to
 * `<body>` as `.print-printable` and shown by `@media print`, which hides the
 * app shell and this dialog and prints the document alone.
 *
 * Props: open, onClose, title, subtitle, paper, orientation,
 * onOrientationChange, children (or document as a node or a render function),
 * hidden.
 */
const PrintModal = ({
  open = false,
  onClose = null,
  title = "Print preview",
  subtitle = null,
  paper = "A4",
  orientation = "portrait",
  onOrientationChange = null,
  document: documentNode = null,
  hidden = false,
  children = null,
}) => {
  const [current, setCurrent] = useState(
    orientation === "landscape" ? "landscape" : "portrait",
  );

  // Keep the latest close callback without making the effect below depend on
  // its identity — a parent is allowed to recreate it on every render.
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // The preview shows the whole page at the width the dialog has. The sheet is
  // sized in millimetres (210mm, 297mm in landscape), so filling the preview is
  // a zoom: the room the preview has over the width the sheet already takes. It
  // is recomputed when the preview is resized — the window, the mask — and when
  // the orientation swaps the paper's width, and it is published as
  // `--print-preview-zoom` for `.print-preview .print-sheet` to consume. It
  // never goes above 1: the page is fitted, not magnified.
  const previewRef = useRef(null);
  useEffect(() => {
    const preview = previewRef.current;
    if (!open || !preview) return undefined;

    const fitToWidth = () => {
      const sheet = preview.querySelector(".print-sheet");
      if (!sheet) return;

      // Both measures are layout ones, so the dialog's own entry animation —
      // a transform — cannot skew them, and `clientWidth` leaves out the
      // scrollbar the page-long document keeps.
      const style = window.getComputedStyle(preview);
      const room =
        preview.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      // `offsetWidth` is the sheet's own width, before its zoom is applied.
      const width = sheet.offsetWidth;
      if (!(room > 0) || !(width > 0)) return;

      // Truncated, not rounded: a hair under the room beats a hair over it,
      // which would wrap the paper in a horizontal scrollbar. And capped at
      // one: the dialog stops growing at the sheet's own width (see
      // `.print-modal`), so the rest of the room is never spent on enlarging
      // the page past the size it prints at.
      const zoom = Math.min(1, Math.floor((room / width) * 1000) / 1000);
      if (zoom > 0) {
        preview.style.setProperty("--print-preview-zoom", String(zoom));
      }
    };

    fitToWidth();

    const observer = new ResizeObserver(fitToWidth);
    observer.observe(preview);
    return () => observer.disconnect();
  }, [open, current]);

  // Escape closes the preview, and the page behind it stays put while it is up.
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeRef.current?.();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const changeOrientation = (value) => {
    const next = value === "landscape" ? "landscape" : "portrait";
    if (next === current) return;

    setCurrent(next);
    onOrientationChange?.(next);
  };

  // children and `document` behave the same way: a node is rendered as it is
  // (and inherits the orientation through context), a function is handed the
  // current orientation.
  const source = documentNode ?? children;
  const rendered = typeof source === "function" ? source(current) : source;

  const dialog = (
    <div className={cx("modal-mask", "print-modal-mask", hidden && "d-none")}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : "Print preview"}
        className={cx(
          "modal",
          "print-modal",
          current === "landscape" && "is-landscape",
        )}
      >
        <div className="modal-header print-modal-header">
          <div className="modal-title-wrap">
            <div>
              <div className="modal-title">{title}</div>
              <p className="modal-subtitle">
                {subtitle ?? `${paper} · ${current === "landscape" ? "Landscape" : "Portrait"}`}
              </p>
            </div>
          </div>

          <div className="print-modal-actions">
            <SegmentedControl
              size="sm"
              options={ORIENTATION_OPTIONS}
              value={current}
              onChange={changeOrientation}
              aria-label="Print orientation"
            />

            <Button
              size="sm"
              variant="success"
              icon={<IconPrinter size={12} />}
              label="Print"
              onClick={() => window.print()}
            />

            <button
              type="button"
              className="modal-close"
              title="Close"
              aria-label="Close"
              onClick={onClose}
            >
              <IconClose size={14} />
            </button>
          </div>
        </div>

        <div className={cx("modal-body", "print-modal-body")}>
          <div className="print-preview" ref={previewRef}>
            <PrintOrientationContext.Provider value={current}>
              {rendered}
            </PrintOrientationContext.Provider>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {createPortal(dialog, document.body)}

      {/* Print-only copy — what the printer outputs, outside the dialog (whose
          fixed mask would otherwise become its containing block). */}
      {createPortal(
        <div className="print-printable" aria-hidden="true">
          <PrintOrientationContext.Provider value={current}>
            {rendered}
          </PrintOrientationContext.Provider>
        </div>,
        document.body,
      )}
    </>
  );
};

export default PrintModal;
