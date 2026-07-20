const baseNavItems = [
  {
    label: "Dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    label: "Analytics",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  { icon: "🤖", label: "Intelligence IA", page: "AI" },
  {
    label: "IoT Devices",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" /><path d="M6.3 6.3a8 8 0 0 0 0 11.4" /><path d="M17.7 6.3a8 8 0 0 1 0 11.4" />
        <path d="M3.5 3.5a14 14 0 0 0 0 17" /><path d="M20.5 3.5a14 14 0 0 1 0 17" />
      </svg>
    ),
    badge: "12",
  },
  {
    label: "Reports",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  
];

const adminNavItem = {
  label: "Team",
  icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
};

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .sidebar-root {
    width: 260px;
    min-height: 100vh;
    background: #0d1117;
    border-right: 1px solid rgba(255,255,255,0.06);
    display: flex;
    flex-direction: column;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
    flex-shrink: 0;
  }
  .sidebar-root::before {
    content: '';
    position: absolute;
    top: -80px; left: -80px;
    width: 260px; height: 260px;
    background: radial-gradient(circle, rgba(0,210,150,0.07) 0%, transparent 70%);
    pointer-events: none;
  }
  .sidebar-header { padding: 28px 24px 24px; border-bottom: 1px solid rgba(255,255,255,0.05); }
  .sidebar-logo { display: flex; align-items: center; gap: 10px; }
  .logo-icon {
    width: 34px; height: 34px;
    background: linear-gradient(135deg, #00d296, #00a8ff);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 0 18px rgba(0,210,150,0.3);
  }
  .logo-title { font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; color: #ffffff; letter-spacing: 0.01em; line-height: 1; }
  .logo-sub { font-size: 10px; font-weight: 400; color: rgba(255,255,255,0.35); letter-spacing: 0.12em; text-transform: uppercase; margin-top: 3px; }
  .sidebar-section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.25); padding: 20px 24px 8px; }
  .sidebar-nav { padding: 0 12px; flex: 1; }
  .nav-item {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 12px; border-radius: 8px;
    cursor: pointer; transition: all 0.18s ease;
    margin-bottom: 2px; position: relative;
    color: rgba(255,255,255,0.45); user-select: none;
  }
  .nav-item:hover { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.85); }
  .nav-item.active { background: rgba(0,210,150,0.1); color: #00d296; }
  .nav-item.active::before {
    content: '';
    position: absolute; left: 0; top: 50%; transform: translateY(-50%);
    width: 3px; height: 20px;
    background: #00d296; border-radius: 0 3px 3px 0;
    box-shadow: 0 0 8px rgba(0,210,150,0.5);
  }
  .nav-divider { height: 1px; background: rgba(255,255,255,0.05); margin: 12px 12px; }
  .nav-icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 20px; height: 20px; }
  .nav-label { font-size: 13.5px; font-weight: 500; letter-spacing: 0.01em; }
  .nav-badge { margin-left: auto; background: rgba(0,210,150,0.15); color: #00d296; font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 20px; letter-spacing: 0.03em; }
  .nav-badge.admin { background: rgba(168,85,247,0.15); color: #a855f7; }
  .sidebar-footer { padding: 16px 12px; border-top: 1px solid rgba(255,255,255,0.05); }
  .user-card { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; transition: background 0.18s; }
  .user-card:hover { background: rgba(255,255,255,0.04); }
  .user-card.active { background: rgba(0,210,150,0.1); }
  .user-avatar { width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(135deg, #00d296, #0085ff); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .user-name { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.75); line-height: 1.2; }
  .user-role { font-size: 11px; color: rgba(255,255,255,0.3); font-weight: 400; }
  .user-chevron { margin-left: auto; color: rgba(255,255,255,0.2); }
`;

const initials = (name) =>
  (name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

export default function Sidebar({ activePage, onNavigate, user }) {
  const isAdmin = user?.role === "admin";
  const navItems = isAdmin ? [...baseNavItems, adminNavItem] : baseNavItems;

  return (
    <>
      <style>{style}</style>
      <div className="sidebar-root">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <div>
              <div className="logo-title">Energy AI</div>
              <div className="logo-sub">Management Platform</div>
            </div>
          </div>
        </div>

        <div className="sidebar-section-label">Main Menu</div>
        <nav className="sidebar-nav">
          {navItems.map((item, idx) => (
            <div key={item.label}>
              {item.label === "Team" && <div className="nav-divider" />}
              <div
                className={`nav-item ${activePage === item.label ? "active" : ""}`}
                onClick={() => onNavigate(item.label)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
                {item.label === "Team" && <span className="nav-badge admin">Admin</span>}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div
            className={`user-card ${activePage === "Profile" ? "active" : ""}`}
            onClick={() => onNavigate("Profile")}
          >
            <div className="user-avatar">{initials(user?.companyName)}</div>
            <div>
              <div className="user-name">{user?.companyName || "Account"}</div>
              <div className="user-role" style={{ textTransform: "capitalize" }}>{user?.role || ""}</div>
            </div>
            <div className="user-chevron">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}