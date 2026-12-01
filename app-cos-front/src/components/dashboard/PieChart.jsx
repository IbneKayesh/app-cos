import cx from "@/lib/cx";
import { slicePath } from "./chartUtils";

const SIZE = 220;

const percent = (value, total) => (total > 0 ? Math.round((value / total) * 1000) / 10 : 0);

/**
 * PieChart — dependency-free SVG pie / donut with a legend.
 *
 *   <PieChart
 *     data={[
 *       { label: "Grocery", value: 42, variant: "primary" },
 *       { label: "Dairy", value: 18, variant: "info" },
 *     ]}
 *     donut
 *     centerValue="128k"
 *     centerLabel="Total spend"
 *   />
 *
 * Items are `{ label, value, variant? }`. Slice colours come from the shared
 * tokens (`chart-series-*`), so the chart follows the theme.
 * Props: data, size, donut, thickness, centerValue, centerLabel, formatValue,
 * ariaLabel, hidden, className.
 */
const PieChart = ({
  data = [],
  size = SIZE,
  donut = true,
  thickness = 34,
  centerValue = null,
  centerLabel = null,
  formatValue = (value) => Number(value || 0).toLocaleString(),
  ariaLabel = "Pie chart",
  hidden = false,
  className = null,
  ...rest
}) => {
  const items = data
    .map((item) => ({ ...item, value: Number(item.value) || 0 }))
    .filter((item) => item.value > 0);
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (items.length === 0 || total <= 0) {
    return (
      <div className={cx("chart", className, hidden && "d-none")} {...rest}>
        <p className="text-muted">No data</p>
      </div>
    );
  }

  const cx0 = size / 2;
  const cy0 = size / 2;
  const outer = size / 2 - 2;
  const inner = donut ? Math.max(0, outer - thickness) : 0;

  // Cumulative angles computed purely (no running mutation during render).
  const sweeps = items.map((item) => (item.value / total) * 360);
  const slices = items.map((item, index) => {
    const start = sweeps.slice(0, index).reduce((sum, sweep) => sum + sweep, 0);
    const sweep = sweeps[index];
    return { ...item, start, end: start + sweep, sweep };
  });

  // A single slice is a full ring — arcs can't express 360°, so draw a circle.
  const fullCircle = slices.length === 1;

  return (
    <div className={cx("chart", "chart-pie", className, hidden && "d-none")} {...rest}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="chart-svg chart-svg-pie"
        role="img"
        aria-label={ariaLabel}
      >
        {fullCircle ? (
          <g className={cx("chart-series", `chart-series-${slices[0].variant || "primary"}`)}>
            {inner > 0 ? (
              // Donut with one category: an arc can't span 360°, so draw a
              // stroked circle whose stroke width is the ring thickness.
              <circle
                cx={cx0}
                cy={cy0}
                r={(outer + inner) / 2}
                fill="none"
                strokeWidth={thickness}
                className="chart-slice-ring"
              />
            ) : (
              <circle cx={cx0} cy={cy0} r={outer} className="chart-slice" />
            )}
          </g>
        ) : (
          slices.map((slice) => (
            <g
              key={slice.label}
              className={cx("chart-series", `chart-series-${slice.variant || "primary"}`)}
            >
              <path
                d={slicePath(cx0, cy0, outer, inner, slice.start, slice.end)}
                fillRule="evenodd"
                className="chart-slice"
              >
                <title>{`${slice.label}: ${formatValue(slice.value)} (${percent(slice.value, total)}%)`}</title>
              </path>
            </g>
          ))
        )}

        {(centerValue || centerLabel) && donut && (
          <g className="chart-center">
            {centerValue && (
              <text x={cx0} y={cy0 - (centerLabel ? 2 : -6)} textAnchor="middle" className="chart-center-value">
                {centerValue}
              </text>
            )}
            {centerLabel && (
              <text x={cx0} y={cy0 + 16} textAnchor="middle" className="chart-center-text">
                {centerLabel}
              </text>
            )}
          </g>
        )}
      </svg>

      <ul className="chart-legend chart-legend-col">
        {slices.map((slice) => (
          <li
            key={slice.label}
            className={cx("chart-legend-item", `chart-series-${slice.variant || "primary"}`)}
          >
            <span className="chart-legend-swatch" aria-hidden="true" />
            <span className="chart-legend-label">{slice.label}</span>
            <span className="chart-legend-value">{percent(slice.value, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PieChart;
