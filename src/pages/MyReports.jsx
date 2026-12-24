import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PlusCircle,
  Package,
  MapPin,
  Calendar,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  PackageCheck,
  ArrowLeft
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/my-reports.css";

function MyReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);

  useEffect(() => {
    function loadReports() {
      try {
        const savedReports = JSON.parse(
          localStorage.getItem("lostFoundReports") || "[]"
        );

        if (!Array.isArray(savedReports)) {
          setReports([]);
          return;
        }

        const userReports = savedReports.filter((report) => {
          return (
            (report.userId && report.userId === user?.id) ||
            (
              report.email &&
              user?.email &&
              report.email.toLowerCase() === user.email.toLowerCase()
            )
          );
        });

        setReports(userReports);
      } catch (error) {
        console.error("Unable to load reports:", error);
        setReports([]);
      }
    }

    loadReports();

    window.addEventListener("focus", loadReports);
    window.addEventListener("storage", loadReports);

    return () => {
      window.removeEventListener("focus", loadReports);
      window.removeEventListener("storage", loadReports);
    };
  }, [user]);

  const pendingReports = reports.filter(
    (report) => (report.status || "Pending").toLowerCase() === "pending"
  );

  const approvedReports = reports.filter(
    (report) => report.status?.toLowerCase() === "approved"
  );

  const rejectedReports = reports.filter(
    (report) => report.status?.toLowerCase() === "rejected"
  );

  const returnedReports = reports.filter(
    (report) => report.status?.toLowerCase() === "returned"
  );

  return (
    <div className="my-reports-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="my-reports-header">
        <div>
          <h1>My Reports</h1>
          <p>
            View and track the lost and found items you have reported.
          </p>
        </div>

        <Link to="/report" className="new-report-btn">
          <PlusCircle size={18} />
          Create New Report
        </Link>
      </div>

      <div className="reports-summary">
        <div className="summary-card">
          <Package size={24} />
          <div>
            <h3>{reports.length}</h3>
            <p>Total Reports</p>
          </div>
        </div>

        <div className="summary-card">
          <Clock size={24} />
          <div>
            <h3>{pendingReports.length}</h3>
            <p>Pending Reports</p>
          </div>
        </div>

        <div className="summary-card">
          <CheckCircle size={24} />
          <div>
            <h3>{approvedReports.length}</h3>
            <p>Approved Reports</p>
          </div>
        </div>

        <div className="summary-card">
          <XCircle size={24} />
          <div>
            <h3>{rejectedReports.length}</h3>
            <p>Rejected Reports</p>
          </div>
        </div>

        <div className="summary-card">
          <PackageCheck size={24} />
          <div>
            <h3>{returnedReports.length}</h3>
            <p>Returned Reports</p>
          </div>
        </div>
      </div>

      <div className="reports-list">
        <h2>My Submitted Reports</h2>

        {reports.length === 0 ? (
          <div className="empty-reports">
            <Package size={48} />
            <h3>No Reports Yet</h3>
            <p>
              You have not submitted any reports using this account.
            </p>

            <Link to="/report" className="new-report-btn">
              Submit Your First Report
            </Link>
          </div>
        ) : (
          <div className="report-cards">
            {reports.map((report) => {
              const reportDate = report.date || report.itemDate;
              const parsedDate = reportDate
                ? new Date(`${reportDate}T00:00:00`)
                : null;

              const formattedDate = reportDate
                ? parsedDate && !Number.isNaN(parsedDate.getTime())
                  ? parsedDate.toLocaleDateString()
                  : reportDate
                : "Date not provided";

              const reportType =
                report.reportType?.toLowerCase() === "lost"
                  ? "Lost Item"
                  : "Found Item";

              return (
                <div className="report-card" key={report.id}>
                  {report.photo ? (
                    <img
                      src={report.photo}
                      alt={report.itemName || "Reported item"}
                      className="report-image"
                    />
                  ) : (
                    <div className="report-image-placeholder">
                      <Package size={40} />
                    </div>
                  )}

                  <div className="report-card-content">
                    <div className="report-card-title">
                      <h3>{report.itemName || "Unnamed Item"}</h3>

                      <span
                        className={`report-status ${
                          (report.status || "Pending").toLowerCase()
                        }`}
                      >
                        {report.status || "Pending"}
                      </span>
                    </div>

                    <p className="report-type">{reportType}</p>

                    <p>
                      <Package size={15} />
                      {report.category || "Other"}
                    </p>

                    <p>
                      <MapPin size={15} />
                      {report.location || "Location not provided"}
                    </p>

                    <p>
                      <Calendar size={15} />
                      {formattedDate}
                    </p>

                    <Link
                      to={`/my-reports/${report.id}`}
                      className="view-report-btn"
                    >
                      <Eye size={16} />
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyReports;