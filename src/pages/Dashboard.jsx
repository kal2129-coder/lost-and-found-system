import { useNavigate } from "react-router-dom";
import RoleDashboard from "../components/RoleDashboard";
import "../styles/dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("currentUser"));
  } catch {
    user = null;
  }

  function logout() {
    localStorage.removeItem("currentUser");
    navigate("/");
  }

  if (!user) {
    return (
      <main className="dashboard">
        <h2>Login required</h2>
        <p>Please log in to access your dashboard.</p>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Campus Lost & Found</h1>
          <p>Welcome, {user.name || user.username}</p>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      <div className="dashboard-content">
        <RoleDashboard user={user} />
      </div>
    </main>
  );
}
