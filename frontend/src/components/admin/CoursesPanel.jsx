import { useState } from "react";
import { api } from "../../api/client.js";

const emptyForm = {
  trackId: "",
  title: "",
  description: "",
  sortOrder: "0",
  active: true,
};

export default function CoursesPanel({ courses, tracks, onChanged }) {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Until the admin picks a track, the first one is selected
  const trackValue = form.trackId || (tracks[0] ? String(tracks[0].id) : "");

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  function startEdit(course) {
    setEditingId(course.id);
    setForm({
      trackId: String(course.trackId),
      title: course.title,
      description: course.description || "",
      sortOrder: String(course.sortOrder),
      active: course.active,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      trackId: Number(trackValue),
      title: form.title,
      description: form.description,
      sortOrder: Number(form.sortOrder) || 0,
      active: form.active,
    };

    try {
      if (editingId) {
        await api.updateCourse(editingId, payload);
      } else {
        await api.createCourse(payload);
      }

      setEditingId(null);
      setForm({ ...emptyForm, trackId: trackValue });
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(course) {
    setError("");

    try {
      await api.updateCourse(course.id, {
        trackId: course.trackId,
        title: course.title,
        description: course.description || "",
        sortOrder: course.sortOrder,
        active: !course.active,
      });
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(course) {
    const ok = window.confirm(
      `Delete "${course.title}"? Applications that chose it will keep their track but lose the course.`
    );
    if (!ok) return;

    setError("");

    try {
      await api.deleteCourse(course.id);
      if (editingId === course.id) cancelEdit();
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="admin-section">
      <div className="admin-section-heading">
        <div>
          <span className="section-number">03</span>
          <h2>
            Courses
            <span className="count-badge">{courses.length}</span>
          </h2>
        </div>

        <p>
          Courses appear on the website under their track. Hidden courses are
          not shown to visitors or in the application form.
        </p>
      </div>

      {error && (
        <div className="admin-error" role="alert">
          <strong>Something went wrong</strong>
          <p>{error}</p>
        </div>
      )}

      <div className="course-admin-layout">
        {/* FORM */}
        <div className="admin-card">
          <form className="admin-form" onSubmit={handleSubmit}>
            <h3 className="course-form-title">
              {editingId ? "Edit course" : "Add a course"}
            </h3>

            <label htmlFor="course-track">
              Track
              <select
                id="course-track"
                name="trackId"
                value={trackValue}
                onChange={handleChange}
                required
              >
                {tracks.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.name}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="course-title">
              Title
              <input
                id="course-title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Python for Beginners"
                maxLength={120}
                required
              />
            </label>

            <label htmlFor="course-description">
              Description
              <textarea
                id="course-description"
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="A short description of what students will learn"
                maxLength={1000}
              />
            </label>

            <label htmlFor="course-order">
              Display order
              <input
                id="course-order"
                type="number"
                name="sortOrder"
                value={form.sortOrder}
                onChange={handleChange}
                min={0}
                max={1000}
              />
            </label>

            <label className="checkbox-row" htmlFor="course-active">
              <input
                id="course-active"
                type="checkbox"
                name="active"
                checked={form.active}
                onChange={handleChange}
              />
              Visible on the website
            </label>

            <div className="form-actions">
              <button type="submit" className="admin-primary-btn" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Save changes" : "Add course"}
              </button>

              {editingId && (
                <button type="button" className="admin-secondary-btn" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* LIST */}
        <div>
          {tracks.map((track) => {
            const trackCourses = courses.filter((c) => c.trackId === track.id);

            return (
              <div className="track-admin-group" key={track.id}>
                <h3>
                  {track.name}
                  <span className="count-badge">{trackCourses.length}</span>
                </h3>

                {trackCourses.length === 0 ? (
                  <div className="admin-empty">
                    <span>NO COURSES</span>
                    <p>No courses in this track yet.</p>
                  </div>
                ) : (
                  trackCourses.map((course) => (
                    <article
                      className={`course-row ${course.active ? "" : "hidden-course"}`}
                      key={course.id}
                    >
                      <div>
                        <h4>
                          {course.title}
                          {!course.active && <span className="hidden-tag">HIDDEN</span>}
                        </h4>
                        {course.description && <p>{course.description}</p>}
                      </div>

                      <div className="row-actions">
                        <button
                          type="button"
                          className="admin-secondary-btn"
                          onClick={() => startEdit(course)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-secondary-btn"
                          onClick={() => toggleActive(course)}
                        >
                          {course.active ? "Hide" : "Show"}
                        </button>

                        <button
                          type="button"
                          className="admin-delete-btn"
                          onClick={() => handleDelete(course)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}