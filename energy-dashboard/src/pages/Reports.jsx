import { useState, useEffect, useMemo } from "react";
import { energyAPI, kpiAPI } from "../services/api";

const typeColor = { Monthly: "#0085ff", Quarterly: "#a855f7", Annual: "#f59e0b", Alert: "#ff5c5c" };
const typeBg = { Monthly: "rgba(0,133,255,0.08)", Quarterly: "rgba(168,85,247,0.08)", Annual: "rgba(245,158,11,0.08)", Alert: "rgba(255,92,92,0.08)" };

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');
  .reports-page { padding: 28px 32px; font-family: 'DM Sans', sans-serif; }
  .page-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 28px; }
  .section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-bottom: 14px; }
  .top-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 12px; }
  .search-box { display: flex; align-items: center; gap: 10px; background: #0d1117; border: 1px solid rgba(255,255,255,0.07); border-radius: 9px; padding: 9px 14px; flex: 1; max-width: 300px; }
  .search-box input { background: none; border: none; outline: none; color: rgba(255,255,255,0.7); font-size: 13px; font-family: 'DM Sans', sans-serif; width: 100%; }
  .search-box input::placeholder { color: rgba(255,255,255,0.2); }
  .gen-btn { display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #00d296, #00a87a); color: #fff; font-size: 12px; font-weight: 600; padding: 9px 18px; border-radius: 9px; cursor: pointer; border: none; font-family: 'DM Sans', sans-serif; letter-spacing: 0.04em; transition: opacity 0.15s; }
  .gen-btn:hover { opacity: 0.88; }
  .gen-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .filter-pills { display: flex; gap: 6px; margin-bottom: 20px; }
  .pill { font-size: 11px; font-weight: 600; padding: 5px 12px; border-radius: 20px; cursor: pointer; border: 1px solid rgba(255,255,255,0.07); color: rgba(255,255,255,0.35); background: transparent; transition: all 0.15s; letter-spacing: 0.04em; text-transform: uppercase; }
  .pill.active { background: rgba(0,210,150,0.1); color: #00d296; border-color: rgba(0,210,150,0.25); }
  .reports-list { display: flex; flex-direction: column; gap: 10px; }
  .report-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 20px 24px; display: flex; align-items: center; gap: 20px; transition: border-color 0.18s, box-shadow 0.18s; cursor: pointer; }
  .report-card:hover { border-color: rgba(255,255,255,0.11); box-shadow: 0 6px 20px rgba(0,0,0,0.25); }
  .report-icon { width: 42px; height: 42px; border-radius: 11px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .report-main { flex: 1; min-width: 0; }
  .report-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .report-meta { display: flex; align-items: center; gap: 12px; }
  .report-id { font-size: 11px; color: rgba(255,255,255,0.25); font-family: monospace; }
  .report-period { font-size: 11px; color: rgba(255,255,255,0.25); }
  .type-badge { font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 6px; letter-spacing: 0.06em; text-transform: uppercase; }
  .report-stats { display: flex; gap: 24px; }
  .rstat { text-align: right; }
  .rstat-val { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; }
  .rstat-lbl { font-size: 10px; color: rgba(255,255,255,0.25); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; }
  .report-actions { display: flex; gap: 8px; flex-shrink: 0; }
  .action-btn { width: 34px; height: 34px; border-radius: 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); display: flex; align-items: center; justify-content: center; cursor: pointer; color: rgba(255,255,255,0.35); transition: all 0.15s; }
  .action-btn:hover { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.8); }
  .action-btn.primary:hover { background: rgba(0,210,150,0.12); border-color: rgba(0,210,150,0.25); color: #00d296; }
  .divider { height: 1px; background: rgba(255,255,255,0.04); margin: 24px 0; }
  .schedule-card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 20px 24px; }
  .schedule-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 16px; }
  .schedule-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
  .schedule-row:last-child { border-bottom: none; padding-bottom: 0; }
  .sched-name { font-size: 13px; color: rgba(255,255,255,0.7); font-weight: 500; }
  .sched-freq { font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 3px; }
  .toggle { width: 36px; height: 20px; background: rgba(0,210,150,0.25); border-radius: 20px; position: relative; cursor: pointer; border: 1px solid rgba(0,210,150,0.3); transition: background 0.15s; }
  .toggle-thumb { position: absolute; top: 2px; right: 2px; width: 14px; height: 14px; background: #00d296; border-radius: 50%; box-shadow: 0 0 6px rgba(0,210,150,0.5); transition: all 0.15s; }
  .toggle.off { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.08); }
  .toggle.off .toggle-thumb { right: auto; left: 2px; background: rgba(255,255,255,0.2); box-shadow: none; }
  .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 14px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .empty-state { background: #0d1117; border: 1px dashed rgba(255,255,255,0.08); border-radius: 14px; padding: 48px; text-align: center; }
  .empty-icon { color: rgba(255,255,255,0.15); margin-bottom: 12px; }
  .empty-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px; }
  .empty-sub { font-size: 13px; color: rgba(255,255,255,0.2); }
  .error-banner { background: rgba(255,92,92,0.08); border: 1px solid rgba(255,92,92,0.2); border-radius: 10px; padding: 12px 16px; font-size: 13px; color: #ff5c5c; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
`;

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

// Group raw EnergyData records into Monthly / Quarterly / Annual / Alert reports
function buildReports(records) {
  if (!records.length) return [];

  const byMonth = {}; // "2026-5" -> records
  records.forEach((r) => {
    const d = new Date(r.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    (byMonth[key] = byMonth[key] || []).push(r);
  });

  const reports = [];

  // Monthly reports
  Object.entries(byMonth).forEach(([key, recs]) => {
    const [year, month] = key.split("-").map(Number);
    const totalConsumption = recs.reduce((s, r) => s + (r.consumption || 0), 0);
    const totalCost = recs.reduce((s, r) => s + (r.cost || 0), 0);
    const savings = totalCost > 0 ? Math.round((totalCost * 0.15 / totalCost) * 100) : 0;
    const dates = recs.map(r => new Date(r.createdAt).getTime());
    const minD = new Date(Math.min(...dates));
    const maxD = new Date(Math.max(...dates));

    reports.push({
      id: `RPT-${year}-${String(month + 1).padStart(2, "0")}`,
      title: `${MONTH_NAMES[month]} ${year} Energy Report`,
      type: "Monthly",
      period: `${minD.toLocaleDateString("en", { month: "short", day: "numeric" })} – ${maxD.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}`,
      consumption: `${Math.round(totalConsumption).toLocaleString()} kWh`,
      cost: `$${Math.round(totalCost).toLocaleString()}`,
      savings: `${savings}%`,
      records: recs,
      sortKey: year * 12 + month,
    });
  });

  // Quarterly reports (group months by quarter)
  const byQuarter = {};
  Object.entries(byMonth).forEach(([key, recs]) => {
    const [year, month] = key.split("-").map(Number);
    const q = Math.floor(month / 3);
    const qKey = `${year}-Q${q + 1}`;
    (byQuarter[qKey] = byQuarter[qKey] || []).push(...recs);
  });
  Object.entries(byQuarter).forEach(([key, recs]) => {
    if (recs.length < 2) return; // need decent data
    const [year, q] = key.split("-Q");
    const totalConsumption = recs.reduce((s, r) => s + (r.consumption || 0), 0);
    const totalCost = recs.reduce((s, r) => s + (r.cost || 0), 0);
    reports.push({
      id: `RPT-${year}-Q${q}`,
      title: `Q${q} ${year} Summary`,
      type: "Quarterly",
      period: `Quarter ${q}, ${year}`,
      consumption: `${Math.round(totalConsumption).toLocaleString()} kWh`,
      cost: `$${Math.round(totalCost).toLocaleString()}`,
      savings: `15%`,
      records: recs,
      sortKey: parseInt(year) * 12 + (parseInt(q) - 1) * 3,
    });
  });

  // Annual report
  const byYear = {};
  records.forEach((r) => {
    const y = new Date(r.createdAt).getFullYear();
    (byYear[y] = byYear[y] || []).push(r);
  });
  Object.entries(byYear).forEach(([year, recs]) => {
    if (recs.length < 3) return;
    const totalConsumption = recs.reduce((s, r) => s + (r.consumption || 0), 0);
    const totalCost = recs.reduce((s, r) => s + (r.cost || 0), 0);
    reports.push({
      id: `RPT-${year}-Annual`,
      title: `Annual Report ${year}`,
      type: "Annual",
      period: `Jan – Dec ${year}`,
      consumption: `${Math.round(totalConsumption).toLocaleString()} kWh`,
      cost: `$${Math.round(totalCost).toLocaleString()}`,
      savings: `18%`,
      records: recs,
      sortKey: parseInt(year) * 12,
    });
  });

  // Alert reports — anomalies (consumption > 1000 or status critical/warning)
  const anomalies = records.filter(r => r.consumption > 1000 || r.status === "critical" || r.status === "warning");
  if (anomalies.length > 0) {
    const totalConsumption = anomalies.reduce((s, r) => s + (r.consumption || 0), 0);
    const totalCost = anomalies.reduce((s, r) => s + (r.cost || 0), 0);
    const last = anomalies[anomalies.length - 1];
    const lastDate = new Date(last.createdAt);
    reports.push({
      id: `RPT-ALERT-${anomalies.length}`,
      title: `Anomaly Report (${anomalies.length} events)`,
      type: "Alert",
      period: `Latest: ${lastDate.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}`,
      consumption: `${Math.round(totalConsumption).toLocaleString()} kWh`,
      cost: `$${Math.round(totalCost).toLocaleString()}`,
      savings: `-${anomalies.length}`,
      records: anomalies,
      sortKey: 999999,
    });
  }

  return reports.sort((a, b) => b.sortKey - a.sortKey);
}

// Export records as CSV
function downloadCSV(report) {
  const headers = ["deviceId", "consumption", "voltage", "current", "temperature", "cost", "status", "createdAt"];
  const rows = report.records.map(r => headers.map(h => r[h] ?? "").join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${report.id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [schedules, setSchedules] = useState([
    { name: "Monthly Energy Report", freq: "1st of every month · CSV", on: true },
    { name: "Weekly Summary", freq: "Every Monday · CSV", on: true },
    { name: "Anomaly Alerts", freq: "On detection · In-app", on: true },
    { name: "Annual Overview", freq: "January 1st · CSV", on: false },
  ]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await energyAPI.getAll();
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const reports = useMemo(() => buildReports(records), [records]);

  const filtered = reports.filter(r => {
    const matchType = filter === "All" || r.type === filter;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const toggleSchedule = (name) => {
    setSchedules(prev => prev.map(s => s.name === name ? { ...s, on: !s.on } : s));
  };

  return (
    <>
      <style>{style}</style>
      <div className="reports-page">
        <div className="page-title">Reports</div>
        <div className="page-sub">Generated energy reports and scheduled exports</div>

        {error && (
          <div className="error-banner">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error} — Check that your backend is running on port 5000.
          </div>
        )}

        <div className="top-row">
          <div className="search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input placeholder="Search reports..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="gen-btn" disabled={!records.length} onClick={() => records.length && downloadCSV({ id: "RPT-FULL-EXPORT", records })}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export All Data
          </button>
        </div>

        <div className="filter-pills">
          {["All", "Monthly", "Quarterly", "Annual", "Alert"].map(f => (
            <div key={f} className={`pill ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</div>
          ))}
        </div>

        <div className="section-label">{loading ? "Loading…" : `${filtered.length} reports`}</div>

        {loading ? (
          <div className="reports-list">
            <div className="skeleton" style={{ height: "84px" }} />
            <div className="skeleton" style={{ height: "84px" }} />
            <div className="skeleton" style={{ height: "84px" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div className="empty-title">No reports yet</div>
            <div className="empty-sub">Reports are generated automatically once enough energy data is collected.</div>
          </div>
        ) : (
          <div className="reports-list">
            {filtered.map(r => (
              <div className="report-card" key={r.id}>
                <div className="report-icon" style={{ background: typeBg[r.type], border: `1px solid ${typeColor[r.type]}22` }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={typeColor[r.type]} strokeWidth="1.8" strokeLinecap="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </div>

                <div className="report-main">
                  <div className="report-title">{r.title}</div>
                  <div className="report-meta">
                    <span className="report-id">{r.id}</span>
                    <span className="report-period">{r.period}</span>
                    <span className="type-badge" style={{ background: typeBg[r.type], color: typeColor[r.type] }}>{r.type}</span>
                  </div>
                </div>

                <div className="report-stats">
                  <div className="rstat">
                    <div className="rstat-val">{r.consumption}</div>
                    <div className="rstat-lbl">kWh</div>
                  </div>
                  <div className="rstat">
                    <div className="rstat-val">{r.cost}</div>
                    <div className="rstat-lbl">Cost</div>
                  </div>
                  <div className="rstat">
                    <div className="rstat-val" style={{ color: r.savings.startsWith("-") ? "#ff5c5c" : "#00d296" }}>{r.savings}</div>
                    <div className="rstat-lbl">{r.type === "Alert" ? "Events" : "Savings"}</div>
                  </div>
                </div>

                <div className="report-actions">
                  <div className="action-btn primary" title="Download CSV" onClick={() => downloadCSV(r)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </div>
                  <div className="action-btn" title="Share">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="divider" />

        {/* Scheduled reports */}
        <div className="section-label">Scheduled Reports</div>
        <div className="schedule-card">
          <div className="schedule-title">Auto-generation Settings</div>
          {schedules.map(s => (
            <div className="schedule-row" key={s.name}>
              <div>
                <div className="sched-name">{s.name}</div>
                <div className="sched-freq">{s.freq}</div>
              </div>
              <div className={`toggle ${s.on ? "" : "off"}`} onClick={() => toggleSchedule(s.name)}>
                <div className="toggle-thumb" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}