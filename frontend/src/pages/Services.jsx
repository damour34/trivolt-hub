import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { services } from "../data/siteContent.js";

export default function Services() {
  return (
    <>
      <PageHero kicker="IT SERVICES" title="Technology solutions that work.">
        From technical support to software and network solutions, our experts
        help individuals and organizations use technology with confidence.
      </PageHero>

      <section className="services-section page-tight">
        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-number">{service.number}</div>

              <div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>

              <Link
                to={`/contact?subject=${encodeURIComponent(service.title)}`}
                className="service-arrow"
                aria-label={`Contact us about ${service.title}`}
              >
                ↗
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}