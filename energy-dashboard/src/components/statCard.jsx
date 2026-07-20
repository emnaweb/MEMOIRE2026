import { Box, Typography } from "@mui/material";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .stat-card {
    background: #0d1117;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 22px 24px;
    min-width: 220px;
    position: relative;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    transition: border-color 0.2s, box-shadow 0.2s;
    cursor: default;
  }

  .stat-card:hover {
    border-color: rgba(0,210,150,0.25);
    box-shadow: 0 0 24px rgba(0,210,150,0.07);
  }

  .stat-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, #00d296, #0085ff);
    opacity: 0;
    transition: opacity 0.2s;
    border-radius: 14px 14px 0 0;
  }

  .stat-card:hover::before {
    opacity: 1;
  }

  .stat-card-glow {
    position: absolute;
    top: -40px; right: -40px;
    width: 120px; height: 120px;
    background: radial-gradient(circle, rgba(0,210,150,0.06) 0%, transparent 70%);
    pointer-events: none;
  }

  .stat-card-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.3);
    margin-bottom: 10px;
  }

  .stat-card-value {
    font-family: 'Syne', sans-serif;
    font-size: 32px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .stat-card-icon {
    position: absolute;
    top: 20px; right: 20px;
    width: 36px; height: 36px;
    border-radius: 10px;
    background: rgba(0,210,150,0.08);
    border: 1px solid rgba(0,210,150,0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #00d296;
  }

  .stat-card-trend {
    margin-top: 12px;
    font-size: 12px;
    font-weight: 500;
    color: #00d296;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .stat-card-trend.down {
    color: #ff5c5c;
  }
`;

export default function StatCard({ title, value, trend, trendUp = true, icon }) {
  return (
    <>
      <style>{style}</style>
      <div className="stat-card">
        <div className="stat-card-glow" />

        {icon && (
          <div className="stat-card-icon">
            {icon}
          </div>
        )}

        <div className="stat-card-label">{title}</div>
        <div className="stat-card-value">{value}</div>

        {trend && (
          <div className={`stat-card-trend ${trendUp ? "" : "down"}`}>
            {trendUp ? (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="18 15 12 9 6 15" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            )}
            {trend}
          </div>
        )}
      </div>
    </>
  );
}