// src/pages/Profile.jsx
import { useState, useEffect } from "react";
import { userAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .profile-page { padding: 28px 32px; font-family: 'DM Sans', sans-serif; max-width: 720px; }

  .page-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 28px; }

  .profile-header {
    display: flex; align-items: center; gap: 20px;
    background: #0d1117; border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px; padding: 24px; margin-bottom: 24px;
    position: relative; overflow: hidden;
  }
  .profile-header::before {
    content: '';
    position: absolute; top: -60px; right: -60px;
    width: 160px; height: 160px;
    background: radial-gradient(circle, rgba(0,210,150,0.06) 0%, transparent 70%);
    pointer-events: none;
  }

  .profile-avatar {
    width: 64px; height: 64px; border-radius: 16px;
    background: linear-gradient(135deg, #00d296, #0085ff);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff;
    flex-shrink: 0;
    box-shadow: 0 0 24px rgba(0,210,150,0.25);
  }

  .profile-info-name { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .profile-info-email { font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 8px; }
  .role-badge {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
    padding: 4px 10px; border-radius: 20px;
    background: rgba(0,210,150,0.1); color: #00d296;
    border: 1px solid rgba(0,210,150,0.2);
  }

  .section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-bottom: 14px; margin-top: 28px; }
  .section-label:first-of-type { margin-top: 0; }

  .card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 24px; }
  .card-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .card-sub { font-size: 12px; color: rgba(255,255,255,0.3); margin-bottom: 20px; }

  .field { margin-bottom: 16px; }
  .label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 8px; display: block; }

  .input {
    width: 100%; box-sizing: border-box;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px; padding: 12px 14px;
    font-size: 14px; font-family: 'DM Sans', sans-serif;
    color: rgba(255,255,255,0.8); outline: none;
    transition: border-color 0.18s, box-shadow 0.18s;
  }
  .input:focus { border-color: rgba(0,210,150,0.4); box-shadow: 0 0 0 3px rgba(0,210,150,0.08); }
  .input:disabled { opacity: 0.5; cursor: not-allowed; }

  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

  .btn {
    display: inline-flex; align-items: center; gap: 8px;
    border: none; border-radius: 10px; padding: 11px 22px;
    font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif;
    cursor: pointer; letter-spacing: 0.02em;
    transition: opacity 0.18s, transform 0.18s;
  }
  .btn:hover { opacity: 0.88; transform: translateY(-1px); }
  .btn:active { transform: translateY(0); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .btn-primary { background: linear-gradient(135deg, #00d296, #00a87a); color: #fff; }
  .btn-secondary { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.08); }
  .btn-danger { background: rgba(255,92,92,0.1); color: #ff5c5c; border: 1px solid rgba(255,92,92,0.2); }

  .alert {
    border-radius: 8px; padding: 10px 14px;
    font-size: 13px; margin-bottom: 16px;
    display: flex; align-items: center; gap: 8px;
  }
  .alert-success { background: rgba(0,210,150,0.08); border: 1px solid rgba(0,210,150,0.2); color: #00d296; }
  .alert-error { background: rgba(255,92,92,0.08); border: 1px solid rgba(255,92,92,0.2); color: #ff5c5c; }

  .divider { height: 1px; background: rgba(255,255,255,0.04); margin: 24px 0; }

  .info-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
  .info-row:last-child { border-bottom: none; padding-bottom: 0; }
  .info-row-label { font-size: 13px; color: rgba(255,255,255,0.5); }
  .info-row-value { font-size: 13px; color: rgba(255,255,255,0.8); font-weight: 500; font-family: 'Syne', sans-serif; }

  .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 14px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

  .spinner { display: inline-block; width: 13px; height: 13px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.6s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

const initials = (name) =>
  (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit form state
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null); // { type, text }

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await userAPI.getProfile();
        setProfile(data.user);
        setCompanyName(data.user.companyName);
        setEmail(data.user.email);
        // keep global auth state in sync with the freshest profile
        await refreshUser();
      } catch (err) {
        setProfileMsg({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const data = await userAPI.updateProfile({ companyName, email });
      setProfile((p) => ({ ...p, ...data.user }));
      // refresh global auth state (Sidebar/Topbar) with the latest data from backend
      await refreshUser();
      setProfileMsg({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      return setPasswordMsg({ type: "error", text: "New passwords do not match." });
    }
    if (newPassword.length < 6) {
      return setPasswordMsg({ type: "error", text: "New password must be at least 6 characters." });
    }

    setSavingPassword(true);
    try {
      await userAPI.changePassword(currentPassword, newPassword);
      setPasswordMsg({ type: "success", text: "Password updated successfully." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordMsg({ type: "error", text: err.message });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{style}</style>
        <div className="profile-page">
          <div className="page-title">Profile</div>
          <div className="page-sub">Manage your account information</div>
          <div className="skeleton" style={{ height: "100px", marginBottom: "24px" }} />
          <div className="skeleton" style={{ height: "260px", marginBottom: "24px" }} />
          <div className="skeleton" style={{ height: "220px" }} />
        </div>
      </>
    );
  }

  return (
    <>
      <style>{style}</style>
      <div className="profile-page">
        <div className="page-title">Profile</div>
        <div className="page-sub">Manage your account information and security</div>

        {/* Header card */}
        <div className="profile-header">
          <div className="profile-avatar">{initials(profile?.companyName)}</div>
          <div>
            <div className="profile-info-name">{profile?.companyName}</div>
            <div className="profile-info-email">{profile?.email}</div>
            <span className="role-badge">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
              </svg>
              {profile?.role}
            </span>
          </div>
        </div>

        {/* Account info */}
        <div className="section-label">Account Information</div>
        <div className="card">
          <div className="card-title">Company Details</div>
          <div className="card-sub">Update your company name and contact email</div>

          {profileMsg && (
            <div className={`alert ${profileMsg.type === "error" ? "alert-error" : "alert-success"}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                {profileMsg.type === "error" ? (
                  <><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>
                ) : (
                  <polyline points="20 6 9 17 4 12" />
                )}
              </svg>
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleSaveProfile}>
            <div className="row-2">
              <div className="field">
                <label className="label">Company Name</label>
                <input className="input" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
              </div>
              <div className="field">
                <label className="label">Email</label>
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={savingProfile}>
              {savingProfile && <span className="spinner" />}
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>

          <div className="divider" />

          <div className="info-row">
            <span className="info-row-label">Role</span>
            <span className="info-row-value" style={{ textTransform: "capitalize" }}>{profile?.role}</span>
          </div>
          <div className="info-row">
            <span className="info-row-label">Member since</span>
            <span className="info-row-value">
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" }) : "—"}
            </span>
          </div>
        </div>

        {/* Password */}
        <div className="section-label">Security</div>
        <div className="card">
          <div className="card-title">Change Password</div>
          <div className="card-sub">Choose a strong password you don't use elsewhere</div>

          {passwordMsg && (
            <div className={`alert ${passwordMsg.type === "error" ? "alert-error" : "alert-success"}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                {passwordMsg.type === "error" ? (
                  <><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>
                ) : (
                  <polyline points="20 6 9 17 4 12" />
                )}
              </svg>
              {passwordMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword}>
            <div className="field">
              <label className="label">Current Password</label>
              <input className="input" type="password" placeholder="••••••••" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            </div>
            <div className="row-2">
              <div className="field">
                <label className="label">New Password</label>
                <input className="input" type="password" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              <div className="field">
                <label className="label">Confirm New Password</label>
                <input className="input" type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={savingPassword}>
              {savingPassword && <span className="spinner" />}
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>

        {/* Danger zone / logout */}
        <div className="section-label">Session</div>
        <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div className="card-title" style={{ marginBottom: "2px" }}>Sign out</div>
            <div className="card-sub" style={{ marginBottom: 0 }}>End your current session on this device</div>
          </div>
          <button className="btn btn-danger" onClick={logout}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </>
  );
}