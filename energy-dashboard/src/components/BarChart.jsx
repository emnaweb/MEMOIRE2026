import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { useState } from "react";

const data = [
  { name: "Mon", consumption: 400, target: 500 },
  { name: "Tue", consumption: 300, target: 450 },
  { name: "Wed", consumption: 600, target: 500 },
  { name: "Thu", consumption: 200, target: 400 },
  { name: "Fri", consumption: 700, target: 550 },
  { name: "Sat", consumption: 350, target: 400 },
  { name: "Sun", consumption: 280, target: 350 },
];

const style = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .bar-chart-wrapper {
    background: #0d1117;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 14px;
    padding: 24px;
    font-family: 'DM Sans', sans-serif;
  }

  .bar-chart-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 24px;
  }

  .bar-chart-title {
    font-family: 'Syne', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: 0.01em;
    margin-bottom: 4px;
  }

  .bar-chart-subtitle {
    font-size: 12px;
    color: rgba(255,255,255,0.3);
    font-weight: 400;
  }

  .bar-chart-legend {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 500;
    color: rgba(255,255,255,0.4);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    flex-shrink: 0;
  }
`;

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "#161b22",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "10px",
        padding: "12px 16px",
        fontFamily: "'DM Sans', sans-serif",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      }}>
        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
          {label}
        </div>
        {payload.map((entry, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: i < payload.length - 1 ? "6px" : 0 }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: entry.fill, flexShrink: 0 }} />
            <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", textTransform: "capitalize" }}>{entry.dataKey}</span>
            <span style={{ fontFamily: "'Syne', sans-serif", fontSize: "15px", fontWeight: "700", color: "#fff", marginLeft: "auto", paddingLeft: "16px" }}>
              {entry.value} <span style={{ fontSize: "11px", fontWeight: "400", color: "rgba(255,255,255,0.3)" }}>kWh</span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function EnergyBarChart() {
  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <>
      <style>{style}</style>
      <div className="bar-chart-wrapper">
        <div className="bar-chart-header">
          <div>
            <div className="bar-chart-title">Daily Energy Usage</div>
            <div className="bar-chart-subtitle">Consumption vs Target · kWh</div>
          </div>
          <div className="bar-chart-legend">
            <div className="legend-item">
              <div className="legend-dot" style={{ background: "#00d296" }} />
              Actual
            </div>
            <div className="legend-item">
              <div className="legend-dot" style={{ background: "rgba(0,133,255,0.6)" }} />
              Target
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={260}>
          <BarChart
            data={data}
            margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            barGap={4}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id="barGradGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00d296" stopOpacity={1} />
                <stop offset="100%" stopColor="#00a87a" stopOpacity={0.8} />
              </linearGradient>
              <linearGradient id="barGradBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0085ff" stopOpacity={0.7} />
                <stop offset="100%" stopColor="#0055cc" stopOpacity={0.4} />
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
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
            />

            <Bar dataKey="consumption" fill="url(#barGradGreen)" radius={[5, 5, 0, 0]} maxBarSize={28}
              onMouseEnter={(_, index) => setActiveIndex(index)}
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={activeIndex === index ? "#00eaaa" : "url(#barGradGreen)"}
                  opacity={activeIndex !== null && activeIndex !== index ? 0.5 : 1}
                />
              ))}
            </Bar>

            <Bar dataKey="target" fill="url(#barGradBlue)" radius={[5, 5, 0, 0]} maxBarSize={28}
              onMouseEnter={(_, index) => setActiveIndex(index)}
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={activeIndex === index ? "#40a0ff" : "url(#barGradBlue)"}
                  opacity={activeIndex !== null && activeIndex !== index ? 0.4 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}