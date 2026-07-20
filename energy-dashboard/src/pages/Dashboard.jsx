// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { kpiAPI, energyAPI } from "../services/api";
import StatCard from "../components/StatCard";
import EnergyChart from "../components/LineChart";
import EnergyBarChart from "../components/BarChart";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');
  .dashboard-content { padding: 28px 32px; font-family: 'DM Sans', sans-serif; }
  .section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.2); margin-bottom: 14px; }
  .stat-cards-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .charts-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
  .dashboard-divider { height: 1px; background: rgba(255,255,255,0.04); margin: 28px 0; }
  .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 14px; }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .empty-state { background: #0d1117; border: 1px dashed rgba(255,255,255,0.08); border-radius: 14px; padding: 48px; text-align: center; }
  .empty-icon { color: rgba(255,255,255,0.15); margin-bottom: 12px; }
  .empty-title { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px; }
  .empty-sub { font-size: 13px; color: rgba(255,255,255,0.2); }
  .error-banner { background: rgba(255,92,92,0.08); border: 1px solid rgba(255,92,92,0.2); border-radius: 10px; padding: 12px 16px; font-size: 13px; color: #ff5c5c; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
`;

function SkeletonCard() {
  return <div className="skeleton" style={{ height: "110px" }} />;
}

export default function Dashboard() {
  const [kpi, setKpi] = useState(null);
  const [chartData, setChartData] = useState([]);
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
        const formatted = energyData.slice(-7).map((d) => ({
          name: new Date(d.createdAt).toLocaleDateString("en", { weekday: "short" }),
          value: d.consumption,
          target: Math.round(d.consumption * 1.2),
          consumption: d.consumption,
        }));
        setChartData(formatted);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : Math.round(n));

  return (
    <>
      <style>{style}</style>
      <div className="dashboard-content">
        {error && (
          <div className="error-banner">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error} — Check that your backend is running on port 5000.
          </div>
        )}

        <div className="section-label">Overview</div>
        <div className="stat-cards-row">
          {loading ? (
            <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
          ) : (
            <>
              <StatCard
                title="Consumption"
                value={kpi ? `${fmt(kpi.totalConsumption)} kWh` : "—"}
                trend={kpi?.count > 0 ? `${kpi.count} records` : null}
                trendUp={true}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>}
              />
              <StatCard
                title="Cost"
                value={kpi ? `$${fmt(kpi.totalCost)}` : "—"}
                trend={kpi ? `ROI ${kpi.roi}%` : null}
                trendUp={true}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
              />
              <StatCard
                title="Savings"
                value={kpi ? `$${fmt(kpi.totalSavings)}` : "—"}
                trend={kpi?.anomalies > 0 ? `${kpi.anomalies} anomalies` : "+15%"}
                trendUp={kpi?.anomalies === 0}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>}
              />
            </>
          )}
        </div>

        <div className="dashboard-divider" />

        <div className="section-label">Analytics</div>
        {chartData.length === 0 && !loading ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
              </svg>
            </div>
            <div className="empty-title">No data yet</div>
            <div className="empty-sub">Send energy data from your ESP32 or IoT devices to see charts here.</div>
          </div>
        ) : (
          <div className="charts-grid">
            <EnergyChart data={chartData} />
            <EnergyBarChart data={chartData} />
          </div>
        )}
      </div>
    </>
  );
}