
import { useEffect, useState } from "react";
import {
  CircleDot,
  CheckCircle,
  Layers,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import IssueTrendsChart from "../components/IssueTrendsChart";
import LabelChart from "../components/LabelChart";
import api from "../services/api";

interface AnalyticsData {
  repository: string;
  issue_statistics: {
    total: number;
    open: number;
    closed: number;
  };
  latest_sync: {
    status: string;
  } | null;
}

function Dashboard() {
  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<AnalyticsData>(
        "/analytics/repositories/NamishM7/issuepilot/overview"
      )
      .then((response) => {
        setAnalytics(response.data);
      })
      .catch((err) => {
        console.error("Analytics error:", err);
        setError("Unable to load dashboard statistics.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="d-flex">
      <Sidebar />

      <main
        className="flex-grow-1 p-4"
        style={{
          backgroundColor: "#0f111a",
          minHeight: "100vh",
          minWidth: 0,
        }}
      >
        <div className="mb-4">
          <h2 className="text-white fw-bold">
            Dashboard
          </h2>

          <p className="text-secondary">
            Welcome to IssuePilot.
          </p>

          <small className="text-secondary">
            Repository: NamishM7/issuepilot
          </small>
        </div>

        {loading && (
          <p className="text-secondary">
            Loading dashboard statistics...
          </p>
        )}

        {error && (
          <p className="text-danger">{error}</p>
        )}

        {analytics && (
          <>
            {/* Statistics Cards */}
            <div className="row g-4">
              <div className="col-12 col-md-6 col-xl-3">
                <StatCard
                  title="Total Issues"
                  value={analytics.issue_statistics.total}
                  subtitle="Issues in repository"
                  icon={Layers}
                  iconColor="#8b5cf6"
                />
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <StatCard
                  title="Open Issues"
                  value={analytics.issue_statistics.open}
                  subtitle="Currently unresolved"
                  icon={CircleDot}
                  iconColor="#f59e0b"
                />
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <StatCard
                  title="Closed Issues"
                  value={analytics.issue_statistics.closed}
                  subtitle="Successfully closed"
                  icon={CheckCircle}
                  iconColor="#10b981"
                />
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <StatCard
                  title="Latest Sync"
                  value={analytics.latest_sync?.status ?? "Never"}
                  subtitle="GitHub synchronization"
                  icon={RefreshCw}
                  iconColor="#38bdf8"
                />
              </div>
            </div>

            {/* Analytics Charts */}
            <div className="row g-4 mt-2">
              <div className="col-12 col-xl-6">
                <IssueTrendsChart />
              </div>

              <div className="col-12 col-xl-6">
                <LabelChart />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
