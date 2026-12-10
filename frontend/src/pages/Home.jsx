import { Link } from "react-router-dom";
import UpdatesFeed from "../components/UpdatesFeed.jsx";
import HeroVisual from "../components/HeroVisual.jsx";
import Reveal from "../components/Reveal.jsx";
import {
  stats,
  trainingPrograms,
  courseAreas,
  trainingOptions,
  techGroups,
  services,
  workProcess,
  benefits,
} from "../data/siteContent.js";
import "../styles/HomeExtra.css";

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="hero-section">
        <div className="hero-background-grid"></div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-dot"></span>
            IT TRAINING • SERVICES • CONSULTING
          </div>

          <p className="hero-kicker">TRIVOLT HUB / TECHNOLOGY</p>

          <h1>
            Building skills.
            <span>Delivering technology.</span>
          </h1>

          <p className="hero-description">
            TriVolt Hub is an IT training center and technology services provider
            in Rwanda. We help people develop practical digital skills through
            IT training while helping organizations solve real technology
            challenges with professional IT services.
          </p>

          <div className="hero-actions">
            <Link to="/training" className="primary-button">
              Explore Training
              <span></span>
            </Link>

            <Link to="/services" className="secondary-button">
              Our IT Services
            </Link>
          </div>

          <div className="hero-note">
            <span></span>
            Learn technology. Build solutions. Create opportunities.
          </div>
        </div>

        <HeroVisual />
      </section>

      {/* STATS */}
      <Reveal>
        <div className="stats-strip">
          {stats.map((stat) => (
            <div className="stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </Reveal>

      {/* INTRO */}
      <section className="intro-section">
        <div className="intro-label">
          <span>01</span>
          WHAT WE DO
        </div>

        <div className="intro-content">
          <h2>
            Technology should be
            <span>understood, built and used.</span>
          </h2>

          <p>
            We combine IT education with professional technology services.
            Whether you are looking to start your IT journey, improve your
            technical skills or find a solution to a technology challenge,
            TRIVOLT HUB is here to help.
          </p>
        </div>
      </section>

      {/* TRAINING TRACKS */}
      <section className="training-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">02 / IT TRAINING</p>
            <h2>Build your future in technology.</h2>
          </div>

          <p>
            Explore practical IT training in Rwanda through software development,
            networking and internet technology, and computer systems and
            architecture. Build skills connected to real IT technologies and
            professional opportunities.
          </p>
        </div>

        <Reveal>
          <div className="training-grid">
            {trainingPrograms.map((program) => (
              <article className="training-card" key={program.number}>
                <div className="card-top">
                  <span className="card-number">{program.number}</span>
                  <span className="card-arrow">↗</span>
                </div>

                <div className="card-content">
                  <p className="card-label">TRAINING PROGRAM</p>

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
                    View courses
                  </Link>
                </div>

                <div className="card-line"></div>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* WHAT YOU CAN LEARN */}
      <section className="home-block">
        <div className="section-heading">
          <div>
            <p className="section-kicker">03 / WHAT YOU CAN LEARN</p>
            <h2>From first lines of code to secure systems.</h2>
          </div>

          <p>
            Discover programming and development, data skills and analytics,
            cloud computing, cybersecurity and digital tools through our
            practical IT courses.
          </p>
        </div>

        <Reveal>
          <div className="area-grid">
            {courseAreas.map((area) => (
              <article className="area-card" key={area.number}>
                <span className="area-number">{area.number}</span>
                <h3>{area.title}</h3>

                <ul>
                  {area.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* TRAINING OPTIONS */}
      <section className="home-block">
        <div className="section-heading">
          <div>
            <p className="section-kicker">04 / HOW YOU CAN LEARN</p>
            <h2>Choose the training option that fits you.</h2>
          </div>

          <p>
            Explore practical IT training in Rwanda through software development,
            networking and internet technology, and computer systems and
            architecture. Build skills connected to real IT technologies and
            professional opportunities.
          </p>
        </div>

        <Reveal>
          <div className="training-grid">
            {trainingOptions.map((option) => (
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
        </Reveal>
      </section>

      {/* TECHNOLOGIES */}
      <section className="home-block">
        <div className="section-heading">
          <div>
            <p className="section-kicker">05 / TECHNOLOGIES</p>
            <h2>Real tools, real technologies.</h2>
          </div>

          <p>
            Our tracks are built around technologies used every day in the IT
            industry.
          </p>
        </div>

        <Reveal>
          <div className="tech-grid">
            {techGroups.map((group) => (
              <div className="tech-group" key={group.title}>
                <h3>{group.title}</h3>

                <div className="tech-chips">
                  {group.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* SERVICES */}
      <section className="services-section">
        <div className="section-heading services-heading">
          <div>
            <p className="section-kicker">06 / IT SERVICES</p>
            <h2>Technology solutions that work.</h2>
          </div>

          <p>
            Our IT services in Rwanda include technical support, network
            installation and troubleshooting, software and web development,
            and IT consulting for individuals and organizations.
          </p>
        </div>

        <Reveal>
          <div className="services-grid">
            {services.map((service) => (
              <article className="service-card" key={service.number}>
                <div className="service-number">{service.number}</div>

                <div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>

                <span className="service-arrow">↗</span>
              </article>
            ))}
          </div>
        </Reveal>

        <div className="training-footer">
          <p>Need a technology solution for you or your organization?</p>

          <Link to="/services" className="text-button">
            All services
          </Link>
        </div>
      </section>

      {/* HOW WE WORK */}
      <section className="home-block">
        <div className="section-heading">
          <div>
            <p className="section-kicker">07 / HOW WE WORK</p>
            <h2>A clear process, from idea to support.</h2>
          </div>

          <p>
            Every project follows the same simple path, so you always know
            what is happening and what comes next.
          </p>
        </div>

        <Reveal>
          <div className="steps-grid four">
            {workProcess.map((step) => (
              <div className="step" key={step.number}>
                <span>STEP {step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ABOUT / WHY */}
      <section className="about-section">
        <div className="about-main">
          <p className="section-kicker">08 / WHY TRIVOLT HUB</p>

          <h2>
            Learn from technology.
            <span>Grow with technology.</span>
          </h2>

          <p className="about-description">
            TRIVOLT HUB is built around one simple idea: technology becomes
            more powerful when people know how to use it.
          </p>

          <p className="about-description">
            We create an environment where students, professionals and
            organizations can access knowledge, technical expertise and
            practical technology solutions.
          </p>

          <Link to="/about" className="text-button">
            About us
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

      {/* LATEST UPDATES (preview) */}
      <section className="updates-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">09 / NEWS & UPDATES</p>
            <h2>What's happening at TRIVOLT HUB.</h2>
          </div>

          <p>
            Follow our latest activities, announcements, programs and
            technology initiatives.
          </p>
        </div>

        <UpdatesFeed limit={3} />

        <div className="training-footer">
          <p>Want to see everything we have published?</p>

          <Link to="/updates" className="text-button">
            See all updates
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="final-cta">
        <div className="cta-grid"></div>

        <div className="cta-content">
          <p className="section-kicker">10 / GET STARTED</p>

          <h2>
            Ready to build your
            <span>technology future?</span>
          </h2>

          <p>
            Whether you want to learn IT, need technical support or are looking
            for professional technology solutions, let's build something useful
            together.
          </p>

          <div className="cta-actions">
            <Link to="/training" className="primary-button">
              Get Started
              <span></span>
            </Link>

            <Link to="/contact" className="secondary-button">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}