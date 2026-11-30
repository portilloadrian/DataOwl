import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Displays a chart using the selected chart settings and data.
export default function StoryChart({ chartConfig, rows, preview = false }) {
  // Check if chart settings or data are missing.
  if (!chartConfig || !rows || rows.length === 0) {
    return <p>No chart data available.</p>;
  }

  // Get the chart title, selected columns, and chart type.
  const { title, xColumn, yColumn, chartType } = chartConfig;

  // Prepare the data for Recharts.
  // The selected X column becomes the label, and the Y column becomes a number.
  const chartData = rows.map((row) => ({
    name: row[xColumn],
    value: Number(row[yColumn]),
  }));

  return (
    <div style={{ width: "100%" }}>
      {/* Display the chart title. */}
      <h3>{title}</h3>

      {/* Set the chart width and height. */}
      <div style={{ width: "100%", height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          {/* Display a line chart if the selected type is line. */}
          {chartType === "line" ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />

              {/* Show the tooltip only when this is not a preview. */}
              {!preview && <Tooltip />}

              <Line
                type="monotone"
                dataKey="value"
                stroke="#8884d8"
                strokeWidth={2}
              />
            </LineChart>
          ) : (
            /* Display a bar chart for other chart types. */
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />

              {/* Show the tooltip only when this is not a preview. */}
              {!preview && <Tooltip />}

              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
