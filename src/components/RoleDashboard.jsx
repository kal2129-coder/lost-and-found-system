import { Link } from "react-router-dom";

export default function RoleDashboard({ user }) {
  const role = (user?.role || "Student").toLowerCase();

  const studentLinks = [
    { title: "Browse Items", path: "/browse-items" },
    { title: "Report an Item", path: "/report-item" },
    { title: "My Reports", path: "/my-reports" },
    { title: "Notifications", path: "/notifications" }
  ];

  const staffLinks = [
    { title: "Browse Items", path: "/browse-items" },
    { title: "Manage Claims", path: "/claims" },
    { title: "Notifications", path: "/notifications" }
  ];

  const adminLinks = [
    ...staffLinks,
    { title: "System Reports", path: "/system-reports" }
  ];

  const links = role === "admin"
    ? adminLinks
    : role === "staff"
      ? staffLinks
      : studentLinks;

  return (
    <section className="role-dashboard">
      <h2>{role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</h2>
      <p>Select an option to continue.</p>

      <div className="dashboard-links">
        {links.map(link => (
          <Link to={link.path} key={link.path} className="dashboard-link">
            {link.title}
            <span>?</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
