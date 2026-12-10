import { Link } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { services } from "../data/siteContent.js";

export default function Services() {
  return (
    <>
      <PageHero
        kicker="IT SERVICES IN RWANDA"
        title="Reliable IT services and technology solutions."
      >
        TriVolt Hub provides IT support, network solutions, software and web
        development, and IT consulting. We help individuals and organizations
        address technology challenges and make better use of digital tools.
      </PageHero>

      <section className="services-section page-tight">
        <div className="section-heading">
          <div>
            <p className="section-kicker">WHAT WE OFFER</p>
            <h2>Technology services for real needs.</h2>
          </div>

          <p>
            Explore our services and contact us to discuss the technology
            support or solution you need.
          </p>
        </div>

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