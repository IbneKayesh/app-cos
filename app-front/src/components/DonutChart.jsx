import {
  CHART_COLORS,
  formatNumber,
  segmentPath,
  toSegments,
} from '@/components/chartUtils.js';

/**
 * Donut chart with a value in the middle. Built on the same helpers as PieChart.
 *
 *   <DonutChart data={loanTypes} centerLabel="Total loan" />
 *
 * `centerLabel` and `centerValue` set the middle text. When `centerValue` is
 * not given, the sum of the data is shown.
 */
export default function DonutChart({
  data = [],
  size = 200,
  colors = CHART_COLORS,
  showLegend = true,
  centerLabel = 'Total',
  centerValue,
  formatValue = formatNumber,
  className = '',
}) {
  const { segments, total } = toSegments(data, colors);
  const middle = centerValue ?? formatValue(total);

  if (!segments.length) {
    return <p className="chart-empty">No data</p>;
  }

  return (
    <div className={`chart ${className}`.trim()}>
      <div className="chart-donut">
        <svg
          className="chart-svg"
          viewBox="0 0 100 100"
          width={size}
          height={size}
          role="img"
          aria-label={segments.map((item) => `${item.label}: ${formatValue(item.value)}`).join(', ')}
        >
          {segments.length === 1 && segments[0].total ? (
            <circle
              cx="50"
              cy="50"
              r="39"
              fill="none"
              stroke={segments[0].color}
              strokeWidth="18"
            />
          ) : (
            segments.map((item) => (
              <path
                key={item.label}
                d={segmentPath(50, 50, 48, 30, item.start, item.end)}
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

        <div className="chart-donut-center">
          <small>{centerLabel}</small>
          <strong>{middle}</strong>
        </div>
      </div>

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
