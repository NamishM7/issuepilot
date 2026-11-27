import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

interface Issue {
  id: string;
  title: string;
  body: string;
  repository: string;
  labels: string[];
  state: "open" | "closed";
  created_at: string;
}

interface IssueListResponse {
  total: number;
  skip: number;
  limit: number;
  issues: Issue[];
}

const PAGE_SIZE = 10;

function Issues() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchIssues = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get<IssueListResponse>(
          "/issues/",
          {
            params: {
              skip: page * PAGE_SIZE,
              limit: PAGE_SIZE,
              search: search.trim() || undefined,
              state: statusFilter || undefined,
            },
          }
        );

        if (active) {
          setIssues(response.data.issues);
          setTotal(response.data.total);
        }
      } catch (err) {
        console.error("Issues loading error:", err);

        if (active) {
          setError("Unable to load issues. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchIssues();

    return () => {
      active = false;
    };
  }, [page, search, statusFilter]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(0);
  };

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
          <h2 className="text-white fw-bold">Issues</h2>
          <p className="text-secondary">
            View and manage repository issues.
          </p>
          <small className="text-secondary">
            Repository: NamishM7/issuepilot
          </small>
        </div>

        {/* Search and Filters */}
        <div className="row g-3 mb-4">
          <div className="col-12 col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search issues by title..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                backgroundColor: "#191c29",
                color: "white",
                border: "1px solid #303446",
              }}
            />
          </div>

          <div className="col-12 col-md-4">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
              style={{
                backgroundColor: "#191c29",
                color: "white",
                border: "1px solid #303446",
              }}
            >
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Issue Count */}
        <div className="mb-3">
          <span className="text-secondary">
            {total} issue{total !== 1 ? "s" : ""} found
          </span>
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-secondary">
            Loading issues...
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {/* Issues Table */}
        {!loading && !error && (
          <>
            {issues.length === 0 ? (
              <div
                className="p-4 rounded text-center"
                style={{ backgroundColor: "#191c29" }}
              >
                <p className="text-secondary mb-0">
                  No issues found.
                </p>
              </div>
            ) : (
              <div
                className="table-responsive rounded"
                style={{
                  backgroundColor: "#191c29",
                  border: "1px solid #292d3d",
                }}
              >
                <table className="table table-dark table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th className="p-3">Issue</th>
                      <th className="p-3">Labels</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Created</th>
                    </tr>
                  </thead>

                  <tbody>
                    {issues.map((issue) => (
                      <tr
  key={issue.id}
  style={{ cursor: "pointer" }}
  onClick={() => navigate(`/issues/${issue.id}`)}
>
                        <td className="p-3">
                          <div className="fw-semibold text-white">
                            {issue.title}
                          </div>

                          <small className="text-secondary">
                            {issue.body.length > 100
                              ? `${issue.body.slice(0, 100)}...`
                              : issue.body}
                          </small>
                        </td>

                        <td className="p-3">
                          <div className="d-flex flex-wrap gap-1">
                            {issue.labels.length > 0 ? (
                              issue.labels.map((label) => (
                                <span
                                  key={label}
                                  className="badge"
                                  style={{
                                    backgroundColor: "#37304f",
                                    color: "#c4b5fd",
                                  }}
                                >
                                  {label}
                                </span>
                              ))
                            ) : (
                              <span className="text-secondary">
                                —
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-3">
                          <span
                            className={`badge ${
                              issue.state === "open"
                                ? "bg-success"
                                : "bg-secondary"
                            }`}
                          >
                            {issue.state}
                          </span>
                        </td>

                        <td className="p-3 text-secondary">
                          {new Date(
                            issue.created_at
                          ).toLocaleDateString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-4">
                <span className="text-secondary">
                  Page {page + 1} of {totalPages}
                </span>

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-outline-light btn-sm"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>

                  <button
                    className="btn btn-outline-light btn-sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default Issues;
