import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

function Aurora() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 0 }}>
      <div style={{ position: "absolute", top: "-20%", left: "-10%", width: "60%", height: "60%", background: "radial-gradient(ellipse, rgba(59,130,246,0.12) 0%, transparent 70%)", animation: "auroraFloat 14s ease-in-out infinite alternate", filter: "blur(60px)" }} />
      <div style={{ position: "absolute", top: "10%", right: "-10%", width: "50%", height: "50%", background: "radial-gradient(ellipse, rgba(139,92,246,0.09) 0%, transparent 70%)", animation: "auroraFloat 18s ease-in-out infinite alternate-reverse", filter: "blur(80px)" }} />
      <div style={{ position: "absolute", bottom: "0%", left: "20%", width: "40%", height: "40%", background: "radial-gradient(ellipse, rgba(34,197,94,0.06) 0%, transparent 70%)", animation: "auroraFloat 22s ease-in-out infinite alternate", filter: "blur(80px)" }} />
      <style>{`@keyframes auroraFloat { 0% { transform: translateY(0px) scale(1); } 100% { transform: translateY(-40px) scale(1.05); } }`}</style>
    </div>
  );
}

function NeuralNetwork() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const nodes = Array.from({ length: 28 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, r: Math.random() * 2 + 1.5, pulse: Math.random() * Math.PI * 2 }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y, dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 160) {
            const alpha = (1 - dist / 160) * 0.35;
            const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
            grad.addColorStop(0, `rgba(99,179,255,${alpha})`); grad.addColorStop(1, `rgba(167,139,250,${alpha})`);
            ctx.strokeStyle = grad; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
          }
        }
      }
      nodes.forEach((n) => {
        n.pulse += 0.03;
        const glow = 3 + Math.sin(n.pulse) * 2;
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r + glow);
        grad.addColorStop(0, "rgba(147,197,253,0.95)"); grad.addColorStop(0.5, "rgba(99,102,241,0.5)"); grad.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + glow, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill();
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(187,215,255,0.9)"; ctx.fill();
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

function MouseGlow() {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 80, damping: 20 });
  const sy = useSpring(y, { stiffness: 80, damping: 20 });
  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);
  return (
    <motion.div style={{ position: "fixed", top: 0, left: 0, x: useTransform(sx, v => v - 300), y: useTransform(sy, v => v - 300), width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)", pointerEvents: "none", zIndex: 1 }} />
  );
}

