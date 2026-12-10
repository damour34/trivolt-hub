import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { trainingOptions as options } from "../data/siteContent.js";

export default function Training() {
  return (
    <>
      <PageHero kicker="TRAINING" title="Choose how you want to learn.">
        Pick the option that fits you best, then choose the track and course you
        want to take.
      </PageHero>

      <section className="page-section">
        <div className="training-grid">
          {options.map((option) => (
            <article className="option-card" key={option.title}>
              <p className="option-label">{option.label}</p>
              <h3>{option.title}</h3>
              <p>{option.text}</p>

              <ul>
                {option.durations.map((duration) => (
                  <li key={duration}>{duration}</li>
                ))}
              </ul>

              <div className="option-action">
                <Link to={option.to} className="primary-button">
                  {option.cta}
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="steps-grid">
          <div className="step">
            <span>STEP 01</span>
            <h3>Choose an option</h3>
            <p>Internship, individual short course or a short-time training.</p>
          </div>

          <div className="step">
            <span>STEP 02</span>
            <h3>Pick your track and course</h3>
            <p>
              Networking and Internet Technology, Software Development or
              Computer Systems and Architecture, then a course inside it.
            </p>
          </div>

          <div className="step">
            <span>STEP 03</span>
            <h3>We get back to you</h3>
            <p>We review your application and contact you with the next steps.</p>
          </div>
        </div>
      </section>
    </>
  );
}