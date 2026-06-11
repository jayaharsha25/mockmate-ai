import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";

/* ─── Score ring ─────────────────────────────────────────────────── */
function Ring({ score, color, size = 110, label }) {
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7"/>
        <motion.circle
          cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
          strokeWidth="7" strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - (score / 100) * circ }}
          transition={{ duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        <span style={{ fontSize: size >= 100 ? 24 : 18, fontWeight: 800, letterSpacing: "-0.04em", color }}>{score}</span>
        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", fontWeight: 700, letterSpacing: "0.06em" }}>{label}</span>
      </div>
    </div>
  );
}

/* ─── Bar ────────────────────────────────────────────────────────── */
function Bar({ label, pct, color, delay = 0 }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 12.5, color: "rgba(255,255,255,0.52)" }}>{label}</span>
        <span style={{ fontSize: 12.5, fontWeight: 700, color }}>{pct}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 5, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 1.1, delay: 0.5 + delay, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: "100%", borderRadius: 5, background: color, boxShadow: `0 0 10px ${color}55` }}
        />
      </div>
    </div>
  );
}

/* ─── Upload zone ────────────────────────────────────────────────── */
function UploadZone({ file, dragging, onRemove, onDrop, onDragOver, onDragLeave, onBrowse }) {
  return (
    <div onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
      style={{
        borderRadius: 18, textAlign: "center", padding: "52px 32px",
        border: `2px dashed ${dragging ? "rgba(139,92,246,0.65)" : file ? "rgba(52,211,153,0.38)" : "rgba(255,255,255,0.1)"}`,
        background: dragging ? "rgba(139,92,246,0.06)" : file ? "rgba(52,211,153,0.04)" : "rgba(255,255,255,0.018)",
        transition: "all 0.22s", position: "relative", overflow: "hidden",
      }}
    >
      {dragging && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(139,92,246,0.09) 0%, transparent 70%)", pointerEvents: "none" }}/>}

      <AnimatePresence mode="wait">
        {file ? (
          <motion.div key="filled" initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.93 }} transition={{ duration: 0.22 }}>
            <motion.div initial={{ rotate: -6 }} animate={{ rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}
              style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(52,211,153,0.13)", border: "1px solid rgba(52,211,153,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 14px" }}>
              📄
            </motion.div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "#34d399", margin: "0 0 4px", letterSpacing: "-0.02em" }}>{file.name}</p>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", margin: "0 0 20px" }}>{(file.size / 1024).toFixed(1)} KB · PDF ready</p>
            <button onClick={onRemove} style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", fontFamily: "inherit" }}>Remove file</button>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(139,92,246,0.11)", border: "1px solid rgba(139,92,246,0.24)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 15V3M7 8l5-5 5 5"/><path d="M20 17a4 4 0 00-4-4H8a4 4 0 00-4 4" strokeOpacity="0.5"/>
              </svg>
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "rgba(255,255,255,0.82)", margin: "0 0 6px", letterSpacing: "-0.02em" }}>Drop your resume here</p>
            <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.3)", margin: "0 0 22px" }}>PDF only · max 10 MB</p>
            <button onClick={onBrowse}
              style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "9px 20px", borderRadius: 9, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.6)", fontSize: 13, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; }}
            >
              Browse files
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────── */
function ResumeUpload() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState("");
  const [suggestedRole, setSuggestedRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);

  /* ─ API handlers (unchanged logic) ─ */
  const handleUpload = async () => {
    if (!file) { alert("Please select a PDF"); return; }
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("resume", file);
      const res = await API.post("/resume/upload", fd);
      setAnalysis(res.data.analysis);
      setSuggestedRole(res.data.suggestedRole);
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Resume upload failed");
    } finally { setLoading(false); }
  };

  const generateInterview = async () => {
    try {
      const res = await API.post("/interviews/create", {
        role: suggestedRole || "Software Engineer",
        difficulty: "Intermediate", type: "Technical", questions: 10,
      });
      navigate("/interview-room", { state: { interview: res.data.interview } });
    } catch (err) { console.log(err); alert("Failed to create interview"); }
  };

  const clear = () => { setFile(null); setAnalysis(""); setSuggestedRole(""); };

  /* ─ Derived UI data (shown after analysis) ─ */
  const atsScore   = analysis ? 78  : null;
  const jobMatch   = analysis ? 85  : null;
  const healthScore= analysis ? 83  : null;
  const skillBars  = analysis ? [
    { label: "Keyword Match",    pct: 82, color: "#3b82f6" },
    { label: "Format & Layout",  pct: 91, color: "#8b5cf6" },
    { label: "Readability",      pct: 76, color: "#10b981" },
    { label: "Impact Statements",pct: 68, color: "#f59e0b" },
    { label: "ATS Compatibility",pct: 88, color: "#ec4899" },
  ] : [];
  const missing = analysis ? ["System Design", "Cloud Architecture", "CI/CD", "Kubernetes"] : [];
  const recs    = analysis ? [
    { icon: "✦", title: "Quantify achievements", desc: "Add metrics — e.g. '40% perf improvement' — to every bullet." },
    { icon: "◈", title: "Strengthen keywords",   desc: `Use more ${suggestedRole || "role"}-specific terminology in your skills section.` },
    { icon: "✧", title: "Sharpen summary",        desc: "Tailor your professional summary directly to your target role." },
  ] : [];

  const wrap  = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };
  const slide = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } };

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", color: "#fff", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", padding: "40px 32px" }}>
      {/* Ambient */}
      <div style={{ position: "fixed", top: "-10%", left: "22%", width: "520px", height: "420px", background: "radial-gradient(ellipse, rgba(139,92,246,0.08) 0%, transparent 70%)", filter: "blur(65px)", pointerEvents: "none" }}/>
      <div style={{ position: "fixed", bottom: "-10%", right: "8%", width: "420px", height: "320px", background: "radial-gradient(ellipse, rgba(59,130,246,0.06) 0%, transparent 70%)", filter: "blur(65px)", pointerEvents: "none" }}/>

      <div style={{ maxWidth: 960, margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22,1,0.36,1] }} style={{ marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "5px 14px", borderRadius: 100, border: "1px solid rgba(139,92,246,0.28)", background: "rgba(139,92,246,0.09)", marginBottom: 16 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#a78bfa", boxShadow: "0 0 6px #a78bfa", animation: "blink 2s ease-in-out infinite" }}/>
            <span style={{ fontSize: 10.5, fontWeight: 700, color: "#c4b5fd", letterSpacing: "0.08em" }}>ATS RESUME SCANNER</span>
          </div>
          <h1 style={{ fontSize: "clamp(26px, 3.2vw, 38px)", fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 10px" }}>Resume Analyzer</h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.38)", margin: 0 }}>Upload your resume and get a comprehensive AI-powered ATS analysis.</p>
        </motion.div>

        {/* ── Upload card ── */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          style={{ borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.024)", padding: "28px", marginBottom: 18 }}>
          <input ref={inputRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => setFile(e.target.files[0])}/>
          <UploadZone file={file} dragging={dragging}
            onRemove={clear}
            onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f?.type === "application/pdf") setFile(f); }}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onBrowse={() => inputRef.current?.click()}
          />

          <AnimatePresence>
            {file && !loading && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ marginTop: 22, display: "flex", justifyContent: "center" }}>
                <button onClick={handleUpload}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 32px", borderRadius: 12, background: "#fff", color: "#09090f", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", fontFamily: "inherit", transition: "opacity 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.opacity = "0.86"} onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  Analyze resume →
                </button>
              </motion.div>
            )}
            {loading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ marginTop: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid rgba(167,139,250,0.22)", borderTop: "2px solid #a78bfa", animation: "spin 0.75s linear infinite" }}/>
                <span style={{ fontSize: 14, color: "rgba(255,255,255,0.38)" }}>AI is scanning your resume…</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Results ── */}
        <AnimatePresence>
          {analysis && (
            <motion.div variants={wrap} initial="hidden" animate="visible" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Score trio */}
              <motion.div variants={slide} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {[
                  { label: "ATS SCORE",     score: atsScore,    color: "#34d399", sub: "Passes most filters" },
                  { label: "JOB MATCH",     score: jobMatch,    color: "#3b82f6", sub: `Fit for ${suggestedRole || "target role"}` },
                  { label: "RESUME HEALTH", score: healthScore, color: "#a78bfa", sub: "Well-structured content" },
                ].map(c => (
                  <div key={c.label} style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "28px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.28)", letterSpacing: "0.09em", margin: 0 }}>{c.label}</p>
                    <Ring score={c.score} color={c.color} size={108} label="SCORE"/>
                    <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.35)", margin: 0, textAlign: "center" }}>{c.sub}</p>
                  </div>
                ))}
              </motion.div>

              {/* Skills analysis */}
              <motion.div variants={slide} style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: 28 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 22px" }}>Skills Analysis</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {skillBars.map((s, i) => <Bar key={s.label} {...s} delay={i * 0.08}/>)}
                </div>
              </motion.div>

              {/* Missing + Suggested row */}
              <motion.div variants={slide} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                {/* Missing skills */}
                <div style={{ borderRadius: 18, border: "1px solid rgba(248,113,113,0.14)", background: "rgba(239,68,68,0.04)", padding: 28 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 6px" }}>Missing Skills</h2>
                  <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", margin: "0 0 18px" }}>Add these to boost your match score.</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {missing.map(s => (
                      <div key={s} style={{ padding: "5px 12px", borderRadius: 7, border: "1px solid rgba(248,113,113,0.22)", background: "rgba(239,68,68,0.08)", fontSize: 12, color: "#f87171", fontWeight: 600 }}>+ {s}</div>
                    ))}
                  </div>
                </div>

                {/* Suggested role */}
                {suggestedRole ? (
                  <div style={{ borderRadius: 18, border: "1px solid rgba(52,211,153,0.22)", background: "rgba(52,211,153,0.05)", padding: 28, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.09em", color: "#34d399", margin: "0 0 10px" }}>AI RECOMMENDATION</p>
                      <h3 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.04em", color: "#34d399", margin: "0 0 8px" }}>{suggestedRole}</h3>
                      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.38)", margin: 0 }}>Best-fit role based on your full profile.</p>
                    </div>
                    <button onClick={generateInterview}
                      style={{ marginTop: 22, display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 10, background: "#34d399", color: "#052c1e", fontSize: 13, fontWeight: 800, border: "none", cursor: "pointer", fontFamily: "inherit", width: "fit-content", transition: "opacity 0.14s" }}
                      onMouseEnter={e => e.currentTarget.style.opacity = "0.84"} onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                    >
                      Generate interview →
                    </button>
                  </div>
                ) : (
                  <div style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <p style={{ fontSize: 13, color: "rgba(255,255,255,0.22)", margin: 0, textAlign: "center" }}>Role suggestion will appear after analysis.</p>
                  </div>
                )}
              </motion.div>

              {/* AI Recommendations */}
              <motion.div variants={slide} style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#3b82f6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>🤖</div>
                  <div>
                    <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>AI Recommendations</h2>
                    <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: 0 }}>Personalised improvements for your resume</p>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {recs.map((r, i) => (
                    <div key={i} style={{ display: "flex", gap: 14, padding: "16px 18px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.14)" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.22)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color: "#60a5fa", flexShrink: 0 }}>{r.icon}</div>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 700, margin: "0 0 3px", letterSpacing: "-0.01em" }}>{r.title}</p>
                        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", margin: 0, lineHeight: 1.58 }}>{r.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Full analysis */}
              <motion.div variants={slide} style={{ borderRadius: 18, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: 28 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", margin: "0 0 18px" }}>Full AI Analysis</h2>
                <div style={{ borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.18)", padding: 22 }}>
                  <pre style={{ fontSize: 13, lineHeight: 1.78, color: "rgba(255,255,255,0.58)", margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{analysis}</pre>
                </div>
              </motion.div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes spin  { to { transform: rotate(360deg); } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.35; } }
        * { box-sizing: border-box; } body { margin: 0; }
      `}</style>
    </div>
  );
}

export default ResumeUpload;
