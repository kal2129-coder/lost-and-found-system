import { Link } from "react-router-dom";
import "../styles/system-reports.css";

export default function SystemReports() {
  const items = JSON.parse(localStorage.getItem("items") || "[]");
  const claims = JSON.parse(localStorage.getItem("claims") || "[]");

  const lostItems = items.filter(item => item.type === "Lost").length;
  const foundItems = items.filter(item => item.type === "Found").length;
  const pendingClaims = claims.filter(c => c.status === "Pending").length;
  const approvedClaims = claims.filter(c => c.status === "Approved").length;
  const rejectedClaims = claims.filter(c => c.status === "Rejected").length;

  const statistics = [
    { label: "Total Items", value: items.length },
    { label: "Lost Items", value: lostItems },
    { label: "Found Items", value: foundItems },
    { label: "Total Claims", value: claims.length },
    { label: "Pending Claims", value: pendingClaims },
    { label: "Approved Claims", value: approvedClaims },
    { label: "Rejected Claims", value: rejectedClaims }
  ];

  return (
    <main className="system-reports">
      <header className="reports-header">
        <div>
          <h1>System Reports</h1>
          <p>Overview of Lost and Found system activities.</p>
        </div>
        <Link to="/dashboard">Back to Dashboard</Link>
      </header>

      <section className="reports-summary">
        {statistics.map(stat => (
          <article className="report-stat-card" key={stat.label}>
            <h2>{stat.value}</h2>
            <p>{stat.label}</p>
          </article>
        ))}
      </section>

      <section className="reports-details">
        <h2>Claim Status Summary</h2>

        <div className="report-row">
          <span>Pending</span>
          <strong>{pendingClaims}</strong>
        </div>

        <div className="report-row">
          <span>Approved</span>
          <strong>{approvedClaims}</strong>
        </div>

        <div className="report-row">
          <span>Rejected</span>
          <strong>{rejectedClaims}</strong>
        </div>
      </section>

      <p className="report-date">
        Report generated: {new Date().toLocaleString()}
      </p>
    </main>
  );
}
