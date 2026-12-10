import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";
import ApplicationsPanel from "../components/admin/ApplicationsPanel.jsx";
import MessagesPanel from "../components/admin/MessagesPanel.jsx";
import CoursesPanel from "../components/admin/CoursesPanel.jsx";
import UpdatesPanel from "../components/admin/UpdatesPanel.jsx";
import "../styles/AdminDashboard.css";
import "../styles/AdminPanels.css";

const TABS = [
  { id: "applications", label: "Applications" },
  { id: "messages", label: "Messages" },
  { id: "courses", label: "Courses" },
  { id: "updates", label: "Updates" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [data, setData] = useState({
    updates: [],
    applications: [],
    messages: [],
    courses: [],
    tracks: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestedTab = searchParams.get("tab");
  const tab = TABS.some((t) => t.id === requestedTab) ? requestedTab : "applications";

  const loadData = useCallback(async () => {
    try {
      setError("");

      const [updates, applications, messages, courses, tracks] = await Promise.all([
        api.getUpdates(),
        api.getApplications(),
        api.getContactMessages(),
        api.getAdminCourses(),
        api.getTracks(),
      ]);

      setData({ updates, applications, messages, courses, tracks });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    loadData();
  }, [navigate, loadData]);

  function handleLogout() {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  }

  const newApplications = data.applications.filter((a) => a.status === "NEW").length;
  const unreadMessages = data.messages.filter((m) => !m.isRead).length;

  const badges = {
    applications: newApplications,
    messages: unreadMessages,
  };

  return (
    <div className="admin-page">
      {/* HEADER */}
      <header className="admin-header">
        <div className="admin-header-inner">
          <div>
            <div className="admin-brand">
              TRIVOLT<span>HUB</span>
            </div>

            <p className="admin-subtitle">Administration Dashboard</p>
          </div>

          <div className="admin-header-actions">
            <button className="admin-home-btn" onClick={() => navigate("/")}>
              View Website
            </button>

            <button className="admin-logout-btn" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="admin-main">
        <section className="admin-intro">
          <div>
            <span className="admin-label">ADMIN / CONTROL CENTER</span>

            <h1>Dashboard</h1>

            <p>
              Manage applications, messages, courses and company updates.
            </p>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="admin-stats four">
          <div className="admin-stat-card">
            <span className="stat-label">APPLICATIONS</span>
            <strong>{data.applications.length}</strong>
            <p>{newApplications} new</p>
          </div>

          <div className="admin-stat-card">
            <span className="stat-label">MESSAGES</span>
            <strong>{data.messages.length}</strong>
            <p>{unreadMessages} unread</p>
          </div>

          <div className="admin-stat-card">
            <span className="stat-label">COURSES</span>
            <strong>{data.courses.length}</strong>
            <p>Across {data.tracks.length} tracks</p>
          </div>

          <div className="admin-stat-card">
            <span className="stat-label">UPDATES</span>
            <strong>{data.updates.length}</strong>
            <p>Published updates</p>
          </div>
        </section>

        {/* TABS */}
        <div className="admin-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`admin-tab ${tab === t.id ? "active" : ""}`}
              onClick={() => setSearchParams({ tab: t.id })}
            >
              {t.label}
              {badges[t.id] > 0 && <span className="tab-badge">{badges[t.id]}</span>}
            </button>
          ))}
        </div>

        {error && (
          <div className="admin-error" role="alert">
            <strong>Could not load the dashboard</strong>
            <p>{error}</p>
          </div>
        )}

        {loading ? (
          <p className="admin-loading">Loading...</p>
        ) : (
          <>
            {tab === "applications" && (
              <ApplicationsPanel applications={data.applications} onChanged={loadData} />
            )}

            {tab === "messages" && (
              <MessagesPanel messages={data.messages} onChanged={loadData} />
            )}

            {tab === "courses" && (
              <CoursesPanel
                courses={data.courses}
                tracks={data.tracks}
                onChanged={loadData}
              />
            )}

            {tab === "updates" && (
              <UpdatesPanel updates={data.updates} onChanged={loadData} />
            )}
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="admin-footer">
        <p>© {new Date().getFullYear()} TriVolt Hub — Admin Dashboard</p>
      </footer>
    </div>
  );
}