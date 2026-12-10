import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import {
  trainingOptions as options,
  trainingPrograms,
} from "../data/siteContent.js";

export default function Training() {
  return (
    <>
      <PageHero
        kicker="IT TRAINING IN RWANDA"
        title="Practical IT training. Skills for the real world."
      >
        Explore IT training programs at TriVolt Hub. Choose software
        development, networking and internet technology, or computer systems
        and architecture. Apply for an internship, an individual short course,
        or tailored short-time training.
      </PageHero>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">OUR TRAINING TRACKS</p>
            <h2>Choose your area of technology.</h2>
          </div>
          <p>
            Build practical knowledge through structured learning in three
            core areas of information technology.
          </p>
        </div>

        <div className="training-grid">
          {trainingPrograms.map((program) => (
            <article className="training-card" key={program.number}>
              <div className="card-top">
                <span className="card-number">{program.number}</span>
                <span className="card-arrow">↗</span>
              </div>

              <div className="card-content">
                <p className="card-label">TRAINING TRACK</p>
                <h3>{program.title}</h3>
                <p className="card-description">{program.description}</p>

                <div className="skill-list">
                  {program.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>

                <Link
                  to={`/courses?track=${program.slug}`}
                  className="text-button"
                >
                  Explore courses
                </Link>
              </div>

              <div className="card-line"></div>
            </article>
          ))}
        </div>

        <div className="section-heading">
          <div>
            <p className="section-kicker">TRAINING OPTIONS</p>
            <h2>Choose how you want to learn.</h2>
          </div>
          <p>
            Select a training option that matches your goals and availability.
          </p>
        </div>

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
            <p>Internship, individual short course or short-time training.</p>
          </div>

          <div className="step">
            <span>STEP 02</span>
            <h3>Pick your track and course</h3>
            <p>
              Choose software development, networking and internet technology,
              or computer systems and architecture.
            </p>
          </div>

          <div className="step">
            <span>STEP 03</span>
            <h3>We get back to you</h3>
            <p>
              We review your application and contact you with the next steps.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}