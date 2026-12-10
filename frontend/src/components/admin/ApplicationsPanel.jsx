import { useMemo, useState } from "react";
import { api } from "../../api/client.js";
import { formatDateTime } from "../../utils/formatDate.js";

const STATUSES = ["NEW", "CONTACTED", "ACCEPTED", "REJECTED"];

const STATUS_LABELS = {
  NEW: "New",
  CONTACTED: "Contacted",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
};

const TYPE_LABELS = {
  INTERNSHIP: "Internship",
  INDIVIDUAL_COURSE: "Individual short course",
};

function durationLabel(a) {
  if (a.duration_months) {
    return `${a.duration_months} month${a.duration_months > 1 ? "s" : ""}`;
  }
  if (a.duration_other) return a.duration_other;
  return "Not specified";
}

// Wraps a value for CSV. A leading = + - @ is neutralized so a spreadsheet
// never runs text sent by an applicant as a formula.
function csvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function exportCsv(rows) {
  const header = [
    "Submitted",
    "Status",
    "Full name",
    "Email",
    "Phone",
    "Institution",
    "Year",
    "Option",
    "Track",
    "Course",
    "Duration",
    "Motivation",
  ];

  const lines = rows.map((a) => [
    new Date(a.created_at).toISOString(),
    STATUS_LABELS[a.status] || a.status,
    a.full_name,
    a.email,
    a.phone,
    a.university,
    a.year_of_study,
    TYPE_LABELS[a.training_type] || a.training_type,
    a.track_name,
    a.course_title,
    durationLabel(a),
    a.motivation,
  ]);

  const csv = [header, ...lines]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");

  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ApplicationsPanel({ applications, onChanged }) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const counts = useMemo(() => {
    const result = { ALL: applications.length };
    STATUSES.forEach((s) => {
      result[s] = applications.filter((a) => a.status === s).length;
    });
    return result;
  }, [applications]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (!query) return true;

      return [a.full_name, a.email, a.university, a.track_name, a.course_title].some(
        (value) => value && value.toLowerCase().includes(query)
      );
    });
  }, [applications, statusFilter, search]);

  async function changeStatus(id, status) {
    setUpdatingId(id);
    setError("");

    try {
      await api.setApplicationStatus(id, status);
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="admin-section">
      <div className="admin-section-heading">
        <div>
          <span className="section-number">01</span>
          <h2>
            Applications
            <span className="count-badge">{applications.length}</span>
          </h2>
        </div>

        <p>
          Review applicants, follow their progress and export the list to a
          spreadsheet.
        </p>
      </div>

      {error && (
        <div className="admin-error" role="alert">
          <strong>Something went wrong</strong>
          <p>{error}</p>
        </div>
      )}

      <div className="admin-toolbar">
        <div className="filter-group">
          {["ALL", ...STATUSES].map((status) => (
            <button
              type="button"
              key={status}
              className={`filter-chip ${statusFilter === status ? "active" : ""}`}
              onClick={() => setStatusFilter(status)}
            >
              {status === "ALL" ? "All" : STATUS_LABELS[status]} ({counts[status]})
            </button>
          ))}
        </div>

        <div className="filter-group">
          <input
            type="search"
            className="admin-search"
            placeholder="Search name, email, institution..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            type="button"
            className="admin-secondary-btn"
            onClick={() => exportCsv(filtered)}
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">
          <span>NO APPLICATIONS</span>
          <p>
            {applications.length === 0
              ? "No applications have been received yet."
              : "No applications match your filters."}
          </p>
        </div>
      ) : (
        <div className="applications-grid">
          {filtered.map((a) => (
            <article className="application-card" key={a.id}>
              <div className="application-card-top">
                <div className="applicant-avatar">
                  {a.full_name?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <div>
                  <h3>{a.full_name}</h3>
                  <a href={`mailto:${a.email}`}>{a.email}</a>
                </div>
              </div>

              <div className="application-details">
                <div>
                  <span>OPTION</span>
                  <strong>{TYPE_LABELS[a.training_type] || a.training_type}</strong>
                </div>

                <div>
                  <span>TRACK</span>
                  <strong>{a.track_name}</strong>
                </div>

                <div>
                  <span>COURSE</span>
                  <strong>
                    {a.training_type === "INTERNSHIP"
                      ? "Not applicable"
                      : a.course_title || "Not chosen"}
                  </strong>
                </div>

                <div>
                  <span>DURATION</span>
                  <strong>{durationLabel(a)}</strong>
                </div>

                <div>
                  <span>PHONE</span>
                  <strong>{a.phone || "Not provided"}</strong>
                </div>

                <div>
                  <span>INSTITUTION</span>
                  <strong>{a.university}</strong>
                </div>

                <div>
                  <span>YEAR</span>
                  <strong>{a.year_of_study}</strong>
                </div>
              </div>

              {a.motivation && (
                <div className="application-motivation">
                  <span>MOTIVATION</span>
                  <p>{a.motivation}</p>
                </div>
              )}

              <div className="application-footer">
                <time dateTime={a.created_at}>{formatDateTime(a.created_at)}</time>

                <select
                  className={`status-select status-${a.status}`}
                  value={a.status}
                  disabled={updatingId === a.id}
                  onChange={(e) => changeStatus(a.id, e.target.value)}
                  aria-label={`Status of ${a.full_name}`}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}