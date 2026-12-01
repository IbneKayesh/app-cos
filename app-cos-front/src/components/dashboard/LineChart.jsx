import cx from "@/lib/cx";
import { axisTicks, formatCompact, niceMax } from "./chartUtils";

const VIEW_WIDTH = 640;

/**
 * LineChart — dependency-free SVG line chart (single or multi series).
 *
 *   <LineChart
 *     labels={["Jan", "Feb", "Mar"]}
 *     series={[
 *       { name: "Purchase value", variant: "primary", values: [12, 18, 9] },
 *       { name: "Received", variant: "success", values: [8, 14, 11] },
 *     ]}
 *     area
 *   />
 *
 * `series` items are `{ name, variant?, values: number[] }` and share the
 * `labels` array. Pass `area` to fill under a single series. Colours come from
 * the shared tokens (`chart-series-*`), so the chart follows the theme.
 * Props: labels, series, height, area, formatValue, showDots, ariaLabel, hidden,
 * className.
 */
const LineChart = ({
  labels = [],
  series = [],
  height = 240,
  area = false,
  formatValue = formatCompact,
  showDots = true,
  ariaLabel = "Line chart",
  hidden = false,
  className = null,
  ...rest
}) => {
  const chart = { w: VIEW_WIDTH, h: height, top: 18, right: 14, bottom: 30, left: 46 };
  const plotW = chart.w - chart.left - chart.right;
  const plotH = chart.h - chart.top - chart.bottom;

  const allValues = series.flatMap((line) =>
    (line.values || []).map((value) => Number(value) || 0),
  );
  const max = niceMax(Math.max(0, ...allValues));
  const ticks = axisTicks(max, 4);
  const count = labels.length;

  const xAt = (index) =>
    count <= 1 ? chart.left + plotW / 2 : chart.left + (plotW * index) / (count - 1);
  const yAt = (value) => chart.top + plotH - ((Number(value) || 0) / max) * plotH;

  if (series.length === 0 || count === 0) {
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

        {labels.map((label, index) => (
          <text
            key={label ?? index}
            x={xAt(index)}
            y={chart.h - 10}
            textAnchor="middle"
            className="chart-axis-label"
          >
            {label}
          </text>
        ))}

        {series.map((line, lineIndex) => {
          const lineVariant = line.variant || "primary";
          const points = (line.values || []).map((value, index) => [xAt(index), yAt(value)]);
          const path = points
            .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
            .join(" ");
          const areaPath =
            points.length > 0
              ? `${path} L ${points[points.length - 1][0]} ${chart.top + plotH} ` +
                `L ${points[0][0]} ${chart.top + plotH} Z`
              : "";

          return (
            <g
              key={line.name ?? lineIndex}
              className={cx("chart-series", `chart-series-${lineVariant}`)}
            >
              {area && <path d={areaPath} className="chart-area" />}

              <path d={path} className="chart-line">
                <title>{line.name}</title>
              </path>

              {showDots &&
                points.map(([x, y], index) => (
                  <circle key={index} cx={x} cy={y} r={3.5} className="chart-dot" />
                ))}
            </g>
          );
        })}
      </svg>

      {series.length > 1 && (
        <ul className="chart-legend">
          {series.map((line, index) => (
            <li
              key={line.name ?? index}
              className={cx("chart-legend-item", `chart-series-${line.variant || "primary"}`)}
            >
              <span className="chart-legend-swatch" aria-hidden="true" />
              {line.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LineChart;
