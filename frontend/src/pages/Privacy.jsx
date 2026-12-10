import PageHero from "../components/PageHero.jsx";

export default function Privacy() {
  return (
    <>
      <PageHero kicker="PRIVACY" title="Privacy notice." />

      <section className="page-section">
        <div className="prose">
          <h2>What we collect</h2>
          <p>
            When you apply for training, we collect your name, email address,
            phone number (if you give one), university or institution, year of
            study, the training option, track, course and duration you choose,
            and the motivation you write. When you use the contact form, we
            collect your name, email address, phone number (optional), subject
            (optional) and your message.
          </p>

          <h2>Why we collect it</h2>
          <p>
            We use this information only to review your application, answer your
            message and contact you about our training and services.
          </p>

          <h2>Who can see it</h2>
          <p>
            Only authorized TRIVOLT HUB administrators can see the information
            you send. We do not sell your information. It is stored in a
            cloud-hosted database.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep your information only for as long as it is needed to handle
            your application or request.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask us to correct or delete the information you sent us by
            writing to us through the <a href="/contact">contact page</a>.
          </p>
        </div>
      </section>
    </>
  );
}