import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Package, RotateCcw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ItemCard from "../components/ItemCard";
import "../styles/browse-items.css";

const defaultCategories = [
  "Electronics",
  "Documents",
  "Clothing",
  "Bags",
  "Accessories",
  "Keys",
  "Other"
];

function loadCategories() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("lostFoundCategories") || "null"
    );

    if (Array.isArray(saved)) {
      const names = saved
        .map((item) => (typeof item === "string" ? item : item?.name))
        .filter((name) => typeof name === "string" && name.trim() !== "");

      return [...new Set(names)];
    }
  } catch (error) {
    console.error("Error loading categories:", error);
  }

  return defaultCategories;
}

function readJsonArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Error loading ${key}:`, error);
    return [];
  }
}

function BrowseItems() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [reports, setReports] = useState(() =>
    readJsonArray("lostFoundReports")
  );
  const [categories, setCategories] = useState(loadCategories);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState("All");
  const initialParamType = searchParams.get("type")?.toLowerCase();
  const [reportType, setReportType] = useState(
    initialParamType === "lost" || initialParamType === "found"
      ? initialParamType
      : "All"
  );

  useEffect(() => {
    function loadReports() {
      setReports(readJsonArray("lostFoundReports"));
    }

    window.addEventListener("focus", loadReports);
    window.addEventListener("storage", loadReports);

    return () => {
      window.removeEventListener("focus", loadReports);
      window.removeEventListener("storage", loadReports);
    };
  }, []);

  useEffect(() => {
    function updateCategories() {
      setCategories(loadCategories());
    }

    window.addEventListener("focus", updateCategories);
    window.addEventListener("storage", updateCategories);

    return () => {
      window.removeEventListener("focus", updateCategories);
      window.removeEventListener("storage", updateCategories);
    };
  }, []);

  const visibleReports = reports.filter(
    (report) =>
      report.status?.toLowerCase() === "approved" ||
      report.status?.toLowerCase() === "returned"
  );

  const filteredReports = visibleReports.filter((report) => {
    const searchText = search.trim().toLowerCase();

    const itemName = (report.itemName || "").toLowerCase();
    const location = (report.location || "").toLowerCase();
    const description = (report.description || "").toLowerCase();
    const itemCategory = (report.category || "").toLowerCase();

    const matchesSearch =
      itemName.includes(searchText) ||
      location.includes(searchText) ||
      description.includes(searchText) ||
      itemCategory.includes(searchText);

    const matchesCategory =
      category === "All" || itemCategory === category.toLowerCase();

    const type = (report.reportType || "").toLowerCase();
    const matchesType = reportType === "All" || type === reportType;

    return matchesSearch && matchesCategory && matchesType;
  });

  function resetFilters() {
    setSearch("");
    setCategory("All");
    setReportType("All");
    setSearchParams({});
  }

  function isOwnItem(report) {
    return (
      report.userId === user?.id ||
      (report.email &&
        user?.email &&
        report.email.toLowerCase() === user.email.toLowerCase())
    );
  }

  return (
    <div className="cf-browse-shell">
      <Navbar />

      <main className="browse-page">
        <div className="cf-page-banner">
          <div>
            <h1>Browse Lost and Found Items</h1>
            <p>Search for verified items reported at Debre Birhan University.</p>
          </div>
        </div>

        <div className="browse-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by item name, category, description, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="browse-filters">
          <div className="filter-group">
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="type-filter">Report Type</label>
            <select
              id="type-filter"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="All">All Reports</option>
              <option value="lost">Lost Items</option>
              <option value="found">Found Items</option>
            </select>
          </div>

          <button
            type="button"
            className="reset-filter-button"
            onClick={resetFilters}
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>
        </div>

        <div className="browse-results">
          <h2>Search Results ({filteredReports.length})</h2>

          {filteredReports.length === 0 ? (
            <div className="browse-empty">
              <Package size={44} />
              <h3>No Items Found</h3>
              <p>Try another search term or change your filters.</p>
            </div>
          ) : (
            <div className="browse-grid">
              {filteredReports.map((report) => {
                const type = report.reportType?.toLowerCase();
                const status = (report.status || "").toLowerCase();
                const canClaim =
                  type === "found" &&
                  status === "approved" &&
                  !isOwnItem(report);

                return (
                  <ItemCard key={report.id} item={report} canClaim={canClaim} />
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default BrowseItems;
