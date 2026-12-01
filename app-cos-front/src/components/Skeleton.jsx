import cx from "../lib/cx";

/**
 * Skeleton — loading placeholder.
 *
 *   <Skeleton variant="text" count={3} />
 *   <Skeleton variant="circle" width={40} height={40} />
 *
 * Props: variant (rect|text|circle), width, height, count, hidden, className.
 */
const Skeleton = ({
  variant = "rect",
  width = null,
  height = null,
  count = 1,
  hidden = false,
  className = null,
}) => {
  const items = Array.from({ length: Math.max(1, count) });

  return (
    <>
      {items.map((_, index) => (
        <div
          key={index}
          className={cx(
            "skeleton",
            `skeleton-${variant}`,
            className,
            hidden && "d-none",
          )}
          style={{
            width: width ?? undefined,
            height: height ?? undefined,
          }}
          aria-hidden="true"
        />
      ))}
    </>
  );
};

export default Skeleton;
