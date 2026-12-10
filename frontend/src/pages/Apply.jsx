import ApplicationForm from "../components/ApplicationForm.jsx";
import "../styles/Apply.css";

export default function Apply() {
  return (
    <div className="apply-page">
      <main className="apply-main">
        <section className="apply-hero">
          <div className="apply-label">
            <span></span>
            TRAINING APPLICATION
          </div>

          <h1>Apply for training</h1>

          <p>
            Take the next step in your technology journey. Choose your option,
            track and course, and tell us a little about yourself.
          </p>
        </section>

        <section className="apply-form-section">
          <div className="apply-form-card">
            <ApplicationForm />
          </div>
        </section>
      </main>
    </div>
  );
}