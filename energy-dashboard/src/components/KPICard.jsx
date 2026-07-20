const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .kpi-card {
    background: #0d1117;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 22px 24px;
    position: relative;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
    cursor: default;
  }

  .kpi-card:hover {
    border-color: rgba(0,210,150,0.2);
    transform: translateY(-2px);
    box-shadow: 0 12px 32px rgba(0,0,0,0.3), 0 0 20px rgba(0,210,150,0.05);
  }

  .kpi-card::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(0,210,150,0.3), transparent);
    opacity: 0;
    transition: opacity 0.2s;
  }

  .kpi-card:hover::after {
    opacity: 1;
  }

  .kpi-bg-orb {
    position: absolute;
    bottom: -30px; right: -30px;
    width: 100px; height: 100px;
    background: radial-gradient(circle, rgba(0,210,150,0.05) 0%, transparent 70%);
    pointer-events: none;
  }

  .kpi-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }

  .kpi-label {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.3);
  }

  .kpi-icon {
    width: 32px; height: 32px;
    border-radius: 9px;
    background: rgba(0,210,150,0.08);
    border: 1px solid rgba(0,210,150,0.14);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #00d296;
  }

  .kpi-value {
    font-family: 'Syne', sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.02em;
    line-height: 1;
    margin-bottom: 10px;
  }

  .kpi-value span {
    font-size: 14px;
    font-weight: 400;
    color: rgba(255,255,255,0.35);
    margin-left: 4px;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: 0;
  }

  .kpi-footer {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 500;
  }

  .kpi-trend-up {
    color: #00d296;
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .kpi-trend-down {
    color: #ff5c5c;
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .kpi-period {
    color: rgba(255,255,255,0.25);
    font-size: 11px;
    font-weight: 400;
  }
`;

const KPICard = ({ title, value, unit, trend, trendUp = true, period = "vs last week", icon }) => {
  return (
    <>
      <style>{style}</style>
      <div className="kpi-card">
        <div className="kpi-bg-orb" />

        <div className="kpi-top">
          <div className="kpi-label">{title}</div>
          {icon && <div className="kpi-icon">{icon}</div>}
        </div>

        <div className="kpi-value">
          {value}
          {unit && <span>{unit}</span>}
        </div>

        {trend && (
          <div className="kpi-footer">
            <div className={trendUp ? "kpi-trend-up" : "kpi-trend-down"}>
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
            <span className="kpi-period">{period}</span>
          </div>
        )}
      </div>
    </>
  );
};

export default KPICard;