import { CHART_COLORS, formatNumber } from '@/components/chartUtils.js';

/**
 * Vertical bar chart made with divs, so it fits the container width.
 *
 *   <BarChart data={[{ label: 'Jan', value: 1200 }, { label: 'Feb', value: 900 }]} />
 *
 * `height` is the bar area height in pixels. Values are printed above each bar.
 */
export default function BarChart({
  data = [],
  height = 160,
  colors = CHART_COLORS,
  formatValue = formatNumber,
  className = '',
}) {
  const max = Math.max(...data.map((item) => Math.max(Number(item.value) || 0, 0)), 0);

  if (!data.length) {
    return <p className="chart-empty">No data</p>;
  }

  // All zero or below zero: a bar row tells the user nothing.
  if (max === 0) {
    return <p className="chart-empty">No values to show yet</p>;
  }

  return (
    <div className={`bar-chart ${className}`.trim()}>
      {data.map((item, index) => {
        const raw = Number(item.value) || 0;
        // Negative values have no room below the baseline, so they stay flat.
        const value = Math.max(raw, 0);
        const percent = (value / max) * 100;

        return (
          <div className="bar-col" key={item.label}>
            <span className="bar-value">{formatValue(value)}</span>
            <div className="bar-track" style={{ height }}>
              <div
                className="bar-fill"
                style={{
                  height: `${Math.max(percent, value ? 2 : 0)}%`,
                  background: item.color || colors[index % colors.length],
                }}
                title={`${item.label}: ${formatValue(value)}`}
              />
            </div>
            <span className="bar-label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}
