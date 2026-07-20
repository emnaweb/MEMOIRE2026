import { useState, useEffect, useMemo } from "react";
import { energyAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusColor = { online: "#00d296", warning: "#f59e0b", offline: "#ff5c5c", critical: "#ff5c5c", normal: "#00d296" };
const statusBg = { online: "rgba(0,210,150,0.08)", warning: "rgba(245,158,11,0.08)", offline: "rgba(255,92,92,0.08)", critical: "rgba(255,92,92,0.08)", normal: "rgba(0,210,150,0.08)" };
const statusBorder = { online: "rgba(0,210,150,0.2)", warning: "rgba(245,158,11,0.2)", offline: "rgba(255,92,92,0.2)", critical: "rgba(255,92,92,0.2)", normal: "rgba(0,210,150,0.2)" };

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');
  .iot-page { padding: 28px 32px; font-family: 'DM Sans', sans-serif; }
  .page-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 28px; }
  .section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-bottom: 14px; }
  .top-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
  .search-box { display: flex; align-items: center; gap: 10px; background: #0d1117; border: 1px solid rgba(255,255,255,0.07); border-radius: 9px; padding: 9px 14px; flex: 1; max-width: 320px; }
  .search-box input { background: none; border: none; outline: none; color: rgba(255,255,255,0.7); font-size: 13px; font-family: 'DM Sans', sans-serif; width: 100%; }
  .search-box input::placeholder { color: rgba(255,255,255,0.2); }
  .filter-pills { display: flex; gap: 6px; }
  .pill { font-size: 11px; font-weight: 600; padding: 6px 14px; border-radius: 20px; cursor: pointer; border: 1px solid rgba(255,255,255,0.07); color: rgba(255,255,255,0.35); background: transparent; transition: all 0.15s; letter-spacing: 0.04em; text-transform: uppercase; }
  .pill.active { background: rgba(0,210,150,0.1); color: #00d296; border-color: rgba(0,210,150,0.25); }
  .summary-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .summary-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 16px 18px; }
  .summary-val { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; }
  .summary-lbl { font-size: 11px; color: rgba(255,255,255,0.3); margin-top: 4px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; }
  .devices-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .device-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 20px; transition: border-color 0.18s, box-shadow 0.18s; position: relative; overflow: hidden; }
  .device-card:hover { border-color: rgba(255,255,255,0.12); box-shadow: 0 8px 24px rgba(0,0,0,0.3); }
  .device-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
  .device-name { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .device-id { font-size: 11px; color: rgba(255,255,255,0.3); font-family: 'DM Sans', monospace; }
  .device-location { font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 3px; display: flex; align-items: center; gap: 4px; }
  .device-top-right { display: flex; align-items: center; gap: 8px; }
  .status-badge { display: flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
  .status-dot-anim { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .status-dot-anim.online, .status-dot-anim.normal { animation: blink 2s infinite; }
  @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
  .device-metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .metric { background: rgba(255,255,255,0.03); border-radius: 8px; padding: 10px 10px 8px; }
  .metric-val { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: #fff; line-height: 1; }
  .metric-val span { font-size: 10px; font-weight: 400; color: rgba(255,255,255,0.3); font-family: 'DM Sans', sans-serif; }
  .metric-lbl { font-size: 10px; color: rgba(255,255,255,0.25); margin-top: 5px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.06em; }
  .signal-bar { display: flex; align-items: flex-end; gap: 2px; height: 14px; }
  .sig-seg { width: 4px; border-radius: 1px; }
  .device-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.04); }
  .last-seen { font-size: 11px; color: rgba(255,255,255,0.2); }
  .icon-btn { width: 28px; height: 28px; border-radius: 7px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); display: flex; align-items: center; justify-content: center; cursor: pointer; color: rgba(255,255,255,0.3); transition: all 0.15s; flex-shrink: 0; }
  .icon-btn:hover { background: rgba(255,92,92,0.1); border-color: rgba(255,92,92,0.25); color: #ff5c5c; }
  .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 14px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .empty-state { background: #0d1117; border: 1px dashed rgba(255,255,255,0.08); border-radius: 14px; padding: 48px; text-align: center; grid-column: 1 / -1; }
  .empty-icon { color: rgba(255,255,255,0.15); margin-bottom: 12px; }
  .empty-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px; }
  .empty-sub { font-size: 13px; color: rgba(255,255,255,0.2); }
  .error-banner { background: rgba(255,92,92,0.08); border: 1px solid rgba(255,92,92,0.2); border-radius: 10px; padding: 12px 16px; font-size: 13px; color: #ff5c5c; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }

  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(2px); }
  .modal-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 28px; width: 100%; max-width: 380px; }
  .modal-icon { width: 44px; height: 44px; border-radius: 12px; background: rgba(255,92,92,0.1); border: 1px solid rgba(255,92,92,0.2); display: flex; align-items: center; justify-content: center; color: #ff5c5c; margin-bottom: 16px; }
  .modal-title { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 8px; }
  .modal-text { font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 24px; line-height: 1.5; }
  .modal-text b { color: rgba(255,255,255,0.7); }
  .modal-actions { display: flex; gap: 10px; }
  .modal-btn { flex: 1; padding: 11px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; transition: opacity 0.15s; }
  .modal-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .modal-btn-cancel { background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.08); }
  .modal-btn-confirm { background: #ff5c5c; color: #fff; }
  .modal-btn:hover { opacity: 0.85; }
  .spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.6s linear infinite; margin-right: 6px; vertical-align: middle; }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

function SignalBars({ value }) {
  const bars = [25, 50, 75, 100];
  return (
    <div className="signal-bar">
      {bars.map((threshold, i) => (
        <div key={i} className="sig-seg" style={{
          height: `${(i + 1) * 3 + 2}px`,
          background: value >= threshold ? "#00d296" : "rgba(255,255,255,0.1)"
        }} />
      ))}
    </div>
  );
}

function signalFromId(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 100;
  return 55 + (hash % 45);
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function displayStatus(d) {
  const mins = (Date.now() - new Date(d.lastSeen).getTime()) / 60000;
  if (mins > 10) return "offline";
  if (d.status === "critical") return "warning";
  return d.status === "warning" ? "warning" : "online";
}

export default function IoTDevices() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null); // device object
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = async () => {
    try {
      const data = await energyAPI.getDevices();
      setDevices(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, []);

  const enriched = useMemo(() => devices.map((d) => ({
    ...d,
    displayStatus: displayStatus(d),
    signal: displayStatus(d) === "offline" ? 0 : signalFromId(d.deviceId),
  })), [devices]);

  const filtered = enriched.filter(d => {
    const matchStatus = filter === "All" || d.displayStatus === filter.toLowerCase();
    const matchSearch = d.deviceId.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    online: enriched.filter(d => d.displayStatus === "online").length,
    warning: enriched.filter(d => d.displayStatus === "warning").length,
    offline: enriched.filter(d => d.displayStatus === "offline").length,
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await energyAPI.deleteDevice(deleteTarget.deviceId);
      setDevices((prev) => prev.filter((d) => d.deviceId !== deleteTarget.deviceId));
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
      <div className="iot-page">
        <div className="page-title">IoT Devices</div>
        <div className="page-sub">Monitor and manage all connected sensors</div>

        {error && (
          <div className="error-banner">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error} — Check that your backend is running on port 5000.
          </div>
        )}

        {/* Summary */}
        <div className="summary-row">
          {[
            { label: "Total Devices", val: enriched.length, color: "#fff" },
            { label: "Online", val: counts.online, color: "#00d296" },
            { label: "Warning", val: counts.warning, color: "#f59e0b" },
            { label: "Offline", val: counts.offline, color: "#ff5c5c" },
          ].map(s => (
            <div className="summary-card" key={s.label}>
              <div className="summary-val" style={{ color: s.color }}>{loading ? "—" : s.val}</div>
              <div className="summary-lbl">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="top-bar">
          <div className="search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input placeholder="Search by device ID..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="filter-pills">
            {["All", "Online", "Warning", "Offline"].map(f => (
              <div key={f} className={`pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</div>
            ))}
          </div>
        </div>

        {/* Device cards */}
        <div className="section-label">{loading ? "Loading…" : `${filtered.length} devices`}</div>
        <div className="devices-grid">
          {loading ? (
            <>
              <div className="skeleton" style={{ height: "210px" }} />
              <div className="skeleton" style={{ height: "210px" }} />
            </>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="3" /><path d="M6.3 6.3a8 8 0 0 0 0 11.4" /><path d="M17.7 6.3a8 8 0 0 1 0 11.4" />
                </svg>
              </div>
              <div className="empty-title">No devices found</div>
              <div className="empty-sub">Send IoT data via POST /api/iot/send to register a device.</div>
            </div>
          ) : (
            filtered.map(d => (
              <div className="device-card" key={d.deviceId}>
                <div className="device-top">
                  <div>
                    <div className="device-name">{d.deviceId}</div>
                    <div className="device-id">{d.recordCount} record{d.recordCount !== 1 ? "s" : ""}</div>
                    <div className="device-location">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                      </svg>
                      Energy meter
                    </div>
                  </div>
                  <div className="device-top-right">
                    <div className="status-badge" style={{ background: statusBg[d.displayStatus], border: `1px solid ${statusBorder[d.displayStatus]}`, color: statusColor[d.displayStatus] }}>
                      <div className={`status-dot-anim ${d.displayStatus}`} style={{ background: statusColor[d.displayStatus] }} />
                      {d.displayStatus}
                    </div>
                    {isAdmin && (
                      <div className="icon-btn" title="Remove device" onClick={() => { setDeleteTarget(d); setDeleteError(""); }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                <div className="device-metrics">
                  <div className="metric">
                    <div className="metric-val">{Math.round(d.consumption)}<span>W</span></div>
                    <div className="metric-lbl">Power</div>
                  </div>
                  <div className="metric">
                    <div className="metric-val">{Math.round(d.voltage)}<span>V</span></div>
                    <div className="metric-lbl">Voltage</div>
                  </div>
                  <div className="metric">
                    <div className="metric-val" style={{ color: d.temperature > 40 ? "#f59e0b" : "#fff" }}>{Math.round(d.temperature)}<span>°C</span></div>
                    <div className="metric-lbl">Temp</div>
                  </div>
                  <div className="metric" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <SignalBars value={d.signal} />
                    <div className="metric-lbl" style={{ marginTop: 6 }}>{d.signal}%</div>
                  </div>
                </div>

                <div className="device-footer">
                  <div className="last-seen">Last seen: {timeAgo(d.lastSeen)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </div>
            <div className="modal-title">Remove device?</div>
            <div className="modal-text">
              This will permanently delete <b>{deleteTarget.deviceId}</b> and all <b>{deleteTarget.recordCount}</b> of its recorded readings. This action cannot be undone.
            </div>
            {deleteError && (
              <div style={{ fontSize: "12px", color: "#ff5c5c", marginBottom: "16px" }}>{deleteError}</div>
            )}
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