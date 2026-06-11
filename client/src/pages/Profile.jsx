import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";

/* ─── Count-up ───────────────────────────────────────────────────── */
function CountUp({ target, suffix = "" }) {
  const [n, setN] = useState(0);
  const ref = useRef(null);
  const done = useRef(false);
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !done.current) {
        done.current = true;
        let v = 0;
        const inc = target / (900 / 16);
        const t = setInterval(() => { v += inc; if (v >= target) { setN(target); clearInterval(t); } else setN(Math.floor(v)); }, 16);
      }
    }, { threshold: 0.3 });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, [target]);
  return <span ref={ref}>{n}{suffix}</span>;
}

/* ─── Animated score ring ────────────────────────────────────────── */
function Ring({ score, color, size = 96 }) {
  const r = size / 2 - 7;
  const C = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6"/>
        <motion.circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={C} initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C - (score / 100) * C }}
          transition={{ duration: 1.3, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ filter: `drop-shadow(0 0 9px ${color}70)` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: size >= 90 ? 19 : 14, fontWeight: 800, letterSpacing: "-0.04em", color }}>{score}%</span>
        <span style={{ fontSize: 8.5, color: "rgba(255,255,255,0.3)", fontWeight: 700, letterSpacing: "0.06em" }}>AVG</span>
      </div>
    </div>
  );
}

/* ─── Achievements ───────────────────────────────────────────────── */
const BADGES = [
  {
    id: "first",     icon: "🎯", title: "First Interview",     desc: "Completed your first session.",
    color: "#3b82f6", check: (iv) => iv.length >= 1,
  },
  {
    id: "master",    icon: "🏆", title: "Interview Master",    desc: "Completed 10+ interviews.",
    color: "#f59e0b", check: (iv) => iv.length >= 10,
  },
  {
    id: "perfect",   icon: "💎", title: "Perfect Score",       desc: "Scored 90%+ in any session.",
    color: "#a78bfa", check: (iv) => iv.some(i => (i.score || 0) >= 90),
  },
  {
    id: "streak",    icon: "🔥", title: "Consistency Streak",  desc: "Practiced 3+ times.",
    color: "#ef4444", check: (iv) => iv.length >= 3,
  },
  {
    id: "resume",    icon: "📄", title: "Resume Expert",       desc: "Generated at least one AI report.",
    color: "#34d399", check: (_, rep) => rep > 0,
  },
  {
    id: "improver",  icon: "📈", title: "Fast Improver",       desc: "20%+ score improvement.",
    color: "#06b6d4", check: (iv) => {
      if (iv.length < 2) return false;
      const s = iv.map(i => i.score || 0);
      return Math.max(...s) - Math.min(...s) >= 20;
    },
  },
];

function Badge({ b, earned }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.18 }}
      style={{ borderRadius: 16, border: `1px solid ${earned ? `${b.color}28` : "rgba(255,255,255,0.05)"}`, background: earned ? `${b.color}09` : "rgba(255,255,255,0.01)", padding: "20px 16px", textAlign: "center", opacity: earned ? 1 : 0.4, filter: earned ? "none" : "grayscale(0.9)", cursor: "default" }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: earned ? `${b.color}18` : "rgba(255,255,255,0.04)", border: `1px solid ${earned ? `${b.color}2a` : "rgba(255,255,255,0.06)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, margin: "0 auto 12px" }}>
        {b.icon}
      </div>
      <p style={{ fontSize: 13, fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.01em", color: earned ? "#fff" : "rgba(255,255,255,0.38)" }}>{b.title}</p>
      <p style={{ fontSize: 11, color: "rgba(255,255,255,0.26)", margin: 0, lineHeight: 1.5 }}>{b.desc}</p>
      {earned && <div style={{ marginTop: 9, fontSize: 9.5, fontWeight: 800, color: b.color, letterSpacing: "0.08em" }}>UNLOCKED</div>}
    </motion.div>
  );
}

/* ─── Timeline entry ─────────────────────────────────────────────── */
const ACCENT_CYCLE = ["#3b82f6","#8b5cf6","#10b981","#f59e0b","#ec4899"];
function TimelineEntry({ iv, idx, onClick }) {
  const sc = iv.score || 0;
  const scColor = sc >= 80 ? "#34d399" : sc >= 60 ? "#fbbf24" : "#f87171";
  const accent = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];
  return (
    <div onClick={onClick}
      style={{ display: "flex", gap: 13, padding: "13px 15px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.12)", cursor: "pointer", transition: "all 0.15s" }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; e.currentTarget.style.background = "rgba(0,0,0,0.12)"; }}
    >
      <div style={{ width: 34, height: 34, borderRadius: 10, background: `${accent}14`, border: `1px solid ${accent}25`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🧠</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 13, fontWeight: 700, margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{iv.role}</p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: 0 }}>
              {iv.difficulty} · {iv.type} · {new Date(iv.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>
          <span style={{ fontSize: 16, fontWeight: 800, color: scColor, flexShrink: 0, marginLeft: 10, letterSpacing: "-0.02em" }}>{sc}%</span>
        </div>
        <div style={{ marginTop: 7, height: 3, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${sc}%` }} transition={{ duration: 0.9, ease: [0.22,1,0.36,1] }}
            style={{ height: "100%", borderRadius: 3, background: scColor }}/>
        </div>
      </div>
    </div>
  );
}

