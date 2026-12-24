
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  X
} from "lucide-react";

import "../styles/category-management.css";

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
      return saved
        .map((item, index) => {
          if (typeof item === "string") {
            return {
              id: `legacy-${index}-${item}`,
              name: item.trim()
            };
          }

          if (item && typeof item.name === "string") {
            return {
              id: item.id || `legacy-${index}`,
              name: item.name.trim()
            };
          }

          return null;
        })
        .filter((item) => item && item.name);
    }
  } catch (error) {
    console.error("Could not load categories:", error);
  }

  return defaultCategories.map((name, index) => ({
    id: `default-${index}`,
    name
  }));
}

function validateCategoryName(value) {
  const name = value.trim().replace(/\s+/g, " ");

  const pattern =
    /^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u;

  return (
    name.length >= 2 &&
    name.length <= 40 &&
    pattern.test(name)
  );
}

function CategoryManagement() {
  const { user } = useAuth();

  const [categories, setCategories] = useState(loadCategories);
  const [categoryName, setCategoryName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const hasAccess = [
    "Super Administrator",
    "Administrator"
  ].includes(user?.role);

  useEffect(() => {
    if (!hasAccess) return;

    try {
      localStorage.setItem(
        "lostFoundCategories",
        JSON.stringify(categories)
      );
    } catch (error) {
      console.error("Category storage error:", error);
    }
  }, [categories, hasAccess]);

  if (!hasAccess) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleSubmit(event) {
    event.preventDefault();

    setMessage("");

    const trimmedName = categoryName.trim().replace(/\s+/g, " ");

    if (!trimmedName) {
      setMessage("Please enter a category name.");
      setMessageType("error");
      return;
    }

    if (!validateCategoryName(trimmedName)) {
      setMessage(
        "Category names must be 2–40 characters and contain only letters, spaces, hyphens, or apostrophes."
      );
      setMessageType("error");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === trimmedName.toLowerCase() &&
        category.id !== editingId
    );

    if (duplicate) {
      setMessage("This category already exists.");
      setMessageType("error");
      return;
    }

    if (editingId) {
      setCategories((previous) =>
        previous.map((category) =>
          category.id === editingId
            ? { ...category, name: trimmedName }
            : category
        )
      );

      setMessage("Category updated successfully.");
    } else {
      const newCategory = {
        id: crypto.randomUUID(),
        name: trimmedName
      };

      setCategories((previous) => [
        ...previous,
        newCategory
      ]);

      setMessage("Category added successfully.");
    }

    setMessageType("success");
    setCategoryName("");
    setEditingId(null);
  }

  function handleEdit(category) {
    setCategoryName(category.name);
    setEditingId(category.id);
    setMessage("");
  }

  function handleCancel() {
    setCategoryName("");
    setEditingId(null);
    setMessage("");
  }

  function handleDelete(category) {
    let reports;

    try {
      reports = JSON.parse(
        localStorage.getItem("lostFoundReports") || "[]"
      );

      if (!Array.isArray(reports)) {
        throw new Error("Invalid report data");
      }
    } catch (error) {
      console.error("Report data error:", error);
      setMessage("Unable to check item reports.");
      setMessageType("error");
      return;
    }

    const categoryInUse = reports.some(
      (report) =>
        report.category?.toLowerCase() ===
        category.name.toLowerCase()
    );

    if (categoryInUse) {
      setMessage(
        "Cannot delete this category because items are using it."
      );
      setMessageType("error");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    setCategories((previous) =>
      previous.filter((item) => item.id !== category.id)
    );

    if (editingId === category.id) {
      handleCancel();
    }

    setMessage("Category deleted successfully.");
    setMessageType("success");
  }

  return (
    <div className="category-management">
      <Link to="/dashboard" className="category-back">
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <h1>Category Management</h1>

      <p className="category-subtitle">
        Add, edit, and manage lost and found item categories.
      </p>

      <form
        className="category-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <h2>
          {editingId ? "Edit Category" : "Add New Category"}
        </h2>

        <input
          type="text"
          className="category-input"
          placeholder="Enter category name"
          value={categoryName}
          onChange={(event) =>
            setCategoryName(event.target.value)
          }
          maxLength={40}
          required
        />

        <button
          type="submit"
          className="category-button category-primary"
        >
          {editingId ? (
            <>
              <Save size={17} />
              Update Category
            </>
          ) : (
            <>
              <Plus size={17} />
              Add Category
            </>
          )}
        </button>

        {editingId && (
          <button
            type="button"
            className="category-button category-cancel"
            onClick={handleCancel}
          >
            <X size={17} />
            Cancel
          </button>
        )}

        {message && (
          <p
            className="category-message"
            role="alert"
            style={{
              color: messageType === "success" ? "green" : "red"
            }}
          >
            {message}
          </p>
        )}
      </form>

      <h2>Existing Categories ({categories.length})</h2>

      <div className="category-list">
        {categories.length === 0 ? (
          <p>No categories available.</p>
        ) : (
          categories.map((category) => (
            <div
              className="category-item"
              key={category.id}
            >
              <strong>{category.name}</strong>

              <div className="category-actions">
                <button
                  type="button"
                  className="category-button category-edit"
                  onClick={() => handleEdit(category)}
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  className="category-button category-delete"
                  onClick={() => handleDelete(category)}
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CategoryManagement;
