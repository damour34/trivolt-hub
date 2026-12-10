import { useState } from "react";
import { api } from "../../api/client.js";
import { formatDateTime } from "../../utils/formatDate.js";

export default function MessagesPanel({ messages, onChanged }) {
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const visible = filter === "UNREAD" ? messages.filter((m) => !m.isRead) : messages;

  async function toggleRead(message) {
    setError("");

    try {
      await api.setContactRead(message.id, !message.isRead);
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="admin-section">
      <div className="admin-section-heading">
        <div>
          <span className="section-number">02</span>
          <h2>
            Messages
            <span className="count-badge">{messages.length}</span>
          </h2>
        </div>

        <p>Messages sent through the contact form on the website.</p>
      </div>

      {error && (
        <div className="admin-error" role="alert">
          <strong>Something went wrong</strong>
          <p>{error}</p>
        </div>
      )}

      <div className="admin-toolbar">
        <div className="filter-group">
          <button
            type="button"
            className={`filter-chip ${filter === "ALL" ? "active" : ""}`}
            onClick={() => setFilter("ALL")}
          >
            All ({messages.length})
          </button>

          <button
            type="button"
            className={`filter-chip ${filter === "UNREAD" ? "active" : ""}`}
            onClick={() => setFilter("UNREAD")}
          >
            Unread ({unreadCount})
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="admin-empty">
          <span>NO MESSAGES</span>
          <p>
            {messages.length === 0
              ? "No messages have been received yet."
              : "No unread messages."}
          </p>
        </div>
      ) : (
        <div className="message-list">
          {visible.map((m) => (
            <article
              className={`message-card ${m.isRead ? "" : "unread"}`}
              key={m.id}
            >
              <div className="message-top">
                <div>
                  <h3>
                    {m.name}
                    {!m.isRead && <span className="unread-dot">NEW</span>}
                  </h3>

                  <div className="message-meta">
                    <a href={`mailto:${m.email}`}>{m.email}</a>
                    {m.phone && <span>{m.phone}</span>}
                  </div>
                </div>

                <time dateTime={m.createdAt}>{formatDateTime(m.createdAt)}</time>
              </div>

              {m.subject && <p className="message-subject">{m.subject}</p>}

              <p className="message-body">{m.message}</p>

              <div className="message-actions">
                <a
                  className="admin-secondary-btn"
                  href={`mailto:${m.email}?subject=${encodeURIComponent(
                    `Re: ${m.subject || "Your message to TRIVOLT HUB"}`
                  )}`}
                >
                  Reply by email
                </a>

                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => toggleRead(m)}
                >
                  {m.isRead ? "Mark as unread" : "Mark as read"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}