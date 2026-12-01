/**
 * Small, dependency-free helpers shared by the SVG dashboard charts.
 * Everything here is pure, so charts stay easy to test and reason about.
 */

/** Rounds a maximum up to a friendly grid value (1 / 2 / 5 × 10^n). */
export const niceMax = (value) => {
  const max = Number(value) || 0;
  if (max <= 0) return 1;

  const exponent = Math.floor(Math.log10(max));
  const base = 10 ** exponent;
  const normalized = max / base;
  const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return step * base;
};

/** "1,250" / "12.5k" / "3.4M" — compact axis + label formatting. */
export const formatCompact = (value) => {
  const number = Number(value) || 0;
  const abs = Math.abs(number);

  if (abs >= 1_000_000) return `${trimZero(number / 1_000_000)}M`;
  if (abs >= 1_000) return `${trimZero(number / 1_000)}k`;
  return number.toLocaleString(undefined, { maximumFractionDigits: 0 });
};

const trimZero = (value) =>
  value.toFixed(1).replace(/\.0$/, "");

/** Evenly spaced tick values from 0 to `max` (inclusive). */
export const axisTicks = (max, count = 4) =>
  Array.from({ length: count + 1 }, (_, index) => (max / count) * index);

/** Polar -> cartesian for pie slices (0° = 12 o'clock, clockwise). */
export const polarPoint = (cx, cy, radius, angleDeg) => {
  const angle = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
};

/**
 * SVG path for a pie/donut slice. `inner <= 0` draws a full wedge from the
 * centre; otherwise a ring segment.
 */
export const slicePath = (cx, cy, outer, inner, startAngle, endAngle) => {
  const large = endAngle - startAngle > 180 ? 1 : 0;
  const [x1, y1] = polarPoint(cx, cy, outer, startAngle);
  const [x2, y2] = polarPoint(cx, cy, outer, endAngle);

  if (inner <= 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} Z`;
  }

  const [x3, y3] = polarPoint(cx, cy, inner, endAngle);
  const [x4, y4] = polarPoint(cx, cy, inner, startAngle);

  return (
    `M ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} ` +
    `L ${x3} ${y3} A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4} Z`
  );
};

export default niceMax;
