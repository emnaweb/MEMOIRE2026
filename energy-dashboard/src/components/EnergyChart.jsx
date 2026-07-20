import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";

const data = [
  { name: "Mon", value: 400 },
  { name: "Tue", value: 300 },
  { name: "Wed", value: 600 },
  { name: "Thu", value: 200 },
  { name: "Fri", value: 700 },
];

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .chart-wrapper {
    background: #0d1117;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 24px;
    font-family: 'DM Sans', sans-serif;
  }

  .chart-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 24px;
  }

  .chart-title {
    font-family: 'Syne', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: 0.01em;
    margin-bottom: 4px;
  }

  .chart-subtitle {
    font-size: 12px;
    color: rgba(255,255,255,0.3);
    font-weight: 400;
  }

  .chart-tabs {
    display: flex;
    gap: 4px;
    background: rgba(255,255,255,0.04);
    border-radius: 8px;
    padding: 3px;
  }

  .chart-tab {
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 6px;
    cursor: pointer;
    color: rgba(255,255,255,0.35);
    transition: all 0.15s;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .chart-tab.active {
    background: rgba(0,210,150,0.12);
    color: #00d296;
  }

  .chart-tooltip {
    background: #161b22 !important;
    border: 1px solid rgba(255,255,255,0.1) !important;
    border-radius: 8px !important;
    padding: 8px 12px !important;
    font-family: 'DM Sans', sans-serif !important;
    box-shadow: 0 8px 24px rgba(0,0,0,0.4) !important;
  }
`;

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "#161b22",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "8px",
        padding: "8px 14px",
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
        <div style={{ fontSize: "18px", fontFamily: "'Syne', sans-serif", fontWeight: "700", color: "#00d296" }}>
          {payload[0].value} <span style={{ fontSize: "12px", fontWeight: "400", color: "rgba(255,255,255,0.4)" }}>kWh</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function EnergyChart() {
  return (
    <>
      <style>{style}</style>
      <div className="chart-wrapper">
        <div className="chart-header">
          <div>
            <div className="chart-title">Energy Consumption</div>
            <div className="chart-subtitle">Weekly overview · kWh</div>
          </div>
          <div className="chart-tabs">
            <div className="chart-tab">Day</div>
            <div className="chart-tab active">Week</div>
            <div className="chart-tab">Month</div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00d296" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#00d296" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 12, fontFamily: "'DM Sans', sans-serif" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#00d296"
              strokeWidth={1}
              fill="url(#energyGrad)"
              dot={{ fill: "#00d296", r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#00d296", stroke: "rgba(0,210,150,0.3)", strokeWidth: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}