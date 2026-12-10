import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";
import "../styles/Apply.css";

export default function Contact() {
  const [searchParams] = useSearchParams();

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  };

  // The subject can be pre-filled from a link, e.g. /contact?subject=IT%20Support
  const [form, setForm] = useState({
    ...emptyForm,
    subject: searchParams.get("subject") || "",
  });
  const [status, setStatus] = useState({ state: "idle", message: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (status.state !== "idle" && status.state !== "submitting") {
      setStatus({ state: "idle", message: "" });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ state: "submitting", message: "" });

    try {
      await api.submitContact(form);
      setStatus({
        state: "success",
        message: "Your message has been sent. We will get back to you soon.",
      });
      setForm(emptyForm);
    } catch (err) {
      setStatus({
        state: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    }
  }

  return (
    <div className="apply-page">
      <main className="apply-main">
        <section className="apply-hero">
          <div className="apply-label">
            <span></span>
            CONTACT
          </div>

          <h1>Contact us</h1>

          <p>
            Questions about training, short-time trainings or our IT services?
            Send us a message and we will get back to you.
          </p>
        </section>

        <section className="apply-form-section">
          <div className="apply-form-card">
            <form onSubmit={handleSubmit} className="application-form">
              <label htmlFor="name">
                Full name
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </label>

              <label htmlFor="email">
                Email address
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </label>

              <label htmlFor="phone">
                Phone number
                <span className="field-hint">Optional</span>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                />
              </label>

              <label htmlFor="subject">
                Subject
                <span className="field-hint">Optional</span>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  maxLength={150}
                />
              </label>

              <label htmlFor="message">
                Message
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="How can we help you?"
                  minLength={10}
                  maxLength={3000}
                  required
                />
              </label>

              <button type="submit" disabled={status.state === "submitting"}>
                {status.state === "submitting" ? "Sending..." : "Send message"}
              </button>

              {status.state === "success" && (
                <div className="application-message success" role="status">
                  <strong>Message sent</strong>
                  <p>{status.message}</p>
                </div>
              )}

              {status.state === "error" && (
                <div className="application-message error" role="alert">
                  <strong>Message not sent</strong>
                  <p>{status.message}</p>
                </div>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}