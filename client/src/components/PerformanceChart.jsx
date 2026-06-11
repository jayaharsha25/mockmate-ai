import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", padding: "12px 16px" }}>
        <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", margin: "0 0 4px" }}>{label}</p>
        <p style={{ fontSize: "18px", fontWeight: 700, color: "#3b82f6", margin: 0 }}>{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

function PerformanceChart({ interviews }) {
  const data = interviews.map((item, index) => ({ interview: `#${index + 1}`, score: item.score || 0 }));

  return (
    <div style={{ borderRadius: "18px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" }}>
        <div>
          <h2 style={{ fontSize: "17px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 4px" }}>Performance Trend</h2>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", margin: 0 }}>Score progression across all interviews.</p>
        </div>
        {data.length > 0 && (
          <div style={{ padding: "6px 14px", borderRadius: "8px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
            <span style={{ fontSize: "12px", fontWeight: 600, color: "#93c5fd" }}>{data.length} sessions</span>
          </div>
        )}
      </div>

      {data.length === 0 ? (
        <div style={{ height: "240px", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: "28px" }}>📈</div>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.3)", margin: 0 }}>Complete your first interview to see your trend.</p>
        </div>
      ) : (
        <div style={{ height: "280px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="interview" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#0a0a0f" }} activeDot={{ r: 6, fill: "#60a5fa", stroke: "#0a0a0f", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default PerformanceChart;