/* ─── Stat card ──────────────────────────────────────────────────── */
function StatCard({ label, value, suffix, color, icon, loading }) {
  return (
    <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.024)", padding: 22, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${color}65, transparent)` }}/>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <p style={{ fontSize: 10.5, fontWeight: 700, color: "rgba(255,255,255,0.3)", letterSpacing: "0.06em", margin: 0 }}>{label.toUpperCase()}</p>
        <span style={{ fontSize: 18 }}>{icon}</span>
      </div>
      <p style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.04em", margin: 0, background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.5) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
        {loading ? "—" : <CountUp target={value} suffix={suffix}/>}
      </p>
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────── */
function Profile() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ interviews: 0, averageScore: 0, bestScore: 0, worstScore: 0, totalReports: 0 });
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    try {
      const res = await API.get("/interviews/history");
      const iv = res.data.interviews || [];
      setInterviews(iv);
      const s = iv.map(i => i.score || 0);
      setStats({
        interviews:    iv.length,
        averageScore:  s.length ? Math.round(s.reduce((a,b)=>a+b,0)/s.length) : 0,
        bestScore:     s.length ? Math.max(...s) : 0,
        worstScore:    s.length ? Math.min(...s) : 0,
        totalReports:  iv.filter(i=>i.feedback).length,
      });
    } catch (err) { console.log(err); }
    finally { setLoading(false); }
  };

  const recent  = [...interviews].reverse().slice(0, 5);
  const roles   = [...new Set(interviews.map(i => i.role))].slice(0, 5);
  const earned  = BADGES.filter(b => b.check(interviews, stats.totalReports)).length;
  const scColor = stats.averageScore >= 80 ? "#34d399" : stats.averageScore >= 60 ? "#fbbf24" : "#f87171";
  const joined  = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const wrap  = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
  const slide = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22,1,0.36,1] } } };

  return (
    <DashboardLayout>
      <motion.div variants={wrap} initial="hidden" animate="visible" style={{ display: "flex", flexDirection: "column", gap: 18 }}>

        {/* ── Profile Hero ── */}
        <motion.div variants={slide}
          style={{ borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.024)", padding: "36px 40px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -40, right: -40, width: 360, height: 240, background: "radial-gradient(ellipse, rgba(99,102,241,0.1) 0%, transparent 70%)", filter: "blur(50px)", pointerEvents: "none" }}/>

          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 28, alignItems: "center" }}>
            {/* Avatar */}
            <div style={{ position: "relative" }}>
              <div style={{ width: 74, height: 74, borderRadius: 22, background: "linear-gradient(135deg,#3b82f6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", boxShadow: "0 8px 28px rgba(59,130,246,0.32)" }}>
                MM
              </div>
              <div style={{ position: "absolute", bottom: -2, right: -2, width: 15, height: 15, borderRadius: "50%", background: "#34d399", border: "3px solid #08080f", boxShadow: "0 0 8px #34d399" }}/>
            </div>

            {/* Info */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
                <h1 style={{ fontSize: 21, fontWeight: 800, letterSpacing: "-0.03em", margin: 0 }}>User Name</h1>
                <div style={{ padding: "3px 10px", borderRadius: 6, border: "1px solid rgba(52,211,153,0.25)", background: "rgba(52,211,153,0.08)", fontSize: 10, fontWeight: 800, color: "#34d399", letterSpacing: "0.07em" }}>FREE PLAN</div>
                <div style={{ padding: "3px 10px", borderRadius: 6, border: "1px solid rgba(251,191,36,0.22)", background: "rgba(245,158,11,0.08)", fontSize: 10, fontWeight: 800, color: "#fbbf24", letterSpacing: "0.06em" }}>
                  {earned}/{BADGES.length} BADGES
                </div>
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", margin: "0 0 3px" }}>user@example.com</p>
              <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.22)", margin: "0 0 18px" }}>Member since {joined}</p>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => navigate("/interview/setup")}
                  style={{ padding: "9px 20px", borderRadius: 9, background: "#fff", color: "#09090f", fontSize: 12.5, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "inherit", transition: "opacity 0.14s" }}
                  onMouseEnter={e => e.currentTarget.style.opacity="0.84"} onMouseLeave={e => e.currentTarget.style.opacity="1"}>
                  Start interview
                </button>
                <button style={{ padding: "9px 20px", borderRadius: 9, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.09)", color: "rgba(255,255,255,0.52)", fontSize: 12.5, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
                  Edit profile
                </button>
              </div>
            </div>

            {/* Score ring */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <Ring score={stats.averageScore} color={scColor} size={96}/>
              <p style={{ fontSize: 10.5, color: "rgba(255,255,255,0.24)", margin: 0, fontWeight: 600 }}>Average score</p>
            </div>
          </div>
        </motion.div>

        {/* ── Stat Cards ── */}
        <motion.div variants={slide} style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <StatCard label="Interviews"  value={stats.interviews}   suffix="" color="#3b82f6" icon="🎯" loading={loading}/>
          <StatCard label="Best Score"  value={stats.bestScore}    suffix="%" color="#34d399" icon="⚡" loading={loading}/>
          <StatCard label="Average"     value={stats.averageScore} suffix="%" color="#8b5cf6" icon="📊" loading={loading}/>
          <StatCard label="AI Reports"  value={stats.totalReports} suffix="" color="#f59e0b" icon="📋" loading={loading}/>
        </motion.div>

        {/* ── Achievements ── */}
        <motion.div variants={slide} style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.024)", padding: 28 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 3px" }}>Achievements</h2>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", margin: 0 }}>{earned} of {BADGES.length} unlocked</p>
            </div>
            <div style={{ padding: "5px 14px", borderRadius: 8, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(251,191,36,0.2)", fontSize: 12, fontWeight: 800, color: "#fbbf24" }}>
              {earned}/{BADGES.length} 🏆
            </div>
          </div>
          {/* Progress bar */}
          <div style={{ height: 4, borderRadius: 4, background: "rgba(255,255,255,0.05)", marginBottom: 22, overflow: "hidden" }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${(earned/BADGES.length)*100}%` }} transition={{ duration: 1.1, delay: 0.5, ease: [0.22,1,0.36,1] }}
              style={{ height: "100%", borderRadius: 4, background: "linear-gradient(90deg, #f59e0b, #ef4444)" }}/>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {BADGES.map(b => <Badge key={b.id} b={b} earned={b.check(interviews, stats.totalReports)}/>)}
          </div>
        </motion.div>

        {/* ── Activity + Roles + Account ── */}
        <motion.div variants={slide} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>

          {/* Activity timeline */}
          <div style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.024)", padding: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 18px" }}>Activity Timeline</h2>
            {recent.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px 0" }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>📅</div>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.24)", margin: 0 }}>No activity yet. Start your first interview.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {recent.map((iv, i) => (
                  <TimelineEntry key={iv._id || i} iv={iv} idx={i} onClick={() => navigate("/interview-details", { state: { interview: iv } })}/>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Roles + Account */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Roles practiced */}
            <div style={{ flex: 1, borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.024)", padding: 28 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 16px" }}>Roles Practiced</h2>
              {roles.length === 0 ? (
                <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.24)", margin: 0 }}>Complete interviews to see role history.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {roles.map((role, i) => {
                    const c   = interviews.filter(iv => iv.role === role).length;
                    const avg = Math.round(interviews.filter(iv => iv.role === role).reduce((a,iv)=>a+(iv.score||0),0)/c);
                    const col = ACCENT_CYCLE[i % ACCENT_CYCLE.length];
                    return (
                      <div key={role} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.04)", background: "rgba(0,0,0,0.1)" }}>
                        <div style={{ width: 7, height: 7, borderRadius: "50%", background: col, boxShadow: `0 0 7px ${col}`, flexShrink: 0 }}/>
                        <span style={{ flex: 1, fontSize: 12.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{role}</span>
                        <span style={{ fontSize: 10.5, color: "rgba(255,255,255,0.25)", flexShrink: 0 }}>{c}×</span>
                        <span style={{ fontSize: 12.5, fontWeight: 800, color: avg>=80?"#34d399":avg>=60?"#fbbf24":"#f87171", flexShrink: 0 }}>{avg}%</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Account */}
            <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.024)", padding: "22px" }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em", margin: "0 0 14px" }}>Account</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {[
                  { label: "Notification preferences", icon: "🔔", danger: false },
                  { label: "Change password",           icon: "🔒", danger: false },
                  { label: "Download my data",          icon: "📥", danger: false },
                  { label: "Delete account",            icon: "🗑",  danger: true  },
                ].map(a => (
                  <button key={a.label}
                    style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 13px", borderRadius: 9, border: `1px solid ${a.danger ? "rgba(248,113,113,0.12)" : "rgba(255,255,255,0.05)"}`, background: a.danger ? "rgba(239,68,68,0.03)" : "rgba(255,255,255,0.015)", color: a.danger ? "#f87171" : "rgba(255,255,255,0.48)", fontSize: 12.5, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "all 0.13s", width: "100%" }}
                    onMouseEnter={e => { e.currentTarget.style.background = a.danger?"rgba(239,68,68,0.08)":"rgba(255,255,255,0.05)"; e.currentTarget.style.color = a.danger?"#f87171":"rgba(255,255,255,0.8)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = a.danger?"rgba(239,68,68,0.03)":"rgba(255,255,255,0.015)"; e.currentTarget.style.color = a.danger?"#f87171":"rgba(255,255,255,0.48)"; }}
                  >
                    <span style={{ fontSize: 14 }}>{a.icon}</span>{a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

      </motion.div>
    </DashboardLayout>
  );
}

export default Profile;
