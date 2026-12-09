import { Link } from "react-router-dom";
import "../styles/NotFound.css";

export default function NotFound() {
  return (
    <div className="notfound-page">
      <main className="notfound-content">
        <span className="notfound-label">ERROR / 404</span>

        <h1>Page not found.</h1>

        <p>
          The page you are looking for doesn't exist or may have been moved.
        </p>

        <Link to="/" className="notfound-button">
          ← Back to home
        </Link>
      </main>
    </div>
  );
}