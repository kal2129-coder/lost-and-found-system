import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Package,
  HandHeart,
  ShieldCheck,
  Lock
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { canViewProtectedMedia } from "../utils/itemSecurity";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/browse-items.css";
import "../styles/item-details.css";

function PublicItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);

  useEffect(() => {
    function loadItem() {
      try {
        const reports = JSON.parse(
          localStorage.getItem("lostFoundReports") || "[]"
        );

        const foundItem = Array.isArray(reports)
          ? reports.find(
              (report) => String(report.id) === String(id)
            )
          : null;

        setItem(foundItem || null);
      } catch (error) {
        console.error("Could not load item:", error);
        setItem(null);
      }
    }

    loadItem();

    window.addEventListener("focus", loadItem);

    return () => {
      window.removeEventListener("focus", loadItem);
    };
  }, [id]);

  if (!item) {
    return (
      <div className="cf-browse-shell">
        <Navbar />
        <main className="item-details-page">
          <div className="browse-empty">
            <h2>Item Not Found</h2>
            <p>This item may have been removed or does not exist.</p>
            <Link to="/browse-items" className="back-link">
              <ArrowLeft size={18} />
              Back to Browse Items
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isFound =
    item.reportType?.toLowerCase() === "found";

  const itemStatus = item.status || "Pending";

  const isApproved =
    itemStatus.toLowerCase() === "approved";

  const isReturned =
    itemStatus.toLowerCase() === "returned";

  const isOwnReport =
    user &&
    (
      (item.userId && item.userId === user.id) ||
      (
        item.email &&
        item.email.toLowerCase() === user.email?.toLowerCase()
      )
    );

  const canSeePrivateMedia = canViewProtectedMedia(item, user);

  const rawDate = item.date || item.itemDate;
  const parsedDate = rawDate ? new Date(`${rawDate}T00:00:00`) : null;
  const formattedDate = rawDate
    ? parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString()
      : rawDate
    : "Date not provided";

  return (
    <div className="cf-browse-shell">
      <Navbar />
      <main className="item-details-page">
        <Link to="/browse-items" className="back-link">
          <ArrowLeft size={18} />
          Back to Browse Items
        </Link>

      <div className="item-details-card">
        {item.photo && canSeePrivateMedia ? (
          <div className="item-details-media-wrap">
            <img
              src={item.photo}
              alt={item.itemName || "Reported item"}
              className="item-details-image"
            />
            {isFound && (
              <span className="item-private-media-tag">
                <ShieldCheck size={14} />
                Private Verification Photo (Authorized View Only)
              </span>
            )}
          </div>
        ) : item.photo && isFound ? (
          <div className="item-details-placeholder item-details-protected">
            <div className="item-protected-icon">
              <ShieldCheck size={40} />
            </div>
            <h3>Photo Protected for Security</h3>
            <p>
              To prevent false claims, the photo of this found item is hidden
              from public view. Only the reporter and authorized university
              staff can view it to verify ownership claims.
            </p>
          </div>
        ) : (
          <div className="item-details-placeholder">
            <Package size={55} />
            <p>No item photo available</p>
          </div>
        )}

        <div className="item-details-content">
          <span
            className={`browse-type ${
              item.reportType?.toLowerCase() || ""
            }`}
          >
            {isFound ? "Found Item" : "Lost Item"}
          </span>

          <h1>{item.itemName || "Unnamed Item"}</h1>

          <p>
            <strong>Report Type:</strong>{" "}
            {item.reportType || "Not provided"}
          </p>

          <p>
            <strong>Item Status:</strong>{" "}
            <span className={isReturned ? "returned-status" : ""}>
              {itemStatus}
            </span>
          </p>

          <p>
            <Package size={17} />
            <strong> Category:</strong>{" "}
            {item.category || "Other"}
          </p>

          <p>
            <MapPin size={17} />
            <strong> Location:</strong>{" "}
            {item.location || "Location not provided"}
          </p>

          <p>
            <Calendar size={17} />
            <strong> Date:</strong>{" "}
            {formattedDate}
          </p>

          <div className="item-details-description">
            <h3>
              {isFound && !canSeePrivateMedia ? (
                <span className="item-desc-locked-title">
                  <Lock size={14} /> Identifying Details Protected
                </span>
              ) : (
                "Description"
              )}
            </h3>
            {isFound && !canSeePrivateMedia ? (
              <p>
                Specific identifying details (color, marks, serial numbers, or
                contents) are kept confidential. To claim this item, describe
                these details in your ownership claim so Campus Security can
                verify that it belongs to you.
              </p>
            ) : (
              <p>
                {item.description || "No description provided."}
              </p>
            )}
          </div>

          {/* Claim button only for approved found items */}
          {isFound &&
            isApproved &&
            !isOwnReport &&
            !isReturned && (
              user ? (
                <Link
                  to={`/claim/${item.id}`}
                  className="browse-details-btn"
                >
                  <HandHeart size={18} />
                  Claim This Item
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="browse-details-btn"
                >
                  Log in to Claim This Item
                </Link>
              )
            )}

          {isOwnReport && (
            <p className="item-owner-message">
              You cannot claim an item that you reported yourself.
            </p>
          )}

          {isReturned && (
            <p className="item-owner-message">
              This item has already been returned to its owner.
            </p>
          )}

          {isFound && !isApproved && !isReturned && (
            <p className="item-owner-message">
              This item is not yet approved for claiming.
            </p>
          )}
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
}

export default PublicItemDetails;