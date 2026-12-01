import { useLayoutEffect, useRef, useState } from "react";
import cx from "@/lib/cx";
import { IconClose, IconCompress, IconExpand, IconMinus } from "@/icons";

/** Smallest size a window can be resized to. */
const MIN_WIDTH = 280;
const MIN_HEIGHT = 180;
/** Largest size a new window opens at, and how much of the stage it fills. */
const MAX_WIDTH = 1180;
const MAX_HEIGHT = 840;
const DEFAULT_WIDTH_RATIO = 0.86;
const DEFAULT_HEIGHT_RATIO = 0.86;
/** Per-window cascade offset, so a stack is visibly staggered. */
const CASCADE_STEP = 12;

/** Clamps `value` into [min, max], tolerating a stage smaller than min. */
const clamp = (value, min, max) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * DesktopWindow — one page opened in a floating window (Desktop UI mode).
 *
 * The chrome is Windows-style: a title bar with the page icon and label, and
 * minimize / maximize-restore / close buttons in the top-right corner. The body
 * is the page itself and scrolls on its own, so long pages stay inside the
 * window. Double-clicking the title bar toggles maximize, like a real window.
 *
 * The window can be dragged by its title bar and resized from the bottom-right
 * corner (`pointer` events, so mouse, pen and touch all work). Position and
 * size are kept in this component so they survive minimize/restore: the window
 * manager keeps minimized windows mounted and hidden rather than unmounting
 * them. They are not kept across a reload.
 *
 * Position, stacking order, minimized and maximized state are owned by
 * `useDesktopWindows`; this component draws the frame and reports the buttons.
 */
