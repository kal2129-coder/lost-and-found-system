import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/claim-item.css";

export default function ClaimItem() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [description, setDescription] = useState("");
  const [evidence, setEvidence] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem("currentUser") || "null");

    if (!user) {
      alert("Please login before submitting a claim.");
      navigate("/login");
      return;
    }

    const claims = JSON.parse(localStorage.getItem("claims") || "[]");

    const newClaim = {
      id: Date.now(),
      itemId: id,
      username: user.username,
      description,
      evidence,
      status: "Pending",
      date: new Date().toLocaleDateString()
    };

    localStorage.setItem("claims", JSON.stringify([...claims, newClaim]));

    alert("Your claim was submitted successfully.");
    navigate("/dashboard");
  }

  return (
    <main className="claim-page">
      <div className="claim-card">
        <h1>Claim Found Item</h1>
        <p>Provide details to help verify that this item belongs to you.</p>

        <form onSubmit={handleSubmit}>
          <label>Item ID</label>
          <input value={id || ""} readOnly />

          <label>Describe the item</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe identifying features of your item..."
            required
          />

          <label>Proof of ownership</label>
          <textarea
            value={evidence}
            onChange={e => setEvidence(e.target.value)}
            placeholder="Provide details that can help verify ownership..."
            required
          />

          <button type="submit">Submit Claim</button>
          <button type="button" className="claim-back"
            onClick={() => navigate(-1)}>
            Cancel
          </button>
        </form>
      </div>
    </main>
  );
}
