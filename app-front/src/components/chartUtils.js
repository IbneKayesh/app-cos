/** Shared helpers for the chart components. */

export const CHART_COLORS = [
  '#0f766e',
  '#1d4ed8',
  '#a9680a',
  '#6d28d9',
  '#b42318',
  '#0891b2',
  '#65a30d',
  '#db2777',
];

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

/** 12500 -> "12.5k", 1200000 -> "1.2m" */
export function compactNumber(value) {
  const number = Number(value) || 0;
  if (Math.abs(number) >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}m`;
  if (Math.abs(number) >= 1_000) return `${(number / 1_000).toFixed(1)}k`;
  return String(number);
}

/** Point on a circle. 0 degrees is at the top, clockwise. */
export function polar(cx, cy, radius, angle) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

/** SVG path for a pie (inner 0) or donut slice. Angles in degrees. */
export function segmentPath(cx, cy, outer, inner, start, end) {
  const span = end - start;
  if (span <= 0) return '';
  const large = span > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, outer, start);
  const [x2, y2] = polar(cx, cy, outer, end);

  if (!inner) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} Z`;
  }

  const [x3, y3] = polar(cx, cy, inner, end);
  const [x4, y4] = polar(cx, cy, inner, start);
  return [
    `M ${x1} ${y1}`,
    `A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ');
}

/** Adds value, percent, color and start/end angle to each data row. */
export function toSegments(data, colors) {
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  let angle = 0;

  const segments = data.map((item, index) => {
    const value = Number(item.value) || 0;
    const percent = total ? (value / total) * 100 : 0;
    const start = angle;
    angle += (percent / 100) * 360;
    return {
      ...item,
      value,
      percent,
      start,
      end: angle,
      color: item.color || colors[index % colors.length],
      total: percent >= 99.999,
    };
  });

  return { segments, total };
}
