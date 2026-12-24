import { Link } from "react-router-dom";
import "../styles/home.css";

export default function Home() {
  return (
    <div className="home-page">
      <nav className="home-nav">
        <h2>Campus Lost & Found</h2>
        <div>
          <Link to="/">Home</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/notifications">Notifications</Link>
        </div>
      </nav>

      <section className="home-hero">
        <span className="home-label">CAMPUS LOST & FOUND SYSTEM</span>
        <h1>Lost Something?<br />Let's Find It.</h1>
        <p>
          A campus platform that helps students report lost belongings,
          find discovered items, and manage ownership claims.
        </p>
        <div className="home-actions">
          <Link to="/dashboard" className="home-primary">
            Open Dashboard
          </Link>
          <Link to="/claims" className="home-secondary">
            View Claims
          </Link>
        </div>
      </section>

      <section className="home-features">
        <article>
          <h3>Report Lost Items</h3>
          <p>Keep track of belongings reported missing on campus.</p>
        </article>
        <article>
          <h3>Manage Claims</h3>
          <p>Review claims and follow their approval status.</p>
        </article>
        <article>
          <h3>Stay Updated</h3>
          <p>Check notifications for important system updates.</p>
        </article>
      </section>

      <footer className="home-footer">
        Campus Lost & Found Management System Â© 2026
      </footer>
    </div>
  );
}