const DesktopWindow = ({
  win,
  active = false,
  onFocus = null,
  onMinimize = null,
  onMaximize = null,
  onClose = null,
  children,
}) => {
  const windowRef = useRef(null);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);
  const [geometry, setGeometry] = useState(null);
  const [dragging, setDragging] = useState(false);

  // Place the window in the middle of the stage once it is mounted, offset a
  // little per window so a stack cascades instead of covering exactly.
  useLayoutEffect(() => {
    if (geometry) return;

    const stage = windowRef.current?.parentElement;
    if (!stage) return;

    const stageWidth = stage.clientWidth;
    const stageHeight = stage.clientHeight;
    if (!stageWidth || !stageHeight) return;

    // Leave a margin on every side: a window that opened edge-to-edge could
    // only be dragged a few pixels before hitting the stage bounds.
    const width = Math.max(
      MIN_WIDTH,
      Math.round(Math.min(MAX_WIDTH, stageWidth * DEFAULT_WIDTH_RATIO)),
    );
    const height = Math.max(
      MIN_HEIGHT,
      Math.round(Math.min(MAX_HEIGHT, stageHeight * DEFAULT_HEIGHT_RATIO)),
    );
    const shift = Math.min(win.shift || 0, 5) * CASCADE_STEP;

    setGeometry({
      width,
      height,
      x: clamp(
        Math.round((stageWidth - width) / 2) + shift,
        0,
        stageWidth - width,
      ),
      y: clamp(
        Math.round((stageHeight - height) / 2) + shift,
        0,
        stageHeight - height,
      ),
    });
  }, [geometry, win.shift]);

  // If the shell changes size (window resize, sidebar collapse, browser zoom),
  // pull a window back inside the stage instead of leaving it out of reach.
  useLayoutEffect(() => {
    const stage = windowRef.current?.parentElement;
    if (!stage) return undefined;

    const fitToStage = () => {
      if (!stage.clientWidth || !stage.clientHeight) return;

      setGeometry((current) => {
        if (!current) return current;

        const width = Math.min(current.width, stage.clientWidth);
        const height = Math.min(current.height, stage.clientHeight);
        const x = clamp(current.x, 0, stage.clientWidth - width);
        const y = clamp(current.y, 0, stage.clientHeight - height);

        if (
          width === current.width &&
          height === current.height &&
          x === current.x &&
          y === current.y
        ) {
          return current;
        }

        return { width, height, x, y };
      });
    };

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(fitToStage)
        : null;

    observer?.observe(stage);
    window.addEventListener("resize", fitToStage);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", fitToStage);
    };
  }, []);

  const handleTitleBarDoubleClick = (event) => {
    // Double-clicks on the window buttons must not also maximize the window.
    if (event.target.closest(".desktop-window-controls")) return;
    onMaximize?.(win.id);
  };

  /* ------------------------------------------------------------- dragging -- */

  const handleTitlePointerDown = (event) => {
    if (win.maximized || event.button !== 0) return;
    if (event.target.closest(".desktop-window-controls")) return;

    const el = windowRef.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;

    const rect = el.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };

    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleTitlePointerMove = (event) => {
    const drag = dragRef.current;
    const stage = windowRef.current?.parentElement;
    if (!drag || drag.pointerId !== event.pointerId || !stage) return;

    const stageRect = stage.getBoundingClientRect();
    const x = clamp(
      event.clientX - stageRect.left - drag.offsetX,
      0,
      stage.clientWidth - drag.width,
    );
    const y = clamp(
      event.clientY - stageRect.top - drag.offsetY,
      0,
      stage.clientHeight - drag.height,
    );

    setGeometry((current) => (current ? { ...current, x, y } : current));
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag) return;

    dragRef.current = null;
    setDragging(false);

    if (
      event?.pointerId === drag.pointerId &&
      event.currentTarget.hasPointerCapture?.(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  /* ------------------------------------------------------------- resizing -- */

  const handleResizePointerDown = (event) => {
    if (win.maximized || event.button !== 0) return;

    const el = windowRef.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;

    const rect = el.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();

    resizeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      width: rect.width,
      height: rect.height,
      left: rect.left - stageRect.left,
      top: rect.top - stageRect.top,
    };

    event.stopPropagation();
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleResizePointerMove = (event) => {
    const resize = resizeRef.current;
    const stage = windowRef.current?.parentElement;
    if (!resize || resize.pointerId !== event.pointerId || !stage) return;

    const maxWidth = Math.max(MIN_WIDTH, stage.clientWidth - resize.left);
    const maxHeight = Math.max(MIN_HEIGHT, stage.clientHeight - resize.top);
    const width = clamp(
      resize.width + (event.clientX - resize.startX),
      MIN_WIDTH,
      maxWidth,
    );
    const height = clamp(
      resize.height + (event.clientY - resize.startY),
      MIN_HEIGHT,
      maxHeight,
    );

    setGeometry((current) => (current ? { ...current, width, height } : current));
  };

  const endResize = (event) => {
    const resize = resizeRef.current;
    if (!resize) return;

    resizeRef.current = null;

    if (
      event?.pointerId === resize.pointerId &&
      event.currentTarget.hasPointerCapture?.(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  /* ---------------------------------------------------------------- render -- */

  const style = win.maximized
    ? { zIndex: win.z }
    : geometry
      ? {
          zIndex: win.z,
          left: geometry.x,
          top: geometry.y,
          width: geometry.width,
          height: geometry.height,
        }
      : // Not measured yet — keep it invisible for the one frame before the
        // layout effect places it.
        { zIndex: win.z, visibility: "hidden" };

  return (
    <section
      ref={windowRef}
      role="dialog"
      aria-label={win.label}
      hidden={win.minimized}
      className={cx(
        "desktop-window",
        active && "is-active",
        win.maximized && "is-maximized",
        dragging && "is-dragging",
      )}
      style={style}
      onMouseDown={() => onFocus?.(win.id)}
    >
      <header
        className="desktop-window-titlebar"
        onDoubleClick={handleTitleBarDoubleClick}
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {win.icon && <span className="desktop-window-icon">{win.icon}</span>}
        <span className="desktop-window-title">{win.label}</span>

        <div className="desktop-window-controls">
          <button
            type="button"
            className="desktop-window-btn desktop-window-btn-minimize"
            aria-label={`Minimize ${win.label}`}
            title="Minimize"
            onClick={() => onMinimize?.(win.id)}
          >
            <IconMinus size={14} />
          </button>

          <button
            type="button"
            className="desktop-window-btn desktop-window-btn-maximize"
            aria-label={
              win.maximized ? `Restore ${win.label}` : `Maximize ${win.label}`
            }
            aria-pressed={win.maximized}
            title={win.maximized ? "Restore" : "Maximize"}
            onClick={() => onMaximize?.(win.id)}
          >
            {win.maximized ? (
              <IconCompress size={13} />
            ) : (
              <IconExpand size={13} />
            )}
          </button>

          <button
            type="button"
            className="desktop-window-btn desktop-window-btn-close"
            aria-label={`Close ${win.label}`}
            title="Close"
            onClick={() => onClose?.(win.id)}
          >
            <IconClose size={14} />
          </button>
        </div>
      </header>

      <div className="desktop-window-body">{children}</div>

      {!win.maximized && (
        <span
          className="desktop-window-resize-handle"
          aria-hidden="true"
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={endResize}
          onPointerCancel={endResize}
        />
      )}
    </section>
  );
};

export default DesktopWindow;
