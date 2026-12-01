import { Children, useCallback, useEffect, useState } from "react";
import cx from "../lib/cx";

/**
 * Carousel — slide viewer for a small set of panels.
 *
 *   <Carousel interval={4000}>
 *     <div>Slide one</div>
 *     <div>Slide two</div>
 *   </Carousel>
 *
 * Props: children (one slide each), index, defaultIndex, onIndexChange,
 * interval (0 disables autoplay), loop, showArrows, showIndicators, labels,
 * hidden, className.
 */
const Carousel = ({
  children = null,
  index = null,
  defaultIndex = 0,
  onIndexChange = null,
  interval = 0,
  loop = true,
  showArrows = true,
  showIndicators = true,
  hidden = false,
  className = null,
}) => {
  const slides = Children.toArray(children).filter(Boolean);
  const total = slides.length;
  const controlled = typeof index === "number";
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const [paused, setPaused] = useState(false);
  const activeIndex = controlled ? index : internalIndex;

  const goTo = useCallback(
    (nextIndex) => {
      if (total === 0) return;
      let next = nextIndex;
      if (loop) next = (next + total) % total;
      else next = Math.min(Math.max(next, 0), total - 1);

      if (!controlled) setInternalIndex(next);
      onIndexChange?.(next);
    },
    [controlled, loop, onIndexChange, total],
  );

  useEffect(() => {
    if (!interval || total < 2 || paused) return undefined;
    const timer = window.setInterval(() => goTo(activeIndex + 1), interval);
    return () => window.clearInterval(timer);
  }, [activeIndex, goTo, interval, paused, total]);

  if (total === 0) return null;

  return (
    <div
      className={cx("carousel", className, hidden && "d-none")}
      // Autoplay pauses while the pointer is over the carousel.
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="carousel-viewport">
        <div
          className="carousel-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slideIndex}
              className="carousel-slide"
              aria-hidden={slideIndex !== activeIndex}
              inert={slideIndex !== activeIndex || undefined}
            >
              {slide}
            </div>
          ))}
        </div>

        {showArrows && total > 1 && (
          <>
            <button
              type="button"
              className="carousel-arrow carousel-arrow-prev"
              aria-label="Previous slide"
              onClick={() => goTo(activeIndex - 1)}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path
                  d="M10 3L5 8l5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="carousel-arrow carousel-arrow-next"
              aria-label="Next slide"
              onClick={() => goTo(activeIndex + 1)}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path
                  d="M6 3l5 5-5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </>
        )}
      </div>

      {showIndicators && total > 1 && (
        <div className="carousel-dots" role="tablist" aria-label="Slides">
          {slides.map((_, dotIndex) => (
            <button
              key={dotIndex}
              type="button"
              role="tab"
              className={cx("carousel-dot", dotIndex === activeIndex && "is-active")}
              aria-label={`Go to slide ${dotIndex + 1}`}
              aria-selected={dotIndex === activeIndex}
              onClick={() => goTo(dotIndex)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;
