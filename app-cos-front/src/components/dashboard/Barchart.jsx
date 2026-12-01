import cx from "@/lib/cx";
import { axisTicks, formatCompact, niceMax } from "./chartUtils";

const VIEW_WIDTH = 640;

/**
 * BarChart — dependency-free SVG column chart for dashboards.
 *
 *   <BarChart
 *     data={[
 *       { label: "Jan", value: 120 },
 *       { label: "Feb", value: 180 },
 *       { label: "Mar", value: 90, variant: "warning" },
 *     ]}
 *     variant="primary"
 *     showValues
 *   />
 *
 * Each item is `{ label, value, variant? }`; per-item `variant` recolours a
 * single bar. Colours come from the shared tokens (`chart-series-*` in
 * App.css), so the chart follows the theme.
 * Props: data, height, variant, formatValue, showValues, ariaLabel, hidden,
 * className.
 */
const BarChart = ({
  data = [],
  height = 240,
  variant = "primary",
  formatValue = formatCompact,
  showValues = false,
  ariaLabel = "Bar chart",
  hidden = false,
  className = null,
  ...rest
}) => {
  const chart = { w: VIEW_WIDTH, h: height, top: 18, right: 12, bottom: 30, left: 46 };
  const plotW = chart.w - chart.left - chart.right;
  const plotH = chart.h - chart.top - chart.bottom;

  const values = data.map((item) => Number(item.value) || 0);
  const max = niceMax(Math.max(0, ...values));
  const ticks = axisTicks(max, 4);
  const slot = data.length > 0 ? plotW / data.length : plotW;
  const barWidth = Math.max(8, Math.min(56, slot * 0.56));

  const yAt = (value) => chart.top + plotH - (value / max) * plotH;

  if (data.length === 0) {
    return (
      <div className={cx("chart", className, hidden && "d-none")} {...rest}>
        <p className="text-muted">No data</p>
      </div>
    );
  }

  return (
    <div className={cx("chart", className, hidden && "d-none")} {...rest}>
      <svg
        viewBox={`0 0 ${chart.w} ${chart.h}`}
        className="chart-svg"
        role="img"
        aria-label={ariaLabel}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={chart.left}
              x2={chart.w - chart.right}
              y1={yAt(tick)}
              y2={yAt(tick)}
              className="chart-grid-line"
            />
            <text
              x={chart.left - 8}
              y={yAt(tick) + 4}
              textAnchor="end"
              className="chart-axis-label"
            >
              {formatValue(tick)}
            </text>
          </g>
        ))}

        {data.map((item, index) => {
          const value = values[index];
          const barVariant = item.variant || variant;
          const barHeight = Math.max(value > 0 ? 2 : 0, (value / max) * plotH);
          const x = chart.left + slot * index + (slot - barWidth) / 2;
          const y = chart.top + plotH - barHeight;

          return (
            <g
              key={item.label ?? index}
              className={cx("chart-series", `chart-series-${barVariant}`)}
            >
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                className="chart-bar"
              >
                <title>{`${item.label}: ${formatValue(value)}`}</title>
              </rect>

              {showValues && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className="chart-value-label"
                >
                  {formatValue(value)}
                </text>
              )}

              <text
                x={chart.left + slot * index + slot / 2}
                y={chart.h - 10}
                textAnchor="middle"
                className="chart-axis-label"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default BarChart;
