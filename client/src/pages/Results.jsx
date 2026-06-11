import jsPDF from "jspdf";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import API from "../services/api";

function AnimatedScore({ target }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let v = 0;
        const inc = target / (1200 / 16);
        const t = setInterval(() => { v += inc; if (v >= target) { setVal(target); clearInterval(t); } else setVal(Math.floor(v)); }, 16);
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  const r = 70; const circ = 2 * Math.PI * r;
  const color = target >= 80 ? "#34d399" : target >= 60 ? "#fbbf24" : "#f87171";
  const dash = (val / 100) * circ;

  return (
    <div ref={ref} style={{ position: "relative", width: 180, height: 180, margin: "0 auto" }}>
      <svg width="180" height="180" viewBox="0 0 180 180">
        <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <motion.circle cx="90" cy="90" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ - dash} transform="rotate(-90 90 90)" style={{ filter: `drop-shadow(0 0 12px ${color}80)` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontSize: "38px", fontWeight: 800, letterSpacing: "-0.04em", color }}>{val}%</div>
        <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", fontWeight: 500 }}>Overall Score</div>
      </div>
    </div>
  );
}

function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const interview = location.state?.interview;
  const answers = location.state?.answers || [];
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!interview) return;
    const getFeedback = async () => {
      try {
        const res = await API.post("/interviews/evaluate", { interviewId: interview._id, questions: interview.questionsList, answers });
        setFeedback(res.data.feedback);
        setScore(res.data.score || 0);
      } catch { setFeedback("Failed to generate feedback."); } finally { setLoading(false); }
    };
    getFeedback();
  }, []);

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20); doc.text("MockMate AI Report", 20, 20);
    doc.setFontSize(12);
    doc.text(`Role: ${interview.role}`, 20, 40);
    doc.text(`Difficulty: ${interview.difficulty}`, 20, 50);
    doc.text(`Type: ${interview.type}`, 20, 60);
    doc.text(`Score: ${score}%`, 20, 70);
    let y = 90;
    doc.text("Questions & Answers", 20, y); y += 10;
    interview.questionsList.forEach((q, i) => {
      const qL = doc.splitTextToSize(`Q${i+1}: ${q}`, 170); doc.text(qL, 20, y); y += qL.length * 7;
      const aL = doc.splitTextToSize(`Answer: ${answers[i] || "No Answer"}`, 170); doc.text(aL, 20, y); y += aL.length * 7 + 8;
    });
    const fL = doc.splitTextToSize(feedback, 170);
    if (y > 240) { doc.addPage(); y = 20; }
    doc.text("AI Feedback", 20, y); y += 10; doc.text(fL, 20, y);
    doc.save("MockMate_Report.pdf");
  };

  if (!interview) return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "32px", marginBottom: "12px" }}>⚠️</div>
        <p style={{ color: "rgba(255,255,255,0.5)" }}>No interview found.</p>
        <button onClick={() => navigate("/dashboard")} style={{ marginTop: "16px", padding: "10px 24px", borderRadius: "10px", background: "#fff", color: "#0a0a0f", border: "none", cursor: "pointer", fontWeight: 600 }}>Back to dashboard</button>
      </div>
    </div>
  );

  const color = score >= 80 ? "#34d399" : score >= 60 ? "#fbbf24" : "#f87171";
  const label = score >= 80 ? "Excellent" : score >= 60 ? "Good" : "Needs Work";

  const container = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22,1,0.36,1] } } };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#fff", fontFamily: "'Inter', -apple-system, sans-serif", padding: "40px 32px" }}>
      <div style={{ position: "fixed", top: "-10%", right: "-10%", width: "500px", height: "400px", background: `radial-gradient(ellipse, ${color}12 0%, transparent 70%)`, filter: "blur(60px)", pointerEvents: "none" }} />

      <div style={{ maxWidth: "1000px", margin: "0 auto", position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <button onClick={() => navigate("/dashboard")} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "13px", color: "rgba(255,255,255,0.4)", background: "none", border: "none", cursor: "pointer", padding: "0 0 20px", fontFamily: "inherit" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Back to dashboard
          </button>
          <p style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "rgba(255,255,255,0.25)", marginBottom: "10px" }}>INTERVIEW COMPLETE</p>
          <h1 style={{ fontSize: "clamp(28px, 3.5vw, 40px)", fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>Your AI Performance Report</h1>
        </div>

        <motion.div variants={container} initial="hidden" animate="visible" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

          {/* Score + summary */}
          <motion.div variants={item} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "40px", alignItems: "center", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "40px 48px" }}>
            {loading ? (
              <div style={{ width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.1)", borderTop: "2px solid #3b82f6", animation: "spin 0.8s linear infinite" }} />
              </div>
            ) : <AnimatedScore target={score} />}
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: "100px", border: `1px solid ${color}30`, background: `${color}12`, marginBottom: "16px" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
                <span style={{ fontSize: "12px", fontWeight: 600, color, letterSpacing: "0.04em" }}>{label.toUpperCase()}</span>
              </div>
              <h2 style={{ fontSize: "24px", fontWeight: 700, letterSpacing: "-0.03em", margin: "0 0 8px" }}>{interview.role}</h2>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)", margin: "0 0 24px" }}>{interview.difficulty} · {interview.type} · {interview.questionsList.length} questions</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={downloadPDF} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: "10px", background: "#fff", color: "#0a0a0f", fontSize: "13px", fontWeight: 600, border: "none", cursor: "pointer" }}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M4 7l4 4 4-4M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Download PDF
                </button>
                <button onClick={() => navigate("/interview/setup")} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: "10px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: 500, cursor: "pointer" }}>
                  Try again
                </button>
              </div>
            </div>
          </motion.div>

          {/* Q&A */}
          <motion.div variants={item} style={{ borderRadius: "20px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "32px" }}>
            <h2 style={{ fontSize: "17px", fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 24px" }}>Questions & Answers</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {interview.questionsList.map((q, i) => (
                <div key={i} style={{ borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)", overflow: "hidden" }}>
                  <div style={{ padding: "18px 22px", borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(59,130,246,0.05)" }}>
                    <p style={{ fontSize: "11px", fontWeight: 600, color: "#93c5fd", letterSpacing: "0.06em", margin: "0 0 6px" }}>Q{i+1}</p>
                    <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", margin: 0, lineHeight: 1.55 }}>{q}</p>
                  </div>
                  <div style={{ padding: "18px 22px" }}>
                    <p style={{ fontSize: "11px", fontWeight: 600, color: "#34d399", letterSpacing: "0.06em", margin: "0 0 6px" }}>YOUR ANSWER</p>
                    <p style={{ fontSize: "14px", color: answers[i] ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.2)", margin: 0, lineHeight: 1.65, fontStyle: answers[i] ? "normal" : "italic" }}>
                      {answers[i] || "No answer provided."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* AI Feedback */}
          <motion.div variants={item} style={{ borderRadius: "20px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", padding: "32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "24px" }}>
              <div style={{ width: 36, height: 36, borderRadius: "10px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>🤖</div>
              <div>
                <h2 style={{ fontSize: "17px", fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>AI Feedback</h2>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", margin: 0 }}>Generated by MockMate AI</p>
              </div>
            </div>
            {loading ? (
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "24px", borderRadius: "12px", background: "rgba(255,255,255,0.02)" }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.1)", borderTop: "2px solid #3b82f6", animation: "spin 0.8s linear infinite", flexShrink: 0 }} />
                <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)", margin: 0 }}>Analyzing your performance…</p>
              </div>
            ) : (
              <div style={{ borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)", padding: "24px" }}>
                <pre style={{ fontSize: "14px", lineHeight: 1.75, color: "rgba(255,255,255,0.7)", margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{feedback}</pre>
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } * { box-sizing: border-box; } body { margin: 0; }`}</style>
    </div>
  );
}

export default Results;
