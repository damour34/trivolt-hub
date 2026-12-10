import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { benefits } from "../data/siteContent.js";

export default function About() {
  return (
    <>
      <PageHero
        kicker="ABOUT TRIVOLT HUB"
        title="Technology training and solutions that create opportunities."
      >
        TriVolt Hub brings practical IT education and technology services
        together. We aim to help people develop useful digital skills while
        helping organizations address their technology needs.
      </PageHero>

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

          <p className="about-description">
            Our learning areas include software development, networking and
            internet technology, computer systems, cybersecurity, data skills
            and digital tools. Our services cover IT support, network
            solutions, software and web development, and IT consulting.
          </p>

          <Link to="/training" className="text-button">
            Explore our training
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