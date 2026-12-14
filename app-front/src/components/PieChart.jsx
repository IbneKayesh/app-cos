import {
  CHART_COLORS,
  formatNumber,
  segmentPath,
  toSegments,
} from '@/components/chartUtils.js';

/**
 * Pie chart drawn with SVG. No chart library needed.
 *
 *   <PieChart data={[{ label: 'Savings', value: 400 }, { label: 'Loan', value: 250 }]} />
 *
 * Each row may set its own `color`. Set `showLegend={false}` to hide the list.
 */
export default function PieChart({
  data = [],
  size = 200,
  colors = CHART_COLORS,
  showLegend = true,
  formatValue = formatNumber,
  className = '',
}) {
  const { segments, total } = toSegments(data, colors);

  if (!segments.length) {
    return <p className="chart-empty">No data</p>;
  }

  return (
    <div className={`chart ${className}`.trim()}>
      <svg
        className="chart-svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        role="img"
        aria-label={segments.map((item) => `${item.label}: ${formatValue(item.value)}`).join(', ')}
      >
        {segments.length === 1 && segments[0].total ? (
          <circle cx="50" cy="50" r="48" fill={segments[0].color} />
        ) : (
          segments.map((item) => (
            <path
              key={item.label}
              d={segmentPath(50, 50, 48, 0, item.start, item.end)}
              fill={item.color}
              stroke="var(--surface)"
              strokeWidth="0.6"
            >
              <title>
                {`${item.label}: ${formatValue(item.value)} (${item.percent.toFixed(1)}%)`}
              </title>
            </path>
          ))
        )}
      </svg>

      {showLegend && (
        <ul className="chart-legend">
          {segments.map((item) => (
            <li key={item.label}>
              <span className="chart-dot" style={{ background: item.color }} />
              <span className="chart-legend-label">{item.label}</span>
              <span className="chart-legend-value">
                {formatValue(item.value)}
                {total > 0 && <em>{item.percent.toFixed(1)}%</em>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
