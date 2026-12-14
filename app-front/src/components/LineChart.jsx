import { useId } from 'react';
import { CHART_COLORS, formatNumber } from '@/components/chartUtils.js';

/**
 * Line chart with an optional soft area under the line.
 *
 *   <LineChart data={[{ label: 'Jan', value: 120 }, { label: 'Feb', value: 180 }]} />
 *
 * The width follows the container; `height` is in pixels. `area={false}`
 * shows only the line. Labels are printed under the chart, one per point.
 */
export default function LineChart({
  data = [],
  height = 170,
  color = CHART_COLORS[0],
  area = true,
  showDots = true,
  formatValue = formatNumber,
  className = '',
}) {
  const gradientId = `line-fill-${useId().replace(/:/g, '')}`;
  const width = 600;
  const padX = 8;
  const padY = 10;

  if (!data.length) {
    return <p className="chart-empty">No data</p>;
  }

  const values = data.map((item) => Number(item.value) || 0);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const span = max - min || 1;

  const point = (index, value) => {
    const x = data.length === 1 ? width / 2 : padX + (index * (width - padX * 2)) / (data.length - 1);
    const y = height - padY - ((value - min) / span) * (height - padY * 2);
    return [x, y];
  };

  const points = values.map((value, index) => point(index, value));

  // One point has no line, so draw a flat line at its value.
  const line =
    points.length === 1
      ? `M ${padX} ${points[0][1]} L ${width - padX} ${points[0][1]}`
      : points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const areaPath =
    points.length === 1
      ? `${line} L ${width - padX} ${height} L ${padX} ${height} Z`
      : `${line} L ${points[points.length - 1][0]} ${height} L ${points[0][0]} ${height} Z`;

  return (
    <div className={`line-chart ${className}`.trim()}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        height={height}
        preserveAspectRatio="none"
        role="img"
        aria-label={data.map((item) => `${item.label}: ${formatValue(item.value)}`).join(', ')}
      >
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1="0"
            x2={width}
            y1={padY + ratio * (height - padY * 2)}
            y2={padY + ratio * (height - padY * 2)}
            stroke="var(--border)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {area && (
          <>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill={`url(#${gradientId})`} />
          </>
        )}

        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {showDots &&
          points.map(([x, y], index) => (
            <circle key={data[index].label} cx={x} cy={y} r="3" fill={color}>
              <title>{`${data[index].label}: ${formatValue(values[index])}`}</title>
            </circle>
          ))}
      </svg>

      <div className="line-labels">
        {data.map((item) => (
          <span key={item.label}>{item.label}</span>
        ))}
      </div>
    </div>
  );
}
