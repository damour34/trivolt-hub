import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import "../styles/Home.css";
import "../styles/Pages.css";

const NAV_ITEMS = [
  { to: "/training", label: "Training" },
  { to: "/courses", label: "Courses" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About Us" },
  { to: "/updates", label: "Updates" },
  { to: "/contact", label: "Contact" },
];

export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const closeMenu = () => setMenuOpen(false);

  // Start every new page at the top and close the mobile menu
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="home-page">
      <nav className="main-nav">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          TRIVOLT<span>HUB</span>
        </Link>

        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "active" : "")}
              onClick={closeMenu}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <Link to="/apply" className="nav-cta" onClick={closeMenu}>
          Apply Now <span></span>
        </Link>

        <button
          type="button"
          className={`nav-toggle ${menuOpen ? "open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </nav>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand-logo">
              TRIVOLT<span>HUB</span>
            </Link>

            <p>
              IT Training. Technology Services.
              <br />
              Professional Solutions.
            </p>
          </div>

          <div className="footer-links">
            <div>
              <span>EXPLORE</span>
              <Link to="/training">Training</Link>
              <Link to="/courses">Courses</Link>
              <Link to="/services">Services</Link>
              <Link to="/about">About Us</Link>
            </div>

            <div>
              <span>CONNECT</span>
              <Link to="/updates">Updates</Link>
              <Link to="/apply">Apply</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/privacy">Privacy</Link>
              <Link to="/admin/login">Admin</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>TRIVOLT HUB © {new Date().getFullYear()}</span>
          <span>Technology • Education • Innovation</span>
        </div>
      </footer>
    </div>
  );
}