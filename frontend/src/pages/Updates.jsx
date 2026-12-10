import PageHero from "../components/PageHero.jsx";
import UpdatesFeed from "../components/UpdatesFeed.jsx";

export default function Updates() {
  return (
    <>
      <PageHero kicker="NEWS & UPDATES" title="What's happening at TRIVOLT HUB.">
        Follow our latest activities, announcements, programs and technology
        initiatives.
      </PageHero>

      <section className="updates-section page-tight">
        <UpdatesFeed />
      </section>
    </>
  );
}