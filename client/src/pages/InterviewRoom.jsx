import { useLocation, useNavigate } from "react-router-dom";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

function InterviewRoom() {
  const location = useLocation();
  const navigate = useNavigate();
  const interview = location.state?.interview;
  const questions = interview?.questionsList || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(new Array(questions.length).fill(""));
  const [recording, setRecording] = useState(false);
  const [wordCount, setWordCount] = useState(new Array(questions.length).fill(0));
  const recognitionRef = useRef(null);

  if (!interview) {
    return (
      <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>⚠️</div>
          <p style={{ color: "rgba(255,255,255,0.5)" }}>No interview found. Please start from the dashboard.</p>
        </div>
      </div>
    );
  }

  const handleAnswerChange = (e) => {
    const updated = [...answers];
    updated[currentIndex] = e.target.value;
    const wc = [...wordCount];
    wc[currentIndex] = e.target.value.trim().split(/\s+/).filter(Boolean).length;
    setAnswers(updated);
    setWordCount(wc);
  };

  const nextQuestion = () => { if (currentIndex < questions.length - 1) setCurrentIndex(currentIndex + 1); };
  const prevQuestion = () => { if (currentIndex > 0) setCurrentIndex(currentIndex - 1); };

  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert("Speech Recognition not supported"); return; }
    const r = new SR();
    r.continuous = true; r.interimResults = true; r.lang = "en-US";
    r.onresult = (event) => {
      let t = "";
      for (let i = 0; i < event.results.length; i++) t += event.results[i][0].transcript;
      const updated = [...answers]; updated[currentIndex] = t; setAnswers(updated);
      const wc = [...wordCount]; wc[currentIndex] = t.trim().split(/\s+/).filter(Boolean).length; setWordCount(wc);
    };
    r.start();
    recognitionRef.current = r;
    setRecording(true);
  };

  const stopRecording = () => { if (recognitionRef.current) recognitionRef.current.stop(); setRecording(false); };
  const submitInterview = () => navigate("/results", { state: { interview, answers } });

  const progress = ((currentIndex + 1) / questions.length) * 100;
  const answered = answers.filter(a => a.trim().length > 0).length;
  const wc = wordCount[currentIndex];
  const qualityScore = Math.min(100, Math.round((wc / 150) * 100));

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#fff", fontFamily: "'Inter', -apple-system, sans-serif", padding: "32px" }}>
      {/* Background glow */}
      <div style={{ position: "fixed", top: "-20%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(59,130,246,0.07) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} />

      <div style={{ maxWidth: "900px", margin: "0 auto", position: "relative", zIndex: 1 }}>
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
          <div>
            <h1 style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "-0.03em", margin: "0 0 4px" }}>{interview.role}</h1>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", margin: 0 }}>{interview.difficulty} · {interview.type}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>
              <span style={{ color: "#fff", fontWeight: 600 }}>{answered}</span>/{questions.length} answered
            </div>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: 700, color: recording ? "#f87171" : "rgba(255,255,255,0.6)" }}>
              {currentIndex + 1}/{questions.length}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.06)", marginBottom: "32px", overflow: "hidden" }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: [0.22,1,0.36,1] }} style={{ height: "100%", borderRadius: "2px", background: "linear-gradient(90deg, #3b82f6, #8b5cf6)" }} />
        </div>

        {/* Step indicators */}
        <div style={{ display: "flex", gap: 6, marginBottom: "32px", flexWrap: "wrap" }}>
          {questions.map((_, i) => (
            <button key={i} onClick={() => setCurrentIndex(i)} style={{ width: 28, height: 28, borderRadius: "8px", fontSize: "11px", fontWeight: 600, border: i === currentIndex ? "1px solid rgba(59,130,246,0.6)" : "1px solid rgba(255,255,255,0.07)", background: i === currentIndex ? "rgba(59,130,246,0.2)" : answers[i].trim() ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0.03)", color: i === currentIndex ? "#93c5fd" : answers[i].trim() ? "#34d399" : "rgba(255,255,255,0.3)", cursor: "pointer", transition: "all 0.15s" }}>
              {i + 1}
            </button>
          ))}
        </div>

        {/* Main question card */}
        <AnimatePresence mode="wait">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3, ease: [0.22,1,0.36,1] }} style={{ borderRadius: "20px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", backdropFilter: "blur(20px)", padding: "36px", marginBottom: "16px" }}>
            {/* AI Avatar */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: "28px" }}>
              <div style={{ position: "relative" }}>
                <div style={{ width: 44, height: 44, borderRadius: "12px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>🤖</div>
                <div style={{ position: "absolute", bottom: -2, right: -2, width: 12, height: 12, borderRadius: "50%", background: "#34d399", border: "2px solid #0a0a0f", animation: "pulse 2s infinite" }} />
              </div>
              <div>
                <p style={{ fontSize: "13px", fontWeight: 600, color: "#93c5fd", margin: "0 0 2px" }}>AI Interviewer</p>
                <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", margin: 0 }}>Question {currentIndex + 1} of {questions.length}</p>
              </div>
              {recording && (
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f87171", animation: "pulse 1s infinite" }} />
                  <span style={{ fontSize: "12px", color: "#f87171", fontWeight: 500 }}>Recording</span>
                </div>
              )}
            </div>

            <h2 style={{ fontSize: "20px", fontWeight: 600, lineHeight: 1.5, letterSpacing: "-0.02em", margin: "0 0 28px", color: "rgba(255,255,255,0.9)" }}>
              {questions[currentIndex]}
            </h2>

            <textarea
              rows={8}
              value={answers[currentIndex]}
              onChange={handleAnswerChange}
              placeholder="Type your answer here, or use voice recording below…"
              style={{ width: "100%", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)", background: "rgba(0,0,0,0.3)", color: "#fff", fontSize: "14px", lineHeight: 1.7, outline: "none", resize: "vertical", fontFamily: "inherit", transition: "border-color 0.2s", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = "rgba(99,130,246,0.4)"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
            />

            {/* Metrics row */}
            <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: 20 }}>
              {/* Voice button */}
              {!recording ? (
                <button onClick={startRecording} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: "10px", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171", fontSize: "13px", fontWeight: 500, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.18)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.12)"}>
                  🎤 Start recording
                </button>
              ) : (
                <button onClick={stopRecording} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: "10px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: 500, cursor: "pointer" }}>
                  ⏹ Stop recording
                </button>
              )}

              {/* Word count */}
              <div style={{ marginLeft: "auto", display: "flex", gap: 20, alignItems: "center" }}>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginBottom: 2 }}>Words</div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>{wc}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginBottom: 2 }}>Quality</div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: qualityScore >= 70 ? "#34d399" : qualityScore >= 40 ? "#fbbf24" : "#f87171" }}>{qualityScore}%</div>
                </div>
                {/* Mini quality bar */}
                <div style={{ width: 60, height: 4, borderRadius: 4, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <motion.div animate={{ width: `${qualityScore}%` }} transition={{ duration: 0.4 }} style={{ height: "100%", borderRadius: 4, background: qualityScore >= 70 ? "#34d399" : qualityScore >= 40 ? "#fbbf24" : "#f87171" }} />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={prevQuestion} disabled={currentIndex === 0} style={{ padding: "12px 24px", borderRadius: "10px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: currentIndex === 0 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.7)", fontSize: "14px", fontWeight: 500, cursor: currentIndex === 0 ? "not-allowed" : "pointer", transition: "all 0.2s" }}>
            ← Previous
          </button>
          <div style={{ flex: 1 }} />
          {currentIndex < questions.length - 1 ? (
            <button onClick={nextQuestion} style={{ padding: "12px 28px", borderRadius: "10px", background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", color: "#93c5fd", fontSize: "14px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(59,130,246,0.22)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(59,130,246,0.15)"}>
              Next →
            </button>
          ) : (
            <button onClick={submitInterview} style={{ padding: "12px 28px", borderRadius: "10px", background: "#fff", color: "#0a0a0f", fontSize: "14px", fontWeight: 700, border: "none", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.opacity = "0.88"} onMouseLeave={e => e.currentTarget.style.opacity = "1"}>
              Submit interview →
            </button>
          )}
        </div>
      </div>

      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } } * { box-sizing: border-box; } body { margin: 0; }`}</style>
    </div>
  );
}

export default InterviewRoom;
