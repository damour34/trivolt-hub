import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import "../styles/AdminDashboard.css";

export default function AdminDashboard() {
  const [updates, setUpdates] = useState([]);
  const [applications, setApplications] = useState([]);

  const [updateType, setUpdateType] = useState("TEXT");

  const [form, setForm] = useState({
    title: "",
    body: "",
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const previewsRef = useRef([]);

  // Keep a reference to the current previews, so they can be released on leaving the page
  useEffect(() => {
    previewsRef.current = imagePreviews;
  }, [imagePreviews]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  function clearPreviews(list) {
    list.forEach((p) => URL.revokeObjectURL(p.url));
  }

  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);

  const navigate = useNavigate();

  function loadData() {
    setError("");

    api
      .getUpdates()
      .then(setUpdates)
      .catch((err) => setError(err.message));

    api
      .getApplications()
      .then(setApplications)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      navigate("/admin/login");
      return;
    }

    loadData();
  }, [navigate]);

  function handleTypeChange(type) {
    setUpdateType(type);

    // Clear selected images when switching back to text
    if (type === "TEXT") {
      clearPreviews(imagePreviews);
      setSelectedImages([]);
      setImagePreviews([]);
    }

    setError("");
  }

  function handleImageChange(e) {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    if (files.length > 10) {
      setError("You can upload a maximum of 10 images.");
      return;
    }

    const invalidFile = files.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      setError("Only image files are allowed.");
      return;
    }

    const oversizedFile = files.find(
      (file) => file.size > 5 * 1024 * 1024
    );

    if (oversizedFile) {
      setError("Each image must be smaller than 5 MB.");
      return;
    }

    setError("");
    clearPreviews(imagePreviews);
    setSelectedImages(files);

    const previews = files.map((file) => ({

      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setImagePreviews(previews);
  }

  function removeImage(index) {
    URL.revokeObjectURL(imagePreviews[index].url);
    const newImages = selectedImages.filter(
      (_, imageIndex) => imageIndex !== index
    );

    const newPreviews = imagePreviews.filter(
      (_, imageIndex) => imageIndex !== index
    );

    setSelectedImages(newImages);
    setImagePreviews(newPreviews);
  }

  async function handlePostUpdate(e) {
    e.preventDefault();

    setPublishing(true);
    setError("");

    try {
      if (updateType === "TEXT") {
        await api.createUpdate(form);
      } else {
        if (selectedImages.length === 0) {
          setError("Please select at least one image.");
          setPublishing(false);
          return;
        }

        const formData = new FormData();

        formData.append("title", form.title);
        formData.append("body", form.body);

        selectedImages.forEach((image) => {
          formData.append("images", image);
        });

        await api.createPhotoUpdate(formData);
      }

      setForm({
        title: "",
        body: "",
      });

      clearPreviews(imagePreviews);
      setSelectedImages([]);
      setImagePreviews([]);
      setUpdateType("TEXT");

      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.deleteUpdate(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleLogout() {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  }

  return (
    <div className="admin-page">
      {/* HEADER */}
      <header className="admin-header">
        <div className="admin-header-inner">
          <div>
            <div className="admin-brand">
              TRIVOLT<span>HUB</span>
            </div>

            <p className="admin-subtitle">
              Administration Dashboard
            </p>
          </div>

          <div className="admin-header-actions">
            <button
              className="admin-home-btn"
              onClick={() => navigate("/")}
            >
              View Website
            </button>

            <button
              className="admin-logout-btn"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="admin-main">
        {/* PAGE INTRO */}
        <section className="admin-intro">
          <div>
            <span className="admin-label">
              ADMIN / CONTROL CENTER
            </span>

            <h1>Dashboard</h1>

            <p>
              Manage company updates and review internship applications.
            </p>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="admin-stats">
          <div className="admin-stat-card">
            <span className="stat-label">UPDATES</span>
            <strong>{updates.length}</strong>
            <p>Published updates</p>
          </div>

          <div className="admin-stat-card">
            <span className="stat-label">APPLICATIONS</span>
            <strong>{applications.length}</strong>
            <p>Internship applications</p>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="admin-error" role="alert">
            <strong>Something went wrong</strong>
            <p>{error}</p>
          </div>
        )}

        {/* POST UPDATE */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="section-number">01</span>
              <h2>Post an Update</h2>
            </div>

            <p>
              Share announcements, news, photos and important
              information with the Trivolt Hub community.
            </p>
          </div>

          <div className="admin-card">
            <form
              className="admin-form"
              onSubmit={handlePostUpdate}
            >
              {/* UPDATE TYPE */}
              <div className="update-type-selector">
                <span className="field-label">
                  Update Type
                </span>

                <div className="update-type-options">
                  <button
                    type="button"
                    className={`update-type-option ${
                      updateType === "TEXT" ? "active" : ""
                    }`}
                    onClick={() => handleTypeChange("TEXT")}
                  >
                    <span className="update-type-icon">T</span>

                    <span>
                      <strong>Text Update</strong>
                      <small>
                        Announcement or written update
                      </small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`update-type-option ${
                      updateType === "PHOTO" ? "active" : ""
                    }`}
                    onClick={() => handleTypeChange("PHOTO")}
                  >
                    <span className="update-type-icon">▧</span>

                    <span>
                      <strong>Photo Update</strong>
                      <small>
                        Share photos with a description
                      </small>
                    </span>
                  </button>
                </div>
              </div>

              {/* TITLE */}
              <label>
                Title

                <input
                  type="text"
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value,
                    })
                  }
                  placeholder="Enter update title"
                  required
                />
              </label>

              {/* BODY */}
              <label>
                Description

                <textarea
                  rows={6}
                  value={form.body}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      body: e.target.value,
                    })
                  }
                  placeholder={
                    updateType === "PHOTO"
                      ? "Describe the photos or event..."
                      : "Write your update..."
                  }
                  required
                />
              </label>

              {/* PHOTO UPLOAD */}
              {updateType === "PHOTO" && (
                <div className="photo-upload-section">
                  <div className="photo-upload-heading">
                    <div>
                      <span className="field-label">
                        Photos
                      </span>

                      <p>
                        Upload up to 10 images. Maximum 5 MB
                        per image.
                      </p>
                    </div>
                  </div>

                  <label
                    className="photo-upload-box"
                    htmlFor="update-images"
                  >
                    <span className="photo-upload-icon">
                      +
                    </span>

                    <strong>Choose Photos</strong>

                    <small>
                      JPG, JPEG, PNG or WEBP
                    </small>
                  </label>

                  <input
                    id="update-images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    hidden
                  />

                  {imagePreviews.length > 0 && (
                    <div className="image-preview-grid">
                      {imagePreviews.map((image, index) => (
                        <div
                          className="image-preview"
                          key={`${image.name}-${index}`}
                        >
                          <img
                            src={image.url}
                            alt={image.name}
                          />

                          <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() => removeImage(index)}
                            aria-label={`Remove ${image.name}`}
                          >
                            ×
                          </button>

                          <span>{image.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                className="admin-primary-btn"
                disabled={publishing}
              >
                {publishing
                  ? "Publishing..."
                  : updateType === "PHOTO"
                  ? "Publish Photo Update"
                  : "Publish Update"}
              </button>
            </form>
          </div>
        </section>

        {/* EXISTING UPDATES */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="section-number">02</span>
              <h2>Existing Updates</h2>
            </div>

            <p>
              Manage updates currently published on the website.
            </p>
          </div>

          {updates.length === 0 ? (
            <div className="admin-empty">
              <span>NO UPDATES</span>

              <p>
                There are currently no published updates.
              </p>
            </div>
          ) : (
            <div className="admin-updates-list">
              {updates.map((u) => (
                <article
                  className="admin-update-card"
                  key={u.id}
                >
                  <div className="admin-update-content">
                    <span className="admin-card-label">
                      {u.type === "PHOTO"
                        ? "PHOTO UPDATE"
                        : "COMPANY UPDATE"}
                    </span>

                    <h3>{u.title}</h3>

                    <p>{u.body}</p>

                    {u.type === "PHOTO" &&
                      u.images?.length > 0 && (
                        <div className="admin-existing-images">
                          {u.images.map((image) => (
                            <img
                              key={image.id}
                              src={image.image_url}
                              alt={u.title}
                            />
                          ))}
                        </div>
                      )}
                  </div>

                  <button
                    className="admin-delete-btn"
                    onClick={() => handleDelete(u.id)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* APPLICATIONS */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="section-number">03</span>

              <h2>
                Internship Applications
                <span className="count-badge">
                  {applications.length}
                </span>
              </h2>
            </div>

            <p>
              Review students who have applied for the internship
              program.
            </p>
          </div>

          {applications.length === 0 ? (
            <div className="admin-empty">
              <span>NO APPLICATIONS</span>

              <p>
                No internship applications have been received yet.
              </p>
            </div>
          ) : (
            <div className="applications-grid">
              {applications.map((a) => (
                <article
                  className="application-card"
                  key={a.id}
                >
                  <div className="application-card-top">
                    <div className="applicant-avatar">
                      {a.full_name
                        ?.charAt(0)
                        ?.toUpperCase() || "A"}
                    </div>

                    <div>
                      <h3>{a.full_name}</h3>

                      <a href={`mailto:${a.email}`}>
                        {a.email}
                      </a>
                    </div>
                  </div>

                  <div className="application-details">
                    <div>
                      <span>PHONE</span>

                      <strong>
                        {a.phone || "Not provided"}
                      </strong>
                    </div>

                    <div>
                      <span>INSTITUTION</span>

                      <strong>{a.university}</strong>
                    </div>

                    <div>
                      <span>YEAR</span>

                      <strong>{a.year_of_study}</strong>
                    </div>

                    <div>
                      <span>TRACK</span>

                      <strong>{a.track}</strong>
                    </div>
                  </div>

                  {a.motivation && (
                    <div className="application-motivation">
                      <span>MOTIVATION</span>

                      <p>{a.motivation}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer className="admin-footer">
        <p>
          © {new Date().getFullYear()} TriVolt Hub — Admin
          Dashboard
        </p>
      </footer>
    </div>
  );
}