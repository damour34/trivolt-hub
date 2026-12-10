// VITE_API_URL can be either "http://localhost:4000" or "http://localhost:4000/api".
// Both work: any trailing slash or "/api" is removed, then "/api" is added once.
const RAW_API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const API_URL = RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/, "") + "/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("adminToken");

  const isFormData = options.body instanceof FormData;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  // An expired or invalid admin session: clear it and go back to the login page.
  // The login request itself is excluded, because a wrong password also returns 401.
  if (res.status === 401 && token && !path.startsWith("/auth/login")) {
    localStorage.removeItem("adminToken");
    window.location.assign("/admin/login");
    throw new Error("Your session has expired. Please log in again.");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  if (res.status === 204) return null;

  return res.json();
}

export const api = {
  getUpdates: () => request("/updates"),
  createUpdate: (data) => request("/updates", { method: "POST", body: JSON.stringify(data) }),
  createPhotoUpdate: (formData) => request("/updates", { method: "POST", body: formData }),
  deleteUpdate: (id) => request(`/updates/${id}`, { method: "DELETE" }),

  getTracks: () => request("/tracks"),

  submitApplication: (data) =>
    request("/applications", { method: "POST", body: JSON.stringify(data) }),
  getApplications: () => request("/applications"),

  setApplicationStatus: (id, status) =>
    request(`/applications/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getContactMessages: () => request("/contact"),
  setContactRead: (id, isRead) =>
    request(`/contact/${id}/read`, {
      method: "PATCH",
      body: JSON.stringify({ isRead }),
    }),

  getAdminCourses: () => request("/courses"),
  createCourse: (data) =>
    request("/courses", { method: "POST", body: JSON.stringify(data) }),
  updateCourse: (id, data) =>
    request(`/courses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteCourse: (id) => request(`/courses/${id}`, { method: "DELETE" }),

  submitContact: (data) =>
    request("/contact", { method: "POST", body: JSON.stringify(data) }),

  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
};

