// src/pages/Team.jsx
import { useState, useEffect } from "react";
import { teamAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .team-page { padding: 28px 32px; font-family: 'DM Sans', sans-serif; }
  .page-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 28px; }
  .section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-bottom: 14px; }

  .top-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
  .search-box { display: flex; align-items: center; gap: 10px; background: #0d1117; border: 1px solid rgba(255,255,255,0.07); border-radius: 9px; padding: 9px 14px; flex: 1; max-width: 300px; }
  .search-box input { background: none; border: none; outline: none; color: rgba(255,255,255,0.7); font-size: 13px; font-family: 'DM Sans', sans-serif; width: 100%; }
  .search-box input::placeholder { color: rgba(255,255,255,0.2); }

  .gen-btn { display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #00d296, #00a87a); color: #fff; font-size: 12px; font-weight: 600; padding: 9px 18px; border-radius: 9px; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; letter-spacing: 0.04em; transition: opacity 0.15s; }
  .gen-btn:hover { opacity: 0.88; }

  .summary-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
  .summary-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 16px 18px; }
  .summary-val { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; }
  .summary-lbl { font-size: 11px; color: rgba(255,255,255,0.3); margin-top: 4px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; }

  .team-list { display: flex; flex-direction: column; gap: 10px; }
  .team-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 16px 20px; display: flex; align-items: center; gap: 16px; transition: border-color 0.18s; }
  .team-card:hover { border-color: rgba(255,255,255,0.11); }

  .team-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #00d296, #0085ff); display: flex; align-items: center; justify-content: center; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; flex-shrink: 0; }
  .team-main { flex: 1; min-width: 0; }
  .team-name { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .team-email { font-size: 12px; color: rgba(255,255,255,0.3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .you-badge { font-size: 9px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 2px 7px; border-radius: 10px; background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4); margin-left: 8px; }

  .role-select-wrap { position: relative; }
  .role-select {
    appearance: none; cursor: pointer;
    font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
    padding: 6px 28px 6px 12px; border-radius: 20px; border: 1px solid;
    font-family: 'DM Sans', sans-serif;
  }
  .role-select.admin { background: rgba(168,85,247,0.08); color: #a855f7; border-color: rgba(168,85,247,0.2); }
  .role-select.manager { background: rgba(0,133,255,0.08); color: #0085ff; border-color: rgba(0,133,255,0.2); }
  .role-select option { background: #161b22; color: #fff; }
  .role-select-wrap::after {
    content: '';
    position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
    width: 6px; height: 6px;
    border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
    transform: translateY(-65%) rotate(45deg);
    pointer-events: none; opacity: 0.6;
  }

  .joined-date { font-size: 11px; color: rgba(255,255,255,0.2); min-width: 90px; text-align: right; }

  .icon-btn { width: 32px; height: 32px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); display: flex; align-items: center; justify-content: center; cursor: pointer; color: rgba(255,255,255,0.3); transition: all 0.15s; flex-shrink: 0; }
  .icon-btn:hover { background: rgba(255,92,92,0.1); border-color: rgba(255,92,92,0.25); color: #ff5c5c; }
  .icon-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .icon-btn:disabled:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.07); color: rgba(255,255,255,0.3); }

  .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 14px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .empty-state { background: #0d1117; border: 1px dashed rgba(255,255,255,0.08); border-radius: 14px; padding: 48px; text-align: center; }
  .empty-icon { color: rgba(255,255,255,0.15); margin-bottom: 12px; }
  .empty-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px; }
  .empty-sub { font-size: 13px; color: rgba(255,255,255,0.2); }

  .alert { border-radius: 8px; padding: 10px 14px; font-size: 13px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
  .alert-success { background: rgba(0,210,150,0.08); border: 1px solid rgba(0,210,150,0.2); color: #00d296; }
  .alert-error { background: rgba(255,92,92,0.08); border: 1px solid rgba(255,92,92,0.2); color: #ff5c5c; }

  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(2px); }
  .modal-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 28px; width: 100%; max-width: 420px; }
  .modal-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; }
  .modal-icon.invite { background: rgba(0,210,150,0.1); border: 1px solid rgba(0,210,150,0.2); color: #00d296; }
  .modal-icon.danger { background: rgba(255,92,92,0.1); border: 1px solid rgba(255,92,92,0.2); color: #ff5c5c; }
  .modal-title { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 8px; }
  .modal-text { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 20px; line-height: 1.5; }
  .modal-text b { color: rgba(255,255,255,0.7); }
  .modal-actions { display: flex; gap: 10px; margin-top: 20px; }
  .modal-btn { flex: 1; padding: 11px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; transition: opacity 0.15s; }
  .modal-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .modal-btn-cancel { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.08); }
  .modal-btn-confirm { background: #ff5c5c; color: #fff; }
  .modal-btn-primary { background: linear-gradient(135deg, #00d296, #00a87a); color: #fff; }
  .modal-btn:hover { opacity: 0.85; }

  .field { margin-bottom: 14px; }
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
  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

  .spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.6s linear infinite; margin-right: 6px; vertical-align: middle; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .role-select-form {
    width: 100%; box-sizing: border-box;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px; padding: 12px 14px;
    font-size: 14px; font-family: 'DM Sans', sans-serif;
    color: rgba(255,255,255,0.8); outline: none; cursor: pointer;
  }
  .role-select-form option { background: #161b22; }
`;

const initials = (name) =>
  (name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

export default function Team() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Invite modal
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ companyName: "", email: "", password: "", role: "manager" });
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState("");

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Role update feedback
  const [roleUpdating, setRoleUpdating] = useState(null); // user id being updated
  const [actionMsg, setActionMsg] = useState(null);

  const load = async () => {
    try {
      const data = await teamAPI.getAll();
      setUsers(data.users);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

 const filtered = users.filter(u =>
    (u.companyName || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(search.toLowerCase())
);

  const counts = {
    total: users.length,
    admins: users.filter(u => u.role === "admin").length,
    managers: users.filter(u => u.role === "manager").length,
  };

  const handleRoleChange = async (userId, newRole) => {
    setRoleUpdating(userId);
    setActionMsg(null);
    try {
      await teamAPI.updateRole(userId, newRole);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      setActionMsg({ type: "success", text: "Role updated successfully." });
    } catch (err) {
      setActionMsg({ type: "error", text: err.message });
    } finally {
      setRoleUpdating(null);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError("");
    if (inviteForm.password.length < 6) {
      return setInviteError("Password must be at least 6 characters.");
    }
    setInviting(true);
    try {
      const data = await teamAPI.invite(inviteForm);
      setUsers(prev => [{ ...data.user, createdAt: new Date().toISOString() }, ...prev]);
      setShowInvite(false);
      setInviteForm({ companyName: "", email: "", password: "", role: "manager" });
    } catch (err) {
      setInviteError(err.message);
    } finally {
      setInviting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await teamAPI.delete(deleteTarget._id);
      setUsers(prev => prev.filter(u => u._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <style>{style}</style>
      <div className="team-page">
        <div className="page-title">Team</div>
        <div className="page-sub">Manage user accounts and permissions</div>

        {error && (
          <div className="alert alert-error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        {actionMsg && (
          <div className={`alert ${actionMsg.type === "error" ? "alert-error" : "alert-success"}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              {actionMsg.type === "error" ? (
                <><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>
              ) : (
                <polyline points="20 6 9 17 4 12" />
              )}
            </svg>
            {actionMsg.text}
          </div>
        )}

        {/* Summary */}
        <div className="summary-row">
          <div className="summary-card">
            <div className="summary-val">{loading ? "—" : counts.total}</div>
            <div className="summary-lbl">Total Users</div>
          </div>
          <div className="summary-card">
            <div className="summary-val" style={{ color: "#a855f7" }}>{loading ? "—" : counts.admins}</div>
            <div className="summary-lbl">Admins</div>
          </div>
          <div className="summary-card">
            <div className="summary-val" style={{ color: "#0085ff" }}>{loading ? "—" : counts.managers}</div>
            <div className="summary-lbl">Managers</div>
          </div>
        </div>

        <div className="top-row">
          <div className="search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="gen-btn" onClick={() => { setShowInvite(true); setInviteError(""); }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Invite User
          </button>
        </div>

        <div className="section-label">{loading ? "Loading…" : `${filtered.length} users`}</div>

        {loading ? (
          <div className="team-list">
            <div className="skeleton" style={{ height: "72px" }} />
            <div className="skeleton" style={{ height: "72px" }} />
            <div className="skeleton" style={{ height: "72px" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="empty-title">No users found</div>
            <div className="empty-sub">Try a different search or invite a new user.</div>
          </div>
        ) : (
          <div className="team-list">
            {filtered.map(u => {
              const isYou = u._id === currentUser?._id;
              return (
                <div className="team-card" key={u._id}>
                  <div className="team-avatar">{initials(u.companyName)}</div>
                  <div className="team-main">
                    <div className="team-name">
                      {u.companyName}
                      {isYou && <span className="you-badge">You</span>}
                    </div>
                    <div className="team-email">{u.email}</div>
                  </div>

                  <div className="role-select-wrap">
                    <select
                      className={`role-select ${u.role}`}
                      value={u.role}
                      disabled={isYou || roleUpdating === u._id}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>

                  <div className="joined-date">
                    {new Date(u.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                  </div>

                  <div className="icon-btn" title={isYou ? "You cannot delete yourself" : "Remove user"} onClick={() => !isYou && setDeleteTarget(u)} disabled={isYou}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Invite modal */}
      {showInvite && (
        <div className="modal-overlay" onClick={() => !inviting && setShowInvite(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon invite">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            </div>
            <div className="modal-title">Invite new user</div>
            <div className="modal-text">Create an account for a team member.</div>

            {inviteError && <div className="alert alert-error">{inviteError}</div>}

            <form onSubmit={handleInvite}>
              <div className="field">
                <label className="label">Company / Name</label>
                <input className="input" type="text" value={inviteForm.companyName} onChange={e => setInviteForm(f => ({ ...f, companyName: e.target.value }))} required />
              </div>
              <div className="field">
                <label className="label">Email</label>
                <input className="input" type="email" value={inviteForm.email} onChange={e => setInviteForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div className="row-2">
                <div className="field">
                  <label className="label">Temporary Password</label>
                  <input className="input" type="password" placeholder="••••••••" value={inviteForm.password} onChange={e => setInviteForm(f => ({ ...f, password: e.target.value }))} required />
                </div>
                <div className="field">
                  <label className="label">Role</label>
                  <select className="role-select-form" value={inviteForm.role} onChange={e => setInviteForm(f => ({ ...f, role: e.target.value }))}>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="modal-btn modal-btn-cancel" onClick={() => setShowInvite(false)} disabled={inviting}>Cancel</button>
                <button type="submit" className="modal-btn modal-btn-primary" disabled={inviting}>
                  {inviting && <span className="spinner" />}
                  {inviting ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon danger">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </div>
            <div className="modal-title">Remove user?</div>
            <div className="modal-text">
              This will permanently delete <b>{deleteTarget.companyName}</b> ({deleteTarget.email}). This action cannot be undone.
            </div>
            {deleteError && <div className="alert alert-error">{deleteError}</div>}
            <div className="modal-actions">
              <button className="modal-btn modal-btn-cancel" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</button>
              <button className="modal-btn modal-btn-confirm" onClick={handleDelete} disabled={deleting}>
                {deleting && <span className="spinner" />}
                {deleting ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}