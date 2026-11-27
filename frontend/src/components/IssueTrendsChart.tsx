
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getIssueTrends } from "../services/api";

interface Trend {
  date: string;
  issue_count: number;
}

interface TrendsResponse {
  repository: string;
  trends: Trend[];
}

function IssueTrendsChart() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTrends() {
      try {
        const data: TrendsResponse = await getIssueTrends(
          "NamishM7",
          "issuepilot"
        );
        setTrends(data.trends);
      } catch (err) {
        console.error(err);
        setError("Unable to load issue trends.");
      } finally {
        setLoading(false);
      }
    }

    loadTrends();
  }, []);

  return (
    <div className="p-4 rounded-3 border"
      style={{
        backgroundColor: "#191c29",
        borderColor: "#292d3e",
      }}
    >
      <h4 className="text-white mb-4">
        Issue Creation Trends
      </h4>

      {loading && <p className="text-secondary">Loading...</p>}
      {error && <p className="text-danger">{error}</p>}

      {!loading && !error && trends.length === 0 && (
        <p className="text-secondary">No trend data available.</p>
      )}

      {!loading && !error && trends.length > 0 && (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={trends}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#34394b"
            />
            <XAxis
              dataKey="date"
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
            <Line
              type="monotone"
              dataKey="issue_count"
              name="Issues Created"
              stroke="#8b5cf6"
              strokeWidth={3}
              dot={{ r: 5, fill: "#8b5cf6" }}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default IssueTrendsChart;
