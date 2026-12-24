
import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Package,
  RefreshCw
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/claim-management.css";

function getStoredReports() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("lostFoundReports") || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not load reports:", error);
    return [];
  }
}

function ItemManagement() {
  const { user } = useAuth();

  const [reports, setReports] = useState(getStoredReports);
  const [message, setMessage] = useState("");
  const [reasons, setReasons] = useState({});
  const [filter, setFilter] = useState("All");

  const hasAccess = [
    "Super Administrator",
    "Administrator"
  ].includes(user?.role);

  const loadReports = useCallback(() => {
    setReports(getStoredReports());
  }, []);

  useEffect(() => {
    window.addEventListener("focus", loadReports);
    window.addEventListener("storage", loadReports);

    return () => {
      window.removeEventListener("focus", loadReports);
      window.removeEventListener("storage", loadReports);
    };
  }, [loadReports]);

  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleDecision(reportId, decision) {
    const reason = (reasons[reportId] || "").trim();

    if (decision === "Rejected" && reason.length < 5) {
      setMessage(
        "Please provide a rejection reason of at least 5 characters."
      );
      return;
    }

    let currentReports;

    try {
      currentReports = JSON.parse(
        localStorage.getItem("lostFoundReports") || "[]"
      );

      if (!Array.isArray(currentReports)) {
        currentReports = [];
      }
    } catch {
      setMessage("Unable to read item reports.");
      return;
    }

    const report = currentReports.find(
      (item) => String(item.id) === String(reportId)
    );

    if (!report) {
      setMessage("Report not found. Please refresh the page.");
      loadReports();
      return;
    }

    const currentStatus = String(report.status || "Pending").toLowerCase();

    if (currentStatus === "returned") {
      setMessage("A returned item cannot be reviewed again.");
      return;
    }

    if (["approved", "rejected"].includes(currentStatus)) {
      setMessage("This report has already been reviewed.");
      return;
    }

    const updatedReports = currentReports.map((item) =>
      String(item.id) === String(reportId)
        ? {
            ...item,
            status: decision,
            reviewReason: reason,
            reviewedBy: user.fullName,
            reviewedAt: new Date().toISOString()
          }
        : item
    );

    try {
      localStorage.setItem(
        "lostFoundReports",
        JSON.stringify(updatedReports)
      );

      setReports(updatedReports);

      const notification = {
        id: crypto.randomUUID(),
        userId: report.userId || null,
        email: report.email || "",
        title:
          decision === "Approved"
            ? "Item Report Approved"
            : "Item Report Rejected",
        message:
          decision === "Approved"
            ? `Your ${report.reportType || ""} item report for "${report.itemName}" has been approved. It can now appear in Browse Items.`
            : `Your ${report.reportType || ""} item report for "${report.itemName}" has been rejected. Reason: ${reason}`,
        relatedItemId: report.id,
        createdAt: new Date().toISOString(),
        read: false
      };

      try {
        const savedNotifications = JSON.parse(
          localStorage.getItem("lostFoundNotifications") || "[]"
        );

        const notifications = Array.isArray(savedNotifications)
          ? savedNotifications
          : [];

        notifications.unshift(notification);

        localStorage.setItem(
          "lostFoundNotifications",
          JSON.stringify(notifications)
        );

        setMessage(
          `Item report ${decision.toLowerCase()} successfully. A notification was sent to the reporter.`
        );
      } catch (notificationError) {
        console.error("Could not save notification:", notificationError);
        setMessage(
          `Item report ${decision.toLowerCase()} successfully, but the notification could not be saved.`
        );
      }
    } catch (error) {
      console.error("Could not save review:", error);
      setMessage("Unable to save the decision.");
    }
  }

  const filteredReports = reports.filter((report) => {
    const status = report.status || "Pending";
    return (
      filter === "All" ||
      status.toLowerCase() === filter.toLowerCase()
    );
  });

  return (
    <div className="claim-management-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="claim-management-header">
        <h1>Item Management</h1>
        <p>Review and approve Lost and Found item reports.</p>

        <button
          type="button"
          className="refresh-claims-button"
          onClick={() => {
            loadReports();
            setMessage("Item reports refreshed.");
          }}
        >
          <RefreshCw size={17} />
          Refresh Reports
        </button>
      </div>

      {message && (
        <div className="claim-management-message" role="status">
          {message}
        </div>
      )}

      <div className="filter-group">
        <label htmlFor="item-status-filter">Filter by status</label>
        <select
          id="item-status-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Reports</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Returned">Returned</option>
        </select>
      </div>

      <h2>Item Reports ({filteredReports.length})</h2>

      {filteredReports.length === 0 ? (
        <div className="no-claims">
          <Package size={40} />
          <h2>No Item Reports Found</h2>
          <p>There are no reports under this status.</p>
        </div>
      ) : (
        <div className="claim-management-list">
          {filteredReports.map((report) => {
            const status = report.status || "Pending";

            const canReview = ![
              "approved",
              "rejected",
              "returned"
            ].includes(status.toLowerCase());

            return (
              <div className="claim-management-card" key={report.id}>
                <div className="claim-card-header">
                  <h2>{report.itemName || "Unnamed Item"}</h2>
                  <span className={`claim-status ${status.toLowerCase()}`}>
                    {status}
                  </span>
                </div>

                <p><strong>Report Type:</strong> {report.reportType}</p>
                <p><strong>Category:</strong> {report.category}</p>
                <p><strong>Location:</strong> {report.location}</p>
                <p>
                  <strong>Date:</strong>{" "}
                  {report.date || report.itemDate || "Not provided"}
                </p>
                <p>
                  <strong>Reporter:</strong>{" "}
                  {report.reporterName || "Not provided"}
                </p>
                <p><strong>Email:</strong> {report.email || "Not provided"}</p>
                <p><strong>Phone:</strong> {report.phone || "Not provided"}</p>

                <div className="claim-proof">
                  <h3>Description</h3>
                  <p>{report.description || "No description provided."}</p>

                  {report.photo && (
                    <img
                      src={report.photo}
                      alt={report.itemName}
                      style={{
                        width: "150px",
                        maxHeight: "150px",
                        objectFit: "cover",
                        borderRadius: "8px"
                      }}
                    />
                  )}
                </div>

                {canReview ? (
                  <div className="claim-review">
                    <label htmlFor={`reason-${report.id}`}>
                      Review reason
                    </label>

                    <textarea
                      id={`reason-${report.id}`}
                      rows="3"
                      value={reasons[report.id] || ""}
                      onChange={(e) =>
                        setReasons((previous) => ({
                          ...previous,
                          [report.id]: e.target.value
                        }))
                      }
                      placeholder="Enter a reason for your decision..."
                    />

                    <div className="claim-review-buttons">
                      <button
                        type="button"
                        className="approve-claim-button"
                        onClick={() =>
                          handleDecision(report.id, "Approved")
                        }
                      >
                        <CheckCircle size={18} />
                        Approve
                      </button>

                      <button
                        type="button"
                        className="reject-claim-button"
                        onClick={() =>
                          handleDecision(report.id, "Rejected")
                        }
                      >
                        <XCircle size={18} />
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="claim-decision">
                    <p>
                      <strong>Reviewed by:</strong>{" "}
                      {report.reviewedBy || "Not available"}
                    </p>
                    <p>
                      <strong>Review reason:</strong>{" "}
                      {report.reviewReason || "Not provided"}
                    </p>

                    {report.reviewedAt && (
                      <p>
                        <strong>Review date:</strong>{" "}
                        {new Date(report.reviewedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ItemManagement;
