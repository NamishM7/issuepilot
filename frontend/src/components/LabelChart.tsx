
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getLabelAnalytics } from "../services/api";

interface LabelData {
  label: string;
  issue_count: number;
}

interface LabelResponse {
  repository: string;
  total_labels: number;
  labels: LabelData[];
}

function LabelChart() {
  const [labels, setLabels] = useState<LabelData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLabels() {
      try {
        const data: LabelResponse = await getLabelAnalytics(
          "NamishM7",
          "issuepilot"
        );

        setLabels(data.labels);
      } catch (err) {
        console.error("Label analytics error:", err);
        setError("Unable to load label analytics.");
      } finally {
        setLoading(false);
      }
    }

    loadLabels();
  }, []);

  return (
    <div
      className="p-4 rounded-3 border h-100"
      style={{
        backgroundColor: "#191c29",
        borderColor: "#292d3e",
      }}
    >
      <h4 className="text-white mb-4">
        Issue Distribution by Label
      </h4>

      {loading && (
        <p className="text-secondary">Loading label analytics...</p>
      )}

      {error && (
        <p className="text-danger">{error}</p>
      )}

      {!loading && !error && labels.length === 0 && (
        <p className="text-secondary">No label data available.</p>
      )}

      {!loading && !error && labels.length > 0 && (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={labels}
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#34394b"
            />

            <XAxis
              dataKey="label"
              stroke="#9ca3af"
              tick={{ fill: "#9ca3af" }}
            />

            <YAxis
              allowDecimals={false}
              stroke="#9ca3af"
              tick={{ fill: "#9ca3af" }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#191c29",
                border: "1px solid #8b5cf6",
                borderRadius: "8px",
                color: "#ffffff",
              }}
            />

            <Bar
              dataKey="issue_count"
              name="Issues"
              fill="#8b5cf6"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default LabelChart;
