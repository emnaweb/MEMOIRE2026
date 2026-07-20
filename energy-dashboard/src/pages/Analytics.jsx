import { useState, useEffect, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie
} from "recharts";
import { kpiAPI, energyAPI } from "../services/api";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');
  .analytics-page { padding: 28px 32px; font-family: 'DM Sans', sans-serif; }
  .page-title { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 32px; }
  .section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-bottom: 14px; margin-top: 28px; }
  .section-label:first-of-type { margin-top: 0; }
  .card { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 24px; }
  .card-title { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .card-sub { font-size: 12px; color: rgba(255,255,255,0.3); margin-bottom: 20px; }
  .two-col { display: grid; grid-template-columns: 1.5fr 1fr; gap: 16px; }
  .three-col { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 0; }
  .stat-mini { background: #0d1117; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 20px 22px; }
  .stat-mini-label { font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.3); margin-bottom: 10px; }
  .stat-mini-value { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; color: #fff; line-height: 1; }
  .stat-mini-value span { font-size: 13px; font-weight: 400; color: rgba(255,255,255,0.3); margin-left: 4px; font-family: 'DM Sans', sans-serif; }
  .stat-mini-trend { margin-top: 10px; font-size: 12px; font-weight: 500; color: #00d296; display: flex; align-items: center; gap: 4px; }
  .stat-mini-trend.down { color: #ff5c5c; }
  .divider { height: 1px; background: rgba(255,255,255,0.04); margin: 28px 0; }
  .pie-legend { display: flex; flex-direction: column; justify-content: center; gap: 12px; padding-left: 8px; }
  .pie-legend-item { display: flex; align-items: center; gap: 10px; }
  .pie-dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
  .pie-legend-label { font-size: 12px; color: rgba(255,255,255,0.5); flex: 1; }
  .pie-legend-val { font-size: 13px; font-weight: 600; color: #fff; font-family: 'Syne', sans-serif; }
  .pie-inner { display: flex; align-items: center; gap: 0; }
  .tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.04); border-radius: 8px; padding: 3px; width: fit-content; margin-bottom: 20px; }
  .tab { font-size: 11px; font-weight: 600; padding: 5px 12px; border-radius: 6px; cursor: pointer; color: rgba(255,255,255,0.35); transition: all 0.15s; letter-spacing: 0.04em; text-transform: uppercase; }
  .tab.active { background: rgba(0,210,150,0.12); color: #00d296; }
  .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 14px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .empty-state { background: #0d1117; border: 1px dashed rgba(255,255,255,0.08); border-radius: 14px; padding: 48px; text-align: center; }
  .empty-icon { color: rgba(255,255,255,0.15); margin-bottom: 12px; }
  .empty-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px; }
  .empty-sub { font-size: 13px; color: rgba(255,255,255,0.2); }
  .error-banner { background: rgba(255,92,92,0.08); border: 1px solid rgba(255,92,92,0.2); border-radius: 10px; padding: 12px 16px; font-size: 13px; color: #ff5c5c; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#161b22", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", padding: "10px 14px", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
      {payload.map((e, i) => (
        <div key={i} style={{ fontSize: "14px", fontFamily: "'Syne', sans-serif", fontWeight: "700", color: e.stroke || e.fill || "#00d296", marginBottom: i < payload.length - 1 ? 4 : 0 }}>
          {e.value} <span style={{ fontSize: "11px", fontWeight: "400", color: "rgba(255,255,255,0.3)" }}>{e.name === "cost" ? "$" : "kWh"}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Helpers ──────────────────────────────────────────────
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function buildMonthlyData(records) {
  const buckets = MONTHS.map((name) => ({ name, consumption: 0, cost: 0 }));
  records.forEach((r) => {
    const m = new Date(r.createdAt).getMonth();
    buckets[m].consumption += r.consumption || 0;
    buckets[m].cost += r.cost || 0;
  });
  return buckets.map((b) => ({ ...b, consumption: Math.round(b.consumption), cost: Math.round(b.cost) }));
}

function buildPeakData(records) {
  const buckets = Array.from({ length: 8 }, (_, i) => ({ hour: `${(i * 3).toString().padStart(2, "0")}h`, value: 0, count: 0 }));
  records.forEach((r) => {
    const h = new Date(r.createdAt).getHours();
    const idx = Math.floor(h / 3);
    buckets[idx].value += r.consumption || 0;
    buckets[idx].count += 1;
  });
  return buckets.map((b) => ({ hour: b.hour, value: b.count ? Math.round(b.value / b.count) : 0 }));
}

function buildPieData(records) {
  // Group by status as a proxy for "category" since no device-type field exists
  const groups = { normal: 0, warning: 0, critical: 0 };
  records.forEach((r) => { groups[r.status || "normal"] = (groups[r.status || "normal"] || 0) + (r.consumption || 0); });
  const total = groups.normal + groups.warning + groups.critical || 1;
  return [
    { name: "Normal", value: Math.round((groups.normal / total) * 100), color: "#00d296" },
    { name: "Warning", value: Math.round((groups.warning / total) * 100), color: "#f59e0b" },
    { name: "Critical", value: Math.round((groups.critical / total) * 100), color: "#ff5c5c" },
  ].filter((d) => d.value > 0);
}

const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : Math.round(n || 0));

export default function Analytics() {
  const [activeTab, setActiveTab] = useState("Year");
  const [kpi, setKpi] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [kpiData, energyData] = await Promise.all([
          kpiAPI.getKPI(),
          energyAPI.getAll(),
        ]);
        setKpi(kpiData);
        setRecords(energyData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const monthlyData = useMemo(() => buildMonthlyData(records), [records]);
  const peakData = useMemo(() => buildPeakData(records), [records]);
  const pieData = useMemo(() => buildPieData(records), [records]);

  const filteredMonthly = useMemo(() => {
    if (activeTab === "Quarter") return monthlyData.slice(-3);
    if (activeTab === "Year") return monthlyData;
    return monthlyData; // "All" same dataset (only 12 months tracked)
  }, [activeTab, monthlyData]);

  const peakMax = Math.max(...peakData.map((p) => p.value), 1);

  return (
    <>
      <style>{style}</style>
      <div className="analytics-page">
        <div className="page-title">Analytics</div>
        <div className="page-sub">Full energy performance breakdown</div>

        {error && (
          <div className="error-banner">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error} — Check that your backend is running on port 5000.
          </div>
        )}

        {/* Mini stats */}
        <div className="section-label">Annual Summary</div>
        <div className="three-col">
          {loading ? (
            <>
              <div className="skeleton" style={{ height: "100px" }} />
              <div className="skeleton" style={{ height: "100px" }} />
              <div className="skeleton" style={{ height: "100px" }} />
            </>
          ) : (
            <>
              <div className="stat-mini">
                <div className="stat-mini-label">Total Consumption</div>
                <div className="stat-mini-value">{fmt(kpi?.totalConsumption)}<span>kWh</span></div>
                <div className="stat-mini-trend">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                  {kpi?.count || 0} records
                </div>
              </div>
              <div className="stat-mini">
                <div className="stat-mini-label">Total Cost</div>
                <div className="stat-mini-value">${fmt(kpi?.totalCost)}</div>
                <div className="stat-mini-trend">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                  ROI {kpi?.roi || 0}%
                </div>
              </div>
              <div className="stat-mini">
                <div className="stat-mini-label">Avg Consumption</div>
                <div className="stat-mini-value">{fmt(kpi?.averageConsumption)}<span>kWh</span></div>
                <div className={`stat-mini-trend ${kpi?.anomalies > 0 ? "down" : ""}`}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <polyline points={kpi?.anomalies > 0 ? "6 9 12 15 18 9" : "18 15 12 9 6 15"} />
                  </svg>
                  {kpi?.anomalies || 0} anomalies
                </div>
              </div>
            </>
          )}
        </div>

        <div className="divider" />

        {/* Main chart */}
        <div className="section-label">Consumption & Cost</div>
        <div className="card">
          <div className="card-title">Monthly Overview</div>
          <div className="card-sub">Consumption (kWh) and cost ($) per month</div>
          <div className="tabs">
            {["Quarter", "Year", "All"].map(t => (
              <div key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>{t}</div>
            ))}
          </div>

          {loading ? (
            <div className="skeleton" style={{ height: "240px" }} />
          ) : records.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
                </svg>
              </div>
              <div className="empty-title">No data yet</div>
              <div className="empty-sub">Send energy data from your devices to populate this chart.</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={filteredMonthly} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d296" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#00d296" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0085ff" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#0085ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.06)", strokeWidth: 1 }} />
                <Area type="monotone" dataKey="consumption" stroke="#00d296" strokeWidth={2} fill="url(#aGreen)" dot={false} activeDot={{ r: 5, fill: "#00d296", strokeWidth: 0 }} />
                <Area type="monotone" dataKey="cost" stroke="#0085ff" strokeWidth={2} fill="url(#aBlue)" dot={false} activeDot={{ r: 5, fill: "#0085ff", strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="divider" />

        {/* Bottom row */}
        <div className="section-label">Breakdown</div>
        <div className="two-col">
          {/* Peak hours */}
          <div className="card">
            <div className="card-title">Peak Hours</div>
            <div className="card-sub">Average consumption by hour of day (3h buckets)</div>
            {loading ? (
              <div className="skeleton" style={{ height: "200px" }} />
            ) : records.length === 0 ? (
              <div className="empty-state" style={{ padding: "32px" }}>
                <div className="empty-sub">No hourly data available yet.</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={peakData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="hour" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={22}>
                    {peakData.map((e, i) => (
                      <Cell key={i} fill={e.value >= peakMax * 0.75 ? "#00d296" : "rgba(0,210,150,0.3)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Distribution pie */}
          <div className="card">
            <div className="card-title">Status Distribution</div>
            <div className="card-sub">Share of consumption by status</div>
            {loading ? (
              <div className="skeleton" style={{ height: "200px" }} />
            ) : pieData.length === 0 ? (
              <div className="empty-state" style={{ padding: "32px" }}>
                <div className="empty-sub">No status data available yet.</div>
              </div>
            ) : (
              <div className="pie-inner">
                <ResponsiveContainer width="55%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pie-legend">
                  {pieData.map((e) => (
                    <div className="pie-legend-item" key={e.name}>
                      <div className="pie-dot" style={{ background: e.color }} />
                      <span className="pie-legend-label">{e.name}</span>
                      <span className="pie-legend-val">{e.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}