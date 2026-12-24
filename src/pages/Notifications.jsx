import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/notifications.css";

export default function Notifications() {
  const user = JSON.parse(localStorage.getItem("currentUser") || "null");

  const [notifications, setNotifications] = useState(() => {
    const all = JSON.parse(localStorage.getItem("notifications") || "[]");
    return all.filter(n => n.username === user?.username);
  });

  function markAsRead(id) {
    const updated = notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );

    setNotifications(updated);

    const all = JSON.parse(localStorage.getItem("notifications") || "[]");
    const saved = all.map(n =>
      n.username === user?.username
        ? updated.find(item => item.id === n.id) || n
        : n
    );

    localStorage.setItem("notifications", JSON.stringify(saved));
  }

  function markAllAsRead() {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);

    const all = JSON.parse(localStorage.getItem("notifications") || "[]");
    const saved = all.map(n =>
      n.username === user?.username
        ? updated.find(item => item.id === n.id) || n
        : n
    );

    localStorage.setItem("notifications", JSON.stringify(saved));
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <main className="notifications-page">
      <header className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>You have {unreadCount} unread notification(s).</p>
        </div>
        <Link to="/dashboard">Back to Dashboard</Link>
      </header>

      <section className="notifications-content">
        <div className="notifications-toolbar">
          <h2>Recent Updates</h2>
          <button onClick={markAllAsRead} disabled={unreadCount === 0}>
            Mark All as Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="no-notifications">
            <h3>No notifications yet</h3>
            <p>Updates about your claims will appear here.</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map(n => (
              <article
                key={n.id}
                className={`notification-card ${n.read ? "read" : "unread"}`}
              >
                <div>
                  <h3>{n.title || "System Notification"}</h3>
                  <p>{n.message}</p>
                  <small>{n.date || "Recent"}</small>
                </div>
                {!n.read && (
                  <button onClick={() => markAsRead(n.id)}>
                    Mark as Read
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
