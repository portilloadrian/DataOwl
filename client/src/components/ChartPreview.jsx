import { useState } from "react";

// Shortens long labels so they fit better in the chart.
function shortLabel(value) {
  return String(value).length > 12
    ? `${String(value).slice(0, 11)}…`
    : String(value);
}

// Prepares the dataset by selecting compatible labels and numeric values.
// Keeps only the first 24 valid rows.
function compatiblePoints(rows, xColumn, yColumn) {
  return rows
    .map((row) => ({
      label: row[xColumn],
      value: Number(row[yColumn]),
    }))
    .filter(
      (point) =>
        point.label !== "" && Number.isFinite(point.value)
    )
    .slice(0, 24);
}

// Displays chart data in a table format.
function TableChart({ points }) {
  return (
    <div className="chart-data-table">
      <table>
        <thead>
          <tr>
            <th>Label</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point, index) => (
            <tr key={`${point.label}-${index}`}>
              <td>{point.label}</td>
              <td>{point.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Creates a pie chart using the positive numeric values.
function PieChart({ points }) {
  // Remove negative and zero values and keep up to 8 points.
  const positive = points
    .map((point) => ({
      ...point,
      value: Math.max(point.value, 0),
    }))
    .filter((point) => point.value > 0)
    .slice(0, 8);

  // Calculate the total value for the pie chart.
  const total = positive.reduce(
    (sum, point) => sum + point.value,
    0
  );

  let offset = 0;

  // Colors used for the pie chart sections.
  const colors = [
    "#E8755F",
    "#6F8FA3",
    "#D6A64F",
    "#8AB7A2",
    "#A985B8",
    "#D18C5E",
    "#5E9CA8",
    "#B7A15A",
  ];

  // Show a message if there are no positive values.
  if (!total) {
    return (
      <div className="chart-preview-empty">
        Pie charts need positive numeric values.
      </div>
    );
  }

  // Calculate the percentage of each section in the pie chart.
  const stops = positive
    .map((point, index) => {
      const start = offset;
      offset += (point.value / total) * 100;
      return `${colors[index % colors.length]} ${start}% ${offset}%`;
    })
    .join(", ");

  return (
    <div className="pie-chart-layout">

      {/* Displays the pie chart using a conic gradient. */}
      <div
        className="pie-chart"
        style={{ background: `conic-gradient(${stops})` }}
        aria-label="Pie chart"
        role="img"
      ></div>

      {/* Displays the labels and values for each pie chart section. */}
      <ul className="pie-legend">
        {positive.map((point, index) => (
          <li key={`${point.label}-${index}`}>
            <i style={{ background: colors[index % colors.length] }}></i>
            <span>{point.label}</span>
            <strong>{point.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Displays the chart preview based on the selected chart type and dataset.
export function ChartPreview({
  rows,
  xColumn,
  yColumn,
  title,
  highlightedValue,
  chartType = "bar",
}) {
  // Tracks which chart bar the user is hovering over or focusing on.
  const [focusedLabel, setFocusedLabel] = useState(null);

  // Prepare the data for the chart.
  const points = compatiblePoints(rows, xColumn, yColumn);

  // Show a message if no compatible data is available.
  if (!points.length) {
    return (
      <div className="chart-preview-empty">
        Choose compatible columns to preview this visualization.
      </div>
    );
  }

  // Display a table if the selected chart type is table.
  if (chartType === "table") {
    return (
      <div className="chart-preview">
        <strong>{title || "Table preview"}</strong>
        <TableChart points={points} />
      </div>
    );
  }

  // Display a pie chart if the selected chart type is pie.
  if (chartType === "pie") {
    return (
      <div className="chart-preview">
        <strong>{title || "Pie chart preview"}</strong>
        <PieChart points={points} />
      </div>
    );
  }

  // Find the minimum and maximum values to calculate bar heights.
  const min = Math.min(...points.map((point) => point.value), 0);
  const max = Math.max(...points.map((point) => point.value), 0);
  const range = max - min || 1;

  // Calculate the position of the zero line.
  const zeroY = 18 + ((max / range) * 120);

  // Calculate the width of each bar.
  const barWidth = 260 / points.length;

  // Determine which bar should be highlighted.
  const activeLabel = focusedLabel ?? highlightedValue;

  return (
    <div className="chart-preview">
      <strong>{title || "Bar chart preview"}</strong>

      {/* Chart area containing the bars and labels. */}
      <div className="chart-preview-canvas">

        {/* SVG is used to draw the bar chart. */}
        <svg
          viewBox="0 0 320 180"
          role="img"
          aria-label={title || "Bar chart preview"}
        >
          {/* Horizontal line showing the zero value. */}
          <line
            x1="30"
            y1={zeroY}
            x2="310"
            y2={zeroY}
            stroke="currentColor"
            opacity=".35"
          />

          {/* Create a bar for each data point. */}
          {points.map((point, index) => {
            // Calculate the bar height and position.
            const height = Math.max(
              (Math.abs(point.value) / range) * 120,
              2
            );

            const x = 35 + index * barWidth;
            const y = point.value >= 0 ? zeroY - height : zeroY;

            // Check if this bar is currently highlighted.
            const active = activeLabel === String(point.label);

            return (
              <g key={`${point.label}-${index}`}>
                {/* Draw the bar and handle hover and keyboard focus. */}
                <rect
                  className={`chart-bar-rect${active ? " is-highlighted" : ""}`}
                  tabIndex="0"
                  role="img"
                  aria-label={`${point.label}: ${point.value}`}
                  onMouseEnter={() => setFocusedLabel(String(point.label))}
                  onMouseLeave={() => setFocusedLabel(null)}
                  onFocus={() => setFocusedLabel(String(point.label))}
                  onBlur={() => setFocusedLabel(null)}
                  x={x}
                  y={y}
                  width={Math.max(barWidth - 5, 4)}
                  height={height}
                  rx="2"
                  fill="var(--primary-color)"
                />

                {/* Display the label below each bar. */}
                <text
                  x={x + Math.max(barWidth - 5, 4) / 2}
                  y="145"
                  textAnchor="end"
                  fontSize="9"
                  fill="currentColor"
                  transform={`rotate(-90 ${x + Math.max(barWidth - 5, 4) / 2} 145)`}
                >
                  {String(point.label)}
                </text>

                {/* Display the value above the highlighted bar. */}
                {active && (
                  <text
                    x={x + Math.max(barWidth - 5, 4) / 2}
                    y={Math.max(y - 5, 10)}
                    textAnchor="middle"
                    fontSize="9"
                    fill="currentColor"
                  >
                    {point.value}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Show the tooltip for the currently focused or hovered bar. */}
        {focusedLabel && (
          <span className="chart-tooltip" role="status">
            {focusedLabel}:{" "}
            {points.find(
              (point) => String(point.label) === focusedLabel
            )?.value}
          </span>
        )}
      </div>

      {/* Show a note when the chart contains 24 rows. */}
      {points.length >= 24 && (
        <small className="chart-limit-note">
          Showing the first 24 compatible rows.
        </small>
      )}
    </div>
  );
}
