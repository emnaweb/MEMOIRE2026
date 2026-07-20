import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import NotificationsPanel from "./NotificationsPanel";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .topbar {
    height: 64px;
    background: #0d1117;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    padding: 0 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'DM Sans', sans-serif;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .topbar-left { display: flex; align-items: center; gap: 16px; }
  .topbar-breadcrumb { display: flex; align-items: center; gap: 8px; }
  .breadcrumb-parent { font-size: 13px; color: rgba(255,255,255,0.3); font-weight: 400; }
  .breadcrumb-sep { color: rgba(255,255,255,0.15); font-size: 13px; }
  .topbar-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: #ffffff; letter-spacing: 0.01em; }

  .topbar-right { display: flex; align-items: center; gap: 6px; }

  .topbar-icon-btn {
    width: 36px; height: 36px; border-radius: 9px;
    background: transparent; border: 1px solid rgba(255,255,255,0.07);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: rgba(255,255,255,0.4);
    transition: all 0.18s; position: relative;
  }
  .topbar-icon-btn:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.8); border-color: rgba(255,255,255,0.12); }

  .notif-dot {
    position: absolute; top: 7px; right: 8px;
    width: 6px; height: 6px; border-radius: 50%;
    background: #00d296; box-shadow: 0 0 6px rgba(0,210,150,0.7);
    border: 1.5px solid #0d1117;
  }

  .topbar-divider { width: 1px; height: 22px; background: rgba(255,255,255,0.07); margin: 0 6px; }

  .topbar-user-wrap { position: relative; }

  .topbar-user {
    display: flex; align-items: center; gap: 9px;
    padding: 5px 10px 5px 6px; border-radius: 9px;
    cursor: pointer; transition: background 0.18s;
    border: 1px solid transparent;
  }
  .topbar-user:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.07); }
  .topbar-user.open { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.07); }

  .topbar-avatar {
    width: 28px; height: 28px; border-radius: 50%;
    background: linear-gradient(135deg, #00d296, #0085ff);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0;
  }
  .topbar-username { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.7); }

  .topbar-status-pill {
    display: flex; align-items: center; gap: 8px;
    padding: 5px 12px; border-radius: 20px;
    background: rgba(0,210,150,0.08); border: 1px solid rgba(0,210,150,0.18);
    margin-right: 8px;
  }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #00d296; box-shadow: 0 0 6px rgba(0,210,150,0.8); animation: pulse 2s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
  .status-label { font-size: 11px; font-weight: 600; color: #00d296; letter-spacing: 0.06em; text-transform: uppercase; }

  /* Dropdown */
  .user-dropdown {
    position: absolute; top: calc(100% + 8px); right: 0;
    background: #161b22; border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; min-width: 200px;
    box-shadow: 0 12px 32px rgba(0,0,0,0.4);
    overflow: hidden; z-index: 200;
    animation: dropdownIn 0.15s ease;
  }
  @keyframes dropdownIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }

  .dropdown-header { padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.06); }
  .dropdown-name { font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 700; color: #fff; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dropdown-email { font-size: 11px; color: rgba(255,255,255,0.3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .dropdown-item {
    display: flex; align-items: center; gap: 10px;
    padding: 11px 16px; font-size: 13px; font-weight: 500;
    color: rgba(255,255,255,0.6); cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .dropdown-item:hover { background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.9); }
  .dropdown-item.danger { color: #ff5c5c; }
  .dropdown-item.danger:hover { background: rgba(255,92,92,0.08); color: #ff5c5c; }
`;

export default function Topbar({ user, activePage = "Dashboard", onNavigate }) {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const initials = (name) =>
    (name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <>
      <style>{style}</style>
      <div className="topbar">
        <div className="topbar-left">
          <div className="topbar-breadcrumb">
            <span className="breadcrumb-parent">Platform</span>
            <span className="breadcrumb-sep">/</span>
            <span className="topbar-title">{activePage === "Dashboard" ? "Energy Dashboard" : activePage}</span>
          </div>
        </div>

        <div className="topbar-right">
          <div className="topbar-status-pill">
            <div className="status-dot" />
            <span className="status-label">Live</span>
          </div>

          <div className="topbar-icon-btn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>

          <NotificationsPanel />

          <div className="topbar-icon-btn" onClick={() => onNavigate?.("Profile")}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </div>

          <div className="topbar-divider" />

          <div className="topbar-user-wrap" ref={ref}>
            <div className={`topbar-user ${open ? "open" : ""}`} onClick={() => setOpen((o) => !o)}>
              <div className="topbar-avatar">{initials(user?.companyName)}</div>
              <span className="topbar-username">{user?.companyName || "Admin"}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s" }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>

            {open && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-name">{user?.companyName}</div>
                  <div className="dropdown-email">{user?.email}</div>
                </div>
                <div className="dropdown-item" onClick={() => { setOpen(false); onNavigate?.("Profile"); }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Profile Settings
                </div>
                <div className="dropdown-item danger" onClick={logout}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}