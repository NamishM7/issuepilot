
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CircleDot,
  CheckCircle,
  Calendar,
  Tag,
  FileText,
  Pencil,
  Trash2,
  Save,
  X,
} from "lucide-react";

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

function IssueDetails() {
  const { issueId } = useParams();
  const navigate = useNavigate();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    body: "",
    labels: "",
    state: "open" as "open" | "closed",
  });

  useEffect(() => {
    let active = true;

    const fetchIssue = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<Issue>(
          `/issues/${issueId}`
        );

        if (active) {
          setIssue(response.data);
          setFormData({
            title: response.data.title,
            body: response.data.body || "",
            labels: response.data.labels.join(", "),
            state: response.data.state,
          });
        }
      } catch (err) {
        console.error("Issue details error:", err);

        if (active) {
          setError(
            "Unable to load issue details. The issue may not exist."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (issueId) {
      fetchIssue();
    }

    return () => {
      active = false;
    };
  }, [issueId]);

  const handleEdit = () => {
    if (!issue) return;

    setFormData({
      title: issue.title,
      body: issue.body || "",
      labels: issue.labels.join(", "),
      state: issue.state,
    });

    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (!issue) return;

    setFormData({
      title: issue.title,
      body: issue.body || "",
      labels: issue.labels.join(", "),
      state: issue.state,
    });

    setError("");
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!issueId || !issue) return;

    try {
      setSaving(true);
      setError("");

      const updatedIssue = {
        title: formData.title.trim(),
        body: formData.body,
        labels: formData.labels
          .split(",")
          .map((label) => label.trim())
          .filter(Boolean),
        state: formData.state,
      };

      const response = await api.patch<Issue>(
        `/issues/${issueId}`,
        updatedIssue
      );

      setIssue(response.data);
      setFormData({
        title: response.data.title,
        body: response.data.body || "",
        labels: response.data.labels.join(", "),
        state: response.data.state,
      });

      setIsEditing(false);
    } catch (err) {
      console.error("Update issue error:", err);
      setError("Unable to update issue. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!issueId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this issue? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/issues/${issueId}`);

      navigate("/issues", {
        state: { message: "Issue deleted successfully." },
      });
    } catch (err) {
      console.error("Delete issue error:", err);
      setError("Unable to delete issue. Please try again.");
      setDeleting(false);
    }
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
        <button
          className="btn btn-outline-light mb-4"
          onClick={() => navigate("/issues")}
        >
          <ArrowLeft size={17} className="me-2" />
          Back to Issues
        </button>

        {loading && (
          <p className="text-secondary">
            Loading issue details...
          </p>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && issue && (
          <>
            {/* Issue Heading */}
            <div className="mb-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                {issue.state === "open" ? (
                  <CircleDot color="#22c55e" size={22} />
                ) : (
                  <CheckCircle color="#9ca3af" size={22} />
                )}

                <span
                  className={`badge ${
                    issue.state === "open"
                      ? "bg-success"
                      : "bg-secondary"
                  }`}
                >
                  {issue.state}
                </span>
              </div>

              <h2 className="text-white fw-bold">
                {issue.title}
              </h2>

              <p className="text-secondary">
                Repository: {issue.repository}
              </p>

              {/* Action Buttons */}
              <div className="d-flex gap-2 mt-3">
                {!isEditing ? (
                  <>
                    <button
                      className="btn btn-primary"
                      onClick={handleEdit}
                    >
                      <Pencil size={16} className="me-2" />
                      Edit Issue
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={handleDelete}
                      disabled={deleting}
                    >
                      <Trash2 size={16} className="me-2" />
                      {deleting ? "Deleting..." : "Delete Issue"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn btn-success"
                      onClick={handleSave}
                      disabled={saving || !formData.title.trim()}
                    >
                      <Save size={16} className="me-2" />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      className="btn btn-outline-light"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      <X size={16} className="me-2" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <div
              className="rounded p-4 mb-4"
              style={{
                backgroundColor: "#191c29",
                border: "1px solid #292d3d",
              }}
            >
              <h5 className="text-white mb-3">
                <FileText size={19} className="me-2" />
                Description
              </h5>

              {isEditing ? (
                <textarea
                  className="form-control bg-dark text-white border-secondary"
                  rows={5}
                  value={formData.body}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      body: e.target.value,
                    })
                  }
                />
              ) : (
                <p
                  className="text-secondary mb-0"
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {issue.body || "No description provided."}
                </p>
              )}
            </div>

            {/* Labels */}
            <div
              className="rounded p-4 mb-4"
              style={{
                backgroundColor: "#191c29",
                border: "1px solid #292d3d",
              }}
            >
              <h5 className="text-white mb-3">
                <Tag size={19} className="me-2" />
                Labels
              </h5>

              {isEditing ? (
                <>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-secondary"
                    placeholder="Enter labels separated by commas"
                    value={formData.labels}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        labels: e.target.value,
                      })
                    }
                  />
                  <small className="text-secondary">
                    Example: bug, authentication, performance
                  </small>
                </>
              ) : (
                <div className="d-flex flex-wrap gap-2">
                  {issue.labels.length > 0 ? (
                    issue.labels.map((label) => (
                      <span
                        key={label}
                        className="badge"
                        style={{
                          backgroundColor: "#37304f",
                          color: "#c4b5fd",
                          padding: "8px 12px",
                        }}
                      >
                        {label}
                      </span>
                    ))
                  ) : (
                    <span className="text-secondary">
                      No labels assigned.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Status */}
            <div
              className="rounded p-4 mb-4"
              style={{
                backgroundColor: "#191c29",
                border: "1px solid #292d3d",
              }}
            >
              <h5 className="text-white mb-3">
                <CircleDot size={19} className="me-2" />
                Status
              </h5>

              {isEditing ? (
                <select
                  className="form-select bg-dark text-white border-secondary"
                  value={formData.state}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      state: e.target.value as "open" | "closed",
                    })
                  }
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              ) : (
                <span
                  className={`badge ${
                    issue.state === "open"
                      ? "bg-success"
                      : "bg-secondary"
                  }`}
                >
                  {issue.state}
                </span>
              )}
            </div>

            {/* Creation Date */}
            <div
              className="rounded p-4"
              style={{
                backgroundColor: "#191c29",
                border: "1px solid #292d3d",
              }}
            >
              <h5 className="text-white mb-3">
                <Calendar size={19} className="me-2" />
                Created At
              </h5>

              <p className="text-secondary mb-0">
                {new Date(issue.created_at).toLocaleString(
                  "en-IN",
                  {
                    dateStyle: "long",
                    timeStyle: "short",
                  }
                )}
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default IssueDetails;
