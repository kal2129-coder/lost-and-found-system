
import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Upload, ShieldCheck, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { verifyImageSignature } from "../utils/itemSecurity";

import "../styles/report.css";

const defaultCategories = [
  "Electronics",
  "Documents",
  "Clothing",
  "Bags",
  "Accessories",
  "Keys",
  "Other"
];

const MAX_IMAGE_SIZE = 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif"
];

function getSavedCategories() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("lostFoundCategories") || "null"
    );

    if (Array.isArray(saved)) {
      const names = saved
        .map((item) =>
          typeof item === "string" ? item : item?.name
        )
        .filter(
          (name) =>
            typeof name === "string" &&
            name.trim() !== ""
        )
        .map((name) => name.trim());

      return [...new Set(names)];
    }
  } catch (error) {
    console.error("Could not load categories:", error);
  }

  return defaultCategories;
}

function getTodayString() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
}

function ReportItem() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const initialType =
    searchParams.get("type")?.toLowerCase() === "found" ? "Found" : "Lost";

  const [categories, setCategories] = useState(getSavedCategories);

  const [reportType, setReportType] = useState(initialType);
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const fileInputRef = useRef(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const todayString = getTodayString();

  useEffect(() => {
    function updateCategories() {
      setCategories(getSavedCategories());
    }

    window.addEventListener("focus", updateCategories);
    window.addEventListener("storage", updateCategories);

    return () => {
      window.removeEventListener("focus", updateCategories);
      window.removeEventListener("storage", updateCategories);
    };
  }, []);

  // VALIDATION FUNCTIONS

  function validateItemName(value) {
    const name = value.trim().replace(/\s+/g, " ");

    const pattern =
      /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}\s.,'’()&/-]*$/u;

    return (
      name.length >= 2 &&
      name.length <= 100 &&
      /[\p{L}\p{N}]/u.test(name) &&
      pattern.test(name)
    );
  }

  function validateDescription(value) {
    const text = value.trim();

    return (
      text.length >= 10 &&
      text.length <= 1000 &&
      /[\p{L}\p{N}]/u.test(text)
    );
  }

  function validateLocation(value) {
    const text = value.trim().replace(/\s+/g, " ");

    const pattern =
      /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}\s.,'’()&/-]*$/u;

    return (
      text.length >= 2 &&
      text.length <= 120 &&
      /[\p{L}\p{N}]/u.test(text) &&
      pattern.test(text)
    );
  }

  function validatePhone(number) {
    return /^(09|07)\d{8}$|^\+251(9|7)\d{8}$/.test(number);
  }

  function validateDate(value) {
    if (!value || value > todayString) {
      return false;
    }

    const selectedDate = new Date(`${value}T00:00:00`);

    return (
      !Number.isNaN(selectedDate.getTime()) &&
      selectedDate.toISOString().slice(0, 10) === value
    );
  }

  // PHOTO UPLOAD (with MIME + binary magic-byte verification)

  async function handlePhotoChange(event) {
    const inputEl = event.target;
    const file = inputEl.files?.[0];

    setError("");
    setSuccess("");
    setPhoto("");
    setPhotoFile(null);

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError(
        "Invalid image format. Please upload JPG, PNG, WEBP or GIF."
      );

      inputEl.value = "";
      return;
    }

    if (file.size === 0) {
      setError("The selected image is empty.");
      inputEl.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Photo must not exceed 1 MB.");
      inputEl.value = "";
      return;
    }

    const isAuthenticImage = await verifyImageSignature(file);

    if (!isAuthenticImage) {
      setError(
        "Security check failed: the selected file is not a valid JPG, PNG, WEBP, or GIF image."
      );
      inputEl.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setError("Unable to process the selected image.");
        return;
      }

      setPhoto(reader.result);
      setPhotoFile(file);
      setError("");
    };

    reader.onerror = () => {
      setPhoto("");
      setPhotoFile(null);
      setError("Unable to read the selected photo.");
      inputEl.value = "";
    };

    reader.readAsDataURL(file);
  }

  function clearPhoto() {
    setPhoto("");
    setPhotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // RESET FORM

  function resetForm(formElement) {
    setReportType("Lost");
    setItemName("");
    setCategory("");
    setDescription("");
    setLocation("");
    setPhone("");
    setDate("");
    setPhoto("");
    setPhotoFile(null);

    formElement.reset();
  }

  // SUBMIT REPORT

  function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!user) {
      setError("Please log in before submitting a report.");
      return;
    }

    if (
      reportType !== "Lost" &&
      reportType !== "Found"
    ) {
      setError("Please select a valid report type.");
      return;
    }

    const cleanItemName = itemName.trim().replace(/\s+/g, " ");
    const cleanDescription = description.trim();
    const cleanLocation = location.trim().replace(/\s+/g, " ");
    const cleanPhone = phone.trim();

    if (!validateItemName(cleanItemName)) {
      setError(
        "Invalid item name. Enter 2–100 characters using letters or numbers. Names like iPhone 15 are allowed."
      );
      return;
    }

    if (!category || !categories.includes(category)) {
      setError("Please select a valid item category.");
      return;
    }

    if (!validateDescription(cleanDescription)) {
      setError(
        "Description must contain 10–1000 characters and include letters or numbers."
      );
      return;
    }

    if (!validateLocation(cleanLocation)) {
      setError(
        "Enter a valid location using 2–120 letters or numbers. A location cannot contain only symbols."
      );
      return;
    }

    if (!validateDate(date)) {
      setError(
        "Please select a valid date that is not in the future."
      );
      return;
    }

    if (!validatePhone(cleanPhone)) {
      setError(
        "Enter a valid Ethiopian phone number, e.g. 0912345678 or +251912345678."
      );
      return;
    }

    if (photoFile) {
      if (!ALLOWED_IMAGE_TYPES.includes(photoFile.type)) {
        setError("Please upload a valid image file.");
        return;
      }

      if (
        photoFile.size === 0 ||
        photoFile.size > MAX_IMAGE_SIZE
      ) {
        setError("Photo must be greater than 0 bytes and not exceed 1 MB.");
        return;
      }

      if (!photo) {
        setError(
          "Please wait for the selected photo to finish processing."
        );
        return;
      }
    }

    const newReport = {
      id: crypto.randomUUID(),

      reportType,
      itemName: cleanItemName,
      category,
      description: cleanDescription,
      location: cleanLocation,
      phone: cleanPhone,

      date,
      itemDate: date,

      photo,
      photoVisibility: reportType === "Found" ? "restricted" : "public",

      userId: user.id,
      email: user.email,
      reporterName: user.fullName,
      reporterRole: user.role,

      status: "Pending",
      submittedAt: new Date().toISOString()
    };

    try {
      const savedReports = JSON.parse(
        localStorage.getItem("lostFoundReports") || "[]"
      );

      if (!Array.isArray(savedReports)) {
        throw new Error("Saved reports data is invalid.");
      }

      savedReports.push(newReport);

      localStorage.setItem(
        "lostFoundReports",
        JSON.stringify(savedReports)
      );

      setSuccess(
        "Your report has been saved successfully!"
      );

      resetForm(event.currentTarget);

    } catch (err) {
      console.error("Report saving error:", err);

      setError(
        "Unable to save your report. Please check your browser storage."
      );
    }
  }

  return (
    <div className="report-page">
      <div className="report-container">

        <Link to="/dashboard" className="report-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <h1>Report an Item</h1>

        <p>
          Provide accurate information about the item you lost or found.
        </p>

        <form
          className="report-form"
          onSubmit={handleSubmit}
          noValidate
        >

          <label>Report Type</label>

          <select
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value);
              setError("");
            }}
            required
          >
            <option value="Lost">I Lost an Item</option>
            <option value="Found">I Found an Item</option>
          </select>

          <label>Item Name</label>

          <input
            type="text"
            value={itemName}
            onChange={(e) => {
              setItemName(e.target.value);
              setError("");
            }}
            placeholder="Example: Student ID Card or iPhone 15"
            minLength={2}
            maxLength={100}
            required
          />

          <small>
            Use 2–100 characters. Letters and numbers are allowed.
          </small>

          <label>Item Category</label>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setError("");
            }}
            required
          >
            <option value="">Select category</option>

            {categories.map((categoryName) => (
              <option
                key={categoryName}
                value={categoryName}
              >
                {categoryName}
              </option>
            ))}
          </select>

          <label>Description</label>

          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError("");
            }}
            placeholder="Describe the item's color, brand, and identifying features..."
            rows="4"
            minLength={10}
            maxLength={1000}
            required
          />

          <small>
            Enter at least 10 characters and no more than 1000.
          </small>

          <label>Location</label>

          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setError("");
            }}
            placeholder="Example: University Library"
            minLength={2}
            maxLength={120}
            required
          />

          <label>Date Lost / Found</label>

          <input
            type="date"
            value={date}
            max={todayString}
            onChange={(e) => {
              setDate(e.target.value);
              setError("");
            }}
            required
          />

          <label>Ethiopian Mobile Phone Number</label>

          <input
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setError("");
            }}
            placeholder="0912345678"
            maxLength={13}
            required
          />

          <small>
            Accepted: 09XXXXXXXX, 07XXXXXXXX,
            +2519XXXXXXXX, +2517XXXXXXXX
          </small>

          <label>
            Upload Item Photo (Optional)
          </label>

          {reportType === "Found" && (
            <div className="report-security-notice" role="note">
              <ShieldCheck size={18} />
              <span>
                <strong>Private Verification Protection:</strong> Photos and
                detailed descriptions of <strong>Found</strong> items are hidden
                from the public. Only you, Administrators, and Security Officers
                can view them to prevent fraudulent claims.
              </span>
            </div>
          )}

          <div className="report-upload">
            <Upload size={25} />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handlePhotoChange}
            />
          </div>

          {photo && (
            <div className="report-photo-preview">
              <img
                src={photo}
                alt="Selected item preview"
              />
              <button
                type="button"
                className="report-photo-remove"
                onClick={clearPhoto}
              >
                <X size={15} /> Remove Photo
              </button>
            </div>
          )}

          <small>
            Accepted formats: JPG, PNG, WEBP and GIF.
            Maximum photo size: 1 MB.
          </small>

          {error && (
            <p style={{ color: "red" }} role="alert">
              {error}
            </p>
          )}

          {success && (
            <p style={{ color: "green" }} role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="report-submit"
          >
            Submit Report
          </button>

        </form>
      </div>
    </div>
  );
}

export default ReportItem;
