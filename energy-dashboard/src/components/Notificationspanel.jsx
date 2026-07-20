// src/components/NotificationsPanel.jsx
import { useState, useEffect, useRef } from "react";
import { notificationAPI } from "../services/api";
import { useSocket } from "../context/SocketContext";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .notif-wrap { position: relative; }

  .notif-btn {
    width: 36px; height: 36px; border-radius: 9px;
    background: transparent; border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: rgba(255,255,255,0.4);
    transition: all 0.18s; position: relative;
  }
  .notif-btn:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.8); border-color: rgba(255,255,255,0.12); }
  .notif-btn.open { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.8); border-color: rgba(255,255,255,0.12); }

  .notif-count {
    position: absolute; top: -5px; right: -5px;
    min-width: 16px; height: 16px; padding: 0 4px;
    border-radius: 8px;
    background: #ff5c5c; color: #fff;
    font-size: 10px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
    font-family: 'DM Sans', sans-serif;
    box-shadow: 0 0 0 2px #0d1117;
    animation: notifPop 0.3s ease;
  }
  @keyframes notifPop { from { transform: scale(0); } to { transform: scale(1); } }

  .notif-panel {
    position: absolute; top: calc(100% + 8px); right: 0;
    width: 360px; max-height: 480px;
    background: #161b22; border: 1px solid rgba(255,255,255,0.08);
    border-radius: 14px; overflow: hidden;
    box-shadow: 0 16px 40px rgba(0,0,0,0.45);
    z-index: 300; font-family: 'DM Sans', sans-serif;
    animation: panelIn 0.15s ease;
    display: flex; flex-direction: column;
  }
  @keyframes panelIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }

  .notif-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.06);
  }
  .notif-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px; }

  .connection-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .connection-dot.live { background: #00d296; box-shadow: 0 0 6px rgba(0,210,150,0.7); animation: pulse 2s infinite; }
  .connection-dot.offline { background: rgba(255,255,255,0.2); }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

  .notif-action { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.35); cursor: pointer; transition: color 0.15s; }
  .notif-action:hover { color: #00d296; }

  .notif-list { overflow-y: auto; max-height: 380px; }

  .notif-item {
    display: flex; gap: 12px; padding: 14px 16px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    cursor: pointer; transition: background 0.15s; position: relative;
  }
  .notif-item:hover { background: rgba(255,255,255,0.02); }
  .notif-item:last-child { border-bottom: none; }
  .notif-item.unread { background: rgba(0,210,150,0.03); }
  .notif-item.unread::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2px;
    background: #00d296;
  }

  .notif-icon { width: 32px; height: 32px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .notif-icon.warning { background: rgba(245,158,11,0.1); color: #f59e0b; border: 1px solid rgba(245,158,11,0.2); }
  .notif-icon.critical { background: rgba(255,92,92,0.1); color: #ff5c5c; border: 1px solid rgba(255,92,92,0.2); }

  .notif-body { flex: 1; min-width: 0; }
  .notif-item-title { font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.85); margin-bottom: 3px; }
  .notif-item-msg { font-size: 12px; color: rgba(255,255,255,0.4); line-height: 1.4; margin-bottom: 6px; }
  .notif-item-time { font-size: 11px; color: rgba(255,255,255,0.2); }

  .notif-delete {
    width: 22px; height: 22px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    color: rgba(255,255,255,0.2); cursor: pointer; flex-shrink: 0;
    transition: all 0.15s; opacity: 0; align-self: flex-start;
  }
  .notif-item:hover .notif-delete { opacity: 1; }
  .notif-delete:hover { background: rgba(255,92,92,0.1); color: #ff5c5c; }

  .notif-empty { padding: 48px 24px; text-align: center; }
  .notif-empty-icon { color: rgba(255,255,255,0.1); margin-bottom: 12px; }
  .notif-empty-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 4px; }
  .notif-empty-sub { font-size: 12px; color: rgba(255,255,255,0.2); }

  .notif-skeleton { padding: 14px 16px; }
  .notif-skel-row { height: 56px; border-radius: 8px; background: linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.03) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; margin-bottom: 8px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function NotificationsPanel() {
  const { connected, on } = useSocket() || {};
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);

  const load = async () => {
    try {
      const data = await notificationAPI.getAll();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error("Failed to load notifications:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Listen for real-time new notifications via socket
  useEffect(() => {
    if (!on) return;
    const unsubscribe = on("notification:new", (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((c) => c + 1);
    });
    return unsubscribe;
  }, [on]);

  // Close on click outside
  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleItemClick = async (notif) => {
    if (notif.read) return;
    try {
      await notificationAPI.markAsRead(notif._id);
      setNotifications((prev) => prev.map((n) => n._id === notif._id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    try {
      await notificationAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    const removed = notifications.find((n) => n._id === id);
    try {
      await notificationAPI.delete(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (removed && !removed.read) setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;
    try {
      await notificationAPI.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <style>{style}</style>
      <div className="notif-wrap" ref={ref}>
        <div className={`notif-btn ${open ? "open" : ""}`} onClick={() => setOpen((o) => !o)}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {unreadCount > 0 && (
            <div className="notif-count">{unreadCount > 9 ? "9+" : unreadCount}</div>
          )}
        </div>

        {open && (
          <div className="notif-panel">
            <div className="notif-header">
              <div className="notif-title">
                Notifications
                <div className={`connection-dot ${connected ? "live" : "offline"}`} title={connected ? "Real-time connected" : "Offline"} />
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span className="notif-action" onClick={handleMarkAllRead}>Mark all read</span>
                <span className="notif-action" onClick={handleClearAll}>Clear all</span>
              </div>
            </div>

            <div className="notif-list">
              {loading ? (
                <div className="notif-skeleton">
                  <div className="notif-skel-row" />
                  <div className="notif-skel-row" />
                  <div className="notif-skel-row" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="notif-empty">
                  <div className="notif-empty-icon">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                  </div>
                  <div className="notif-empty-title">All caught up</div>
                  <div className="notif-empty-sub">You'll see anomaly alerts here in real time.</div>
                </div>
              ) : (
                notifications.map((n) => (
                  <div key={n._id} className={`notif-item ${!n.read ? "unread" : ""}`} onClick={() => handleItemClick(n)}>
                    <div className={`notif-icon ${n.severity}`}>
                      {n.severity === "critical" ? (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                      ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                        </svg>
                      )}
                    </div>
                    <div className="notif-body">
                      <div className="notif-item-title">{n.title}</div>
                      <div className="notif-item-msg">{n.message}</div>
                      <div className="notif-item-time">{timeAgo(n.createdAt)}</div>
                    </div>
                    <div className="notif-delete" onClick={(e) => handleDelete(e, n._id)}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}