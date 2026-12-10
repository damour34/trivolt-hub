export default function PageHero({ kicker, title, children }) {
  return (
    <section className="page-hero">
      <p className="section-kicker">{kicker}</p>
      <h1>{title}</h1>
      {children && <p className="page-lead">{children}</p>}
    </section>
  );
}