import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { benefits } from "../data/siteContent.js";

export default function About() {
  return (
    <>
      <PageHero kicker="ABOUT US" title="Learn from technology. Grow with technology." />

      <section className="about-section page-tight">
        <div className="about-main">
          <p className="about-description">
            TRIVOLT HUB is built around one simple idea: technology becomes
            more powerful when people know how to use it.
          </p>

          <p className="about-description">
            We create an environment where students, professionals and
            organizations can access knowledge, technical expertise and
            practical technology solutions.
          </p>

          <Link to="/training" className="text-button">
            Start Your Journey
          </Link>
        </div>

        <div className="benefits-grid">
          {benefits.map((benefit) => (
            <div className="benefit-card" key={benefit.number}>
              <span>{benefit.number}</span>
              <h3>{benefit.title}</h3>
              <p>{benefit.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}