import { useEffect, useRef, useState } from "react";
import { api } from "../../api/client.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function UpdatesPanel({ updates, onChanged }) {
  const [updateType, setUpdateType] = useState("TEXT");
  const [form, setForm] = useState({ title: "", body: "" });
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);

  const previewsRef = useRef([]);

  // Keep a reference to the current previews so they can be released on leaving the tab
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

  function handleTypeChange(type) {
    setUpdateType(type);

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

    if (files.some((file) => !ALLOWED_TYPES.includes(file.type))) {
      setError("Only JPG, PNG or WEBP images are allowed.");
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each image must be smaller than 5 MB.");
      return;
    }

    setError("");
    clearPreviews(imagePreviews);
    setSelectedImages(files);

    setImagePreviews(
      files.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      }))
    );
  }

  function removeImage(index) {
    URL.revokeObjectURL(imagePreviews[index].url);

    setSelectedImages(selectedImages.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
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
        selectedImages.forEach((image) => formData.append("images", image));

        await api.createPhotoUpdate(formData);
      }

      setForm({ title: "", body: "" });
      clearPreviews(imagePreviews);
      setSelectedImages([]);
      setImagePreviews([]);
      setUpdateType("TEXT");

      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  async function handleDelete(id) {
    const ok = window.confirm("Delete this update? Its photos will also be removed.");
    if (!ok) return;

    try {
      await api.deleteUpdate(id);
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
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
            <span className="section-number">04</span>
            <h2>Post an Update</h2>
          </div>

          <p>
            Share announcements, news, photos and important information with
            the Trivolt Hub community.
          </p>
        </div>

        <div className="admin-card">
          <form className="admin-form" onSubmit={handlePostUpdate}>
            <div className="update-type-selector">
              <span className="field-label">Update Type</span>

              <div className="update-type-options">
                <button
                  type="button"
                  className={`update-type-option ${updateType === "TEXT" ? "active" : ""}`}
                  onClick={() => handleTypeChange("TEXT")}
                >
                  <span className="update-type-icon">T</span>

                  <span>
                    <strong>Text Update</strong>
                    <small>Announcement or written update</small>
                  </span>
                </button>

                <button
                  type="button"
                  className={`update-type-option ${updateType === "PHOTO" ? "active" : ""}`}
                  onClick={() => handleTypeChange("PHOTO")}
                >
                  <span className="update-type-icon">▧</span>

                  <span>
                    <strong>Photo Update</strong>
                    <small>Share photos with a description</small>
                  </span>
                </button>
              </div>
            </div>

            <label>
              Title
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Enter update title"
                maxLength={150}
                required
              />
            </label>

            <label>
              Description
              <textarea
                rows={6}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder={
                  updateType === "PHOTO"
                    ? "Describe the photos or event..."
                    : "Write your update..."
                }
                maxLength={5000}
                required
              />
            </label>

            {updateType === "PHOTO" && (
              <div className="photo-upload-section">
                <div className="photo-upload-heading">
                  <div>
                    <span className="field-label">Photos</span>
                    <p>Upload up to 10 images. Maximum 5 MB per image.</p>
                  </div>
                </div>

                <label className="photo-upload-box" htmlFor="update-images">
                  <span className="photo-upload-icon">+</span>
                  <strong>Choose Photos</strong>
                  <small>JPG, PNG or WEBP</small>
                </label>

                <input
                  id="update-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageChange}
                  hidden
                />

                {imagePreviews.length > 0 && (
                  <div className="image-preview-grid">
                    {imagePreviews.map((image, index) => (
                      <div className="image-preview" key={`${image.name}-${index}`}>
                        <img src={image.url} alt={image.name} />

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

            <button type="submit" className="admin-primary-btn" disabled={publishing}>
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
            <span className="section-number">05</span>
            <h2>
              Existing Updates
              <span className="count-badge">{updates.length}</span>
            </h2>
          </div>

          <p>Manage updates currently published on the website.</p>
        </div>

        {updates.length === 0 ? (
          <div className="admin-empty">
            <span>NO UPDATES</span>
            <p>There are currently no published updates.</p>
          </div>
        ) : (
          <div className="admin-updates-list">
            {updates.map((u) => (
              <article className="admin-update-card" key={u.id}>
                <div className="admin-update-content">
                  <span className="admin-card-label">
                    {u.type === "PHOTO" ? "PHOTO UPDATE" : "COMPANY UPDATE"}
                  </span>

                  <h3>{u.title}</h3>
                  <p>{u.body}</p>

                  {u.type === "PHOTO" && u.images?.length > 0 && (
                    <div className="admin-existing-images">
                      {u.images.map((image) => (
                        <img key={image.id} src={image.image_url} alt={u.title} />
                      ))}
                    </div>
                  )}
                </div>

                <button className="admin-delete-btn" onClick={() => handleDelete(u.id)}>
                  Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}