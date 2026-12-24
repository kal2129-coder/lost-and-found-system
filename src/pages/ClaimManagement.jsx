import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/claim-management.css";

export default function ClaimManagement() {
  const [claims, setClaims] = useState(() =>
    JSON.parse(localStorage.getItem("claims") || "[]")
  );

  function updateStatus(id, status) {
    const updated = claims.map(claim =>
      claim.id === id ? { ...claim, status } : claim
    );

    setClaims(updated);
    localStorage.setItem("claims", JSON.stringify(updated));
  }

  const pending = claims.filter(c => c.status === "Pending").length;

  return (
    <main className="claim-management">
      <header className="management-header">
        <div>
          <h1>Claim Management</h1>
          <p>Review and manage submitted item claims.</p>
        </div>
        <Link to="/dashboard">Back to Dashboard</Link>
      </header>

      <section className="claim-summary">
        <div><strong>{claims.length}</strong><span>Total Claims</span></div>
        <div><strong>{pending}</strong><span>Pending Claims</span></div>
        <div><strong>{claims.filter(c => c.status === "Approved").length}</strong><span>Approved</span></div>
        <div><strong>{claims.filter(c => c.status === "Rejected").length}</strong><span>Rejected</span></div>
      </section>

      <section className="claims-table-section">
        <h2>Submitted Claims</h2>

        {claims.length === 0 ? (
          <p className="empty-claims">No claims have been submitted yet.</p>
        ) : (
          <div className="claims-table-wrapper">
            <table className="claims-table">
              <thead>
                <tr>
                  <th>Claim ID</th>
                  <th>Item ID</th>
                  <th>Username</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(claim => (
                  <tr key={claim.id}>
                    <td>{claim.id}</td>
                    <td>{claim.itemId}</td>
                    <td>{claim.username}</td>
                    <td>{claim.date}</td>
                    <td>
                      <span className={`claim-status ${claim.status.toLowerCase()}`}>
                        {claim.status}
                      </span>
                    </td>
                    <td>
                      {claim.status === "Pending" ? (
                        <div className="claim-actions">
                          <button onClick={() => updateStatus(claim.id, "Approved")}>
                            Approve
                          </button>
                          <button className="reject-button"
                            onClick={() => updateStatus(claim.id, "Rejected")}>
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span>Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
