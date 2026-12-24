import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Phone,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  PackageCheck,
  User
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/report-details.css";

function ReportDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  let reports = [];

  try {
    const savedReports = JSON.parse(
      localStorage.getItem("lostFoundReports") || "[]"
    );

    reports = Array.isArray(savedReports) ? savedReports : [];
  } catch (error) {
    console.error("Could not load reports:", error);
  }

  const report = reports.find(
    (item) => String(item.id) === String(id)
  );

  if (!report) {
    return (
      <div className="details-page">
        <h2>Report Not Found</h2>
        <p>This report could not be found.</p>

        <Link to="/my-reports" className="back-link">
          <ArrowLeft size={18} />
          Back to My Reports
        </Link>
      </div>
    );
  }

  const isOwner =
    (report.userId && user?.id &&
      String(report.userId) === String(user.id)) ||
    (
      report.email &&
      user?.email &&
      report.email.toLowerCase() === user.email.toLowerCase()
    );

  if (!isOwner) {
    return (
      <div className="details-page">
        <h2>Access Denied</h2>
        <p>You are not authorized to view this report.</p>

        <Link to="/my-reports" className="back-link">
          <ArrowLeft size={18} />
          Back to My Reports
        </Link>
      </div>
    );
  }

  const isFoundItem =
    report.reportType?.toLowerCase() === "found";

  const status = report.status || "Pending";
  const normalizedStatus = status.toLowerCase();

  const isPending = normalizedStatus === "pending";
  const isApproved = normalizedStatus === "approved";
  const isRejected = normalizedStatus === "rejected";
  const isReturned = normalizedStatus === "returned";

  const reportDate = report.date || report.itemDate;
  const parsedDate = reportDate
    ? new Date(`${reportDate}T00:00:00`)
    : null;

  const formattedDate = reportDate
    ? parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString()
      : reportDate
    : "Date not provided";

  return (
    <div className="details-page">
      <Link to="/my-reports" className="back-link">
        <ArrowLeft size={18} />
        Back to My Reports
      </Link>

      <div className="details-card">
        <h1>Report Details</h1>

        {report.photo ? (
          <img
            src={report.photo}
            alt={report.itemName || "Reported item"}
            className="details-image"
          />
        ) : (
          <div className="details-image-placeholder">
            <Package size={45} />
            <p>No item photo available</p>
          </div>
        )}

        <h2>{report.itemName || "Unnamed Item"}</h2>

        <span className={`details-status ${normalizedStatus}`}>
          {status}
        </span>

        <div className="details-information">
          <p>
            <Package size={18} />
            <strong>Report Type:</strong>{" "}
            {isFoundItem ? "Found Item" : "Lost Item"}
          </p>

          <p>
            <Package size={18} />
            <strong>Category:</strong>{" "}
            {report.category || "Other"}
          </p>

          <p>
            <MapPin size={18} />
            <strong>Location:</strong>{" "}
            {report.location || "Not provided"}
          </p>

          <p>
            <Calendar size={18} />
            <strong>Date:</strong>{" "}
            {formattedDate}
          </p>

          <p>
            <Phone size={18} />
            <strong>Phone:</strong>{" "}
            {report.phone || "Not provided"}
          </p>
        </div>

        <div className="details-description">
          <h3>Description</h3>
          <p>
            {report.description || "No description provided."}
          </p>
        </div>

        <div className="details-review">
          <h3>Report Review Status</h3>

          {isPending && (
            <p>
              <Clock size={18} />
              Your report is waiting for administrator review.
            </p>
          )}

          {isApproved && (
            <p>
              <CheckCircle size={18} />
              Your report has been approved.
            </p>
          )}

          {isRejected && (
            <p>
              <XCircle size={18} />
              Your report has been rejected.
            </p>
          )}

          {isReturned && (
            <p>
              <PackageCheck size={18} />
              This item has been returned to its owner.
            </p>
          )}

          {(report.reviewReason || report.decisionReason) && (
            <p>
              <strong>Review Reason:</strong>{" "}
              {report.reviewReason || report.decisionReason}
            </p>
          )}

          {report.reviewedBy && (
            <p>
              <User size={18} />
              <strong>Reviewed By:</strong>{" "}
              {report.reviewedBy}
            </p>
          )}

          {report.reviewedAt && (
            <p>
              <Calendar size={18} />
              <strong>Review Date:</strong>{" "}
              {new Date(report.reviewedAt).toLocaleString()}
            </p>
          )}
        </div>

        {isReturned && (
          <div className="details-return-information">
            <h3>Return Information</h3>

            <p>
              <strong>Returned To:</strong>{" "}
              {report.returnedTo || "Not available"}
            </p>

            <p>
              <strong>Returned By:</strong>{" "}
              {report.returnedBy || "Not available"}
            </p>

            <p>
              <strong>Return Date:</strong>{" "}
              {report.returnedAt
                ? new Date(report.returnedAt).toLocaleString()
                : "Not available"}
            </p>
          </div>
        )}

        <p className="details-submission-date">
          Submitted:{" "}
          {report.submittedAt
            ? new Date(report.submittedAt).toLocaleString()
            : "Not available"}
        </p>
      </div>
    </div>
  );
}

export default ReportDetails;