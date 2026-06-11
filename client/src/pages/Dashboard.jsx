import DashboardLayout from "../layouts/DashboardLayout";
import StatCard from "../components/StatCard";
import PerformanceChart from "../components/PerformanceChart";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try { const res = await API.get("/interviews/history"); setInterviews(res.data.interviews || []); }
    catch (error) { console.log(error); }
  };

  const scores = interviews.map(i => i.score || 0);
  const totalInterviews = interviews.length;
  const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
  const worstScore = scores.length > 0 ? Math.min(...scores) : 0;
  const reportsGenerated = interviews.filter(i => i.feedback).length;

  const container = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };
  const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22,1,0.36,1] } } };

  return (
    <DashboardLayout>
      <motion.div variants={container} initial="hidden" animate="visible" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

        {/* Hero card */}
        <motion.div variants={item} style={{ borderRadius: "20px", padding: "40px 48px", border: "1px solid rgba(255,255,255,0.07)", background: "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(139,92,246,0.05) 50%, rgba(255,255,255,0.02) 100%)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -60, right: -60, width: 300, height: 300, background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
          <p style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.08em", color: "rgba(255,255,255,0.3)", marginBottom: "12px" }}>DASHBOARD</p>
          <h1 style={{ fontSize: "36px", fontWeight: 700, letterSpacing: "-0.03em", margin: "0 0 10px" }}>Welcome back 👋</h1>
          <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.4)", margin: "0 0 32px" }}>Track your progress, practice interviews, and prepare for your dream role.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[
              { label: "Start Interview", primary: true, path: "/interview/setup" },
              { label: "Analyze Resume", primary: false, path: "/resume" },
              { label: "Profile", primary: false, path: "/profile" },
            ].map(btn => (
              <button key={btn.label} onClick={() => navigate(btn.path)}
                style={{ padding: "10px 22px", borderRadius: "10px", fontSize: "14px", fontWeight: btn.primary ? 600 : 500, cursor: "pointer", border: btn.primary ? "none" : "1px solid rgba(255,255,255,0.1)", background: btn.primary ? "#fff" : "rgba(255,255,255,0.04)", color: btn.primary ? "#0a0a0f" : "rgba(255,255,255,0.7)", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; if (!btn.primary) e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; if (!btn.primary) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Stat cards */}
        <motion.div variants={item} style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
          <StatCard title="Total Interviews" value={totalInterviews} color="text-white" />
          <StatCard title="Average Score" value={`${averageScore}%`} color="text-white" />
          <StatCard title="Best Score" value={`${bestScore}%`} color="text-white" />
          <StatCard title="AI Reports" value={reportsGenerated} color="text-white" />
        </motion.div>

        {/* Performance + Insights */}
        <motion.div variants={item} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {/* Quick actions */}
          <div style={{ borderRadius: "18px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "28px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 6px" }}>Quick actions</h2>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", margin: "0 0 20px" }}>Continue your interview prep journey.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button onClick={() => navigate("/interview/setup")} style={{ width: "100%", padding: "12px", borderRadius: "10px", background: "#fff", color: "#0a0a0f", fontSize: "14px", fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.opacity = "0.88"} onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
                Start new interview
              </button>
              <button onClick={() => navigate("/resume")} style={{ width: "100%", padding: "12px", borderRadius: "10px", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.7)", fontSize: "14px", fontWeight: 500, border: "1px solid rgba(255,255,255,0.08)", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.07)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}>
                Resume analyzer
              </button>
            </div>
          </div>

          {/* Performance insights */}
          <div style={{ borderRadius: "18px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "28px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 20px" }}>Performance insights</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { label: "Total interviews", value: totalInterviews },
                { label: "Average score", value: `${averageScore}%` },
                { label: "Best score", value: `${bestScore}%` },
                { label: "Worst score", value: `${worstScore}%` },
                { label: "AI reports generated", value: reportsGenerated },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "14px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>{row.label}</span>
                  <span style={{ fontSize: "14px", fontWeight: 600, letterSpacing: "-0.01em" }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Chart */}
        <motion.div variants={item}><PerformanceChart interviews={interviews} /></motion.div>

        {/* History */}
        <motion.div variants={item} style={{ borderRadius: "18px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "28px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 20px" }}>Interview history</h2>
          {interviews.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>🎯</div>
              <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.35)", margin: 0 }}>No interviews yet. Start your first one above.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {interviews.map(item => (
                <motion.div key={item._id} whileHover={{ x: 4 }} onClick={() => navigate("/interview-details", { state: { interview: item } })}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)", padding: "18px 22px", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <h3 style={{ fontSize: "15px", fontWeight: 600, letterSpacing: "-0.01em", margin: 0 }}>{item.role}</h3>
                      <span style={{ fontSize: "11px", padding: "3px 10px", borderRadius: "100px", background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.45)" }}>{item.type}</span>
                    </div>
                    <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: 0 }}>{item.difficulty} · {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  </div>
                  <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: 16 }}>
                    <div>
                      <div style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "-0.03em", color: (item.score||0) >= 80 ? "#34d399" : (item.score||0) >= 60 ? "#fbbf24" : "#f87171" }}>{item.score || 0}%</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)" }}>Score</div>
                    </div>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "rgba(255,255,255,0.2)" }}><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}

export default Dashboard;