function CountUp({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = 0;
        const increment = target / (1800 / 16);
        const timer = setInterval(() => { start += increment; if (start >= target) { setCount(target); clearInterval(timer); } else setCount(Math.floor(start)); }, 16);
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

function Home() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => { const s = () => setScrollY(window.scrollY); window.addEventListener("scroll", s); return () => window.removeEventListener("scroll", s); }, []);

  const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } };
  const itemVariants = { hidden: { opacity: 0, y: 32 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } };

  const navStyle = { position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px", height: "64px", borderBottom: scrollY > 20 ? "1px solid rgba(255,255,255,0.06)" : "1px solid transparent", background: scrollY > 20 ? "rgba(10,10,15,0.85)" : "transparent", backdropFilter: scrollY > 20 ? "blur(24px)" : "none", transition: "all 0.4s ease" };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#fff", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", overflowX: "hidden", position: "relative" }}>
      <Aurora />
      <MouseGlow />

      <nav style={navStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: "8px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2L14 8L8 14L2 8L8 2Z" fill="white" opacity="0.9" /></svg>
          </div>
          <span style={{ fontSize: "15px", fontWeight: 600, letterSpacing: "-0.02em" }}>MockMate AI</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <Link to="/login" style={{ padding: "8px 18px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)", fontSize: "14px", fontWeight: 500, textDecoration: "none" }}>Sign in</Link>
          <Link to="/signup" style={{ padding: "8px 18px", borderRadius: "10px", background: "#fff", color: "#0a0a0f", fontSize: "14px", fontWeight: 600, textDecoration: "none" }}>Get started</Link>
        </div>
      </nav>

      <section style={{ position: "relative", zIndex: 2, maxWidth: "1200px", margin: "0 auto", padding: "140px 48px 100px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "80px", alignItems: "center" }}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <motion.div variants={itemVariants}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: "100px", border: "1px solid rgba(99,179,255,0.25)", background: "rgba(59,130,246,0.08)", marginBottom: "28px" }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#60a5fa", boxShadow: "0 0 8px #60a5fa", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: "12px", fontWeight: 500, color: "#93c5fd", letterSpacing: "0.04em" }}>AI-POWERED INTERVIEW COACHING</span>
            </div>
          </motion.div>

          <motion.h1 variants={itemVariants} style={{ fontSize: "clamp(48px, 5.5vw, 72px)", fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.04em", margin: "0 0 24px" }}>
            Ace every{" "}
            <span style={{ background: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 50%, #818cf8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>interview</span>
            <br />with AI precision.
          </motion.h1>

          <motion.p variants={itemVariants} style={{ fontSize: "18px", lineHeight: 1.65, color: "rgba(255,255,255,0.45)", margin: "0 0 40px", maxWidth: "440px" }}>
            Practice with an AI that thinks like a senior interviewer. Get real-time feedback, behavioral coaching, and analytics that show you exactly where to improve.
          </motion.p>

          <motion.div variants={itemVariants} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link to="/signup" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "14px 28px", borderRadius: "12px", background: "#fff", color: "#0a0a0f", fontSize: "15px", fontWeight: 600, textDecoration: "none" }}>
              Start for free
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#0a0a0f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
            <button style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "14px 28px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.75)", fontSize: "15px", fontWeight: 500, cursor: "pointer" }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" /><path d="M6 5.5l4 2.5-4 2.5V5.5Z" fill="currentColor" /></svg>
              Watch demo
            </button>
          </motion.div>

          <motion.div variants={itemVariants} style={{ marginTop: "48px", display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ display: "flex" }}>
              {["#3b82f6","#8b5cf6","#10b981","#f59e0b","#ef4444"].map((c,i) => (
                <div key={i} style={{ width: 28, height: 28, borderRadius: "50%", background: c, border: "2px solid #0a0a0f", marginLeft: i === 0 ? 0 : -8 }} />
              ))}
            </div>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>
              Trusted by <span style={{ color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>5,000+</span> candidates this month
            </p>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.94, x: 40 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} style={{ borderRadius: "24px", border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(24px)", overflow: "hidden", boxShadow: "0 0 80px rgba(59,130,246,0.08), 0 40px 80px rgba(0,0,0,0.4)" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 8 }}>
            {["#ef4444","#f59e0b","#10b981"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
            <span style={{ marginLeft: 8, fontSize: "12px", color: "rgba(255,255,255,0.3)", fontFamily: "monospace" }}>interview_analysis.ai</span>
          </div>
          <div style={{ height: "240px", position: "relative" }}>
            <NeuralNetwork />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <div style={{ padding: "8px 16px", borderRadius: "100px", background: "rgba(10,10,15,0.8)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(12px)" }}>
                <span style={{ fontSize: "12px", color: "#93c5fd", fontWeight: 500 }}>● AI Interviewer Active</span>
              </div>
            </div>
          </div>
          <div style={{ padding: "20px" }}>
            {[{ label: "Communication", pct: 88, color: "#60a5fa" }, { label: "Technical Depth", pct: 92, color: "#a78bfa" }, { label: "Confidence", pct: 79, color: "#34d399" }].map(m => (
              <div key={m.label} style={{ marginBottom: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>{m.label}</span>
                  <span style={{ fontSize: "12px", fontWeight: 600, color: m.color }}>{m.pct}%</span>
                </div>
                <div style={{ height: 4, borderRadius: 4, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${m.pct}%` }} transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }} style={{ height: "100%", borderRadius: 4, background: m.color, boxShadow: `0 0 12px ${m.color}60` }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section style={{ position: "relative", zIndex: 2, maxWidth: "1200px", margin: "0 auto 100px", padding: "0 48px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1px", background: "rgba(255,255,255,0.06)", borderRadius: "20px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)" }}>
          {[{ n: 5000, suffix: "+", label: "Candidates trained" }, { n: 50000, suffix: "+", label: "Interviews completed" }, { n: 95, suffix: "%", label: "Report success rate" }].map((s, i) => (
            <div key={i} style={{ padding: "40px 32px", background: "rgba(255,255,255,0.02)", textAlign: "center" }}>
              <div style={{ fontSize: "clamp(36px, 3.5vw, 52px)", fontWeight: 700, letterSpacing: "-0.04em", background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.55) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                <CountUp target={s.n} suffix={s.suffix} />
              </div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginTop: 6, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ position: "relative", zIndex: 2, maxWidth: "1200px", margin: "0 auto 120px", padding: "0 48px" }}>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} style={{ textAlign: "center", marginBottom: "64px" }}>
          <p style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "rgba(255,255,255,0.3)", marginBottom: "16px" }}>CAPABILITIES</p>
          <h2 style={{ fontSize: "clamp(32px, 3.5vw, 48px)", fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>Everything you need to land the job.</h2>
        </motion.div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
          {[
            { icon: "◈", title: "AI Feedback Engine", desc: "Answer-by-answer analysis covering structure, depth, and delivery. Not just a score — a growth plan.", accent: "#3b82f6" },
            { icon: "⬡", title: "Role-specific Interviews", desc: "Tailored questions for 200+ roles across engineering, design, product, finance, and more.", accent: "#8b5cf6" },
            { icon: "◉", title: "Performance Analytics", desc: "Track improvement across sessions with charts that surface what actually moves your scores.", accent: "#10b981" },
            { icon: "◎", title: "Voice Recognition", desc: "Practice answering out loud. The AI transcribes, evaluates tone, and gives real speaking feedback.", accent: "#f59e0b" },
            { icon: "⬟", title: "Resume-to-Interview", desc: "Upload your resume and get a bespoke interview calibrated to your exact background.", accent: "#ec4899" },
            { icon: "◆", title: "PDF Reports", desc: "Download a polished, shareable report of every session to track your journey over time.", accent: "#06b6d4" },
          ].map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.08 }} whileHover={{ y: -4 }} style={{ padding: "28px", borderRadius: "18px", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.025)", cursor: "default", transition: "all 0.2s" }}>
              <div style={{ width: 40, height: 40, borderRadius: "12px", background: `${f.accent}18`, border: `1px solid ${f.accent}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", color: f.accent, marginBottom: "20px" }}>{f.icon}</div>
              <h3 style={{ fontSize: "16px", fontWeight: 600, letterSpacing: "-0.02em", marginBottom: "10px", color: "#fff" }}>{f.title}</h3>
              <p style={{ fontSize: "14px", lineHeight: 1.65, color: "rgba(255,255,255,0.4)", margin: 0 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section style={{ position: "relative", zIndex: 2, maxWidth: "900px", margin: "0 auto 120px", padding: "0 48px" }}>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} style={{ borderRadius: "24px", border: "1px solid rgba(255,255,255,0.08)", background: "linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(139,92,246,0.08) 100%)", backdropFilter: "blur(24px)", padding: "72px 64px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-40%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "300px", background: "radial-gradient(ellipse, rgba(99,102,241,0.15) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
          <p style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "#93c5fd", marginBottom: "20px" }}>GET STARTED TODAY</p>
          <h2 style={{ fontSize: "clamp(28px, 3.5vw, 44px)", fontWeight: 700, letterSpacing: "-0.03em", marginBottom: "16px" }}>Your next offer is one practice session away.</h2>
          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.45)", marginBottom: "40px" }}>Join thousands already practicing smarter with MockMate AI.</p>
          <Link to="/signup" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "16px 36px", borderRadius: "14px", background: "#fff", color: "#0a0a0f", fontSize: "15px", fontWeight: 600, textDecoration: "none" }}>
            Start free — no credit card
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="#0a0a0f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
        </motion.div>
      </section>

      <footer style={{ position: "relative", zIndex: 2, borderTop: "1px solid rgba(255,255,255,0.06)", padding: "32px 48px", display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: "1200px", margin: "0 auto" }}>
        <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.25)" }}>© 2026 MockMate AI</span>
        <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.25)" }}>Built for the next generation of talent.</span>
      </footer>

      <style>{`* { box-sizing: border-box; } body { margin: 0; } @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </div>
  );
}

export default Home;
