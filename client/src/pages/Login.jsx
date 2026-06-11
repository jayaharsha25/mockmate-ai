import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";
import { ROLE_DASHBOARDS } from "../routes/ProtectedRoute";

/* ─── Role normalisation (mirrors backend + ProtectedRoute) ─────────
   Guards against stale localStorage that still holds role = "user".
   After the first successful login with the new backend, the value
   will always be "candidate", but this keeps old sessions safe.    */
function normaliseRole(raw) {
  if (!raw || raw === "user") return "candidate";
  if (ROLE_DASHBOARDS[raw])  return raw;
  return "candidate";
}

/* ─── LogoMark ──────────────────────────────────────────────────── */
function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="llga" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6"/><stop offset="1" stopColor="#7c3aed"/>
        </linearGradient>
        <linearGradient id="llgb" x1="0" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#93c5fd" stopOpacity="0.9"/><stop offset="1" stopColor="#c4b5fd" stopOpacity="0.6"/>
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#llga)"/>
      <rect width="32" height="14" rx="9" fill="white" fillOpacity="0.07"/>
      <path d="M16 7 L23 14 L16 21 L9 14 Z" fill="white" fillOpacity="0.95"/>
      <path d="M16 13 L20 17 L16 21 L12 17 Z" fill="url(#llgb)"/>
      <circle cx="22" cy="9" r="2.2" fill="white" fillOpacity="0.55"/>
    </svg>
  );
}

/* ─── Neural canvas ─────────────────────────────────────────────── */
function NeuralCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const count = 26;
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0004, vy: (Math.random() - 0.5) * 0.0004,
      r: Math.random() * 1.6 + 1, p: Math.random() * Math.PI * 2,
    }));
    const draw = () => {
      const { width: W, height: H } = canvas;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const ax = nodes[i].x * W, ay = nodes[i].y * H, bx = nodes[j].x * W, by = nodes[j].y * H;
          const d = Math.hypot(ax - bx, ay - by);
          const thresh = Math.min(W, H) * 0.28;
          if (d < thresh) {
            const a = (1 - d / thresh) * 0.28;
            const g = ctx.createLinearGradient(ax, ay, bx, by);
            g.addColorStop(0, `rgba(96,165,250,${a})`); g.addColorStop(1, `rgba(167,139,250,${a})`);
            ctx.strokeStyle = g; ctx.lineWidth = 0.65;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        n.p += 0.022;
        const px = n.x * W, py = n.y * H, glow = 2.2 + Math.sin(n.p) * 1.4;
        const g = ctx.createRadialGradient(px, py, 0, px, py, n.r + glow);
        g.addColorStop(0, "rgba(147,197,253,0.88)"); g.addColorStop(0.5, "rgba(99,102,241,0.36)"); g.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(px, py, n.r + glow, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.arc(px, py, n.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(210,228,255,0.82)"; ctx.fill();
        n.x = ((n.x + n.vx) + 1) % 1; n.y = ((n.y + n.vy) + 1) % 1;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}/>;
}

/* ─── Aurora ────────────────────────────────────────────────────── */
function Aurora() {
  return (
    <>
      <div style={{ position: "absolute", top: "-15%", left: "-15%", width: "65%", height: "65%", background: "radial-gradient(ellipse, rgba(59,130,246,0.18) 0%, transparent 70%)", filter: "blur(55px)", animation: "auroraA 13s ease-in-out infinite alternate", pointerEvents: "none" }}/>
      <div style={{ position: "absolute", bottom: "-20%", right: "-10%", width: "55%", height: "55%", background: "radial-gradient(ellipse, rgba(124,58,237,0.14) 0%, transparent 70%)", filter: "blur(65px)", animation: "auroraA 17s ease-in-out infinite alternate-reverse", pointerEvents: "none" }}/>
      <div style={{ position: "absolute", top: "40%", left: "30%", width: "40%", height: "35%", background: "radial-gradient(ellipse, rgba(16,185,129,0.07) 0%, transparent 70%)", filter: "blur(55px)", animation: "auroraA 21s ease-in-out infinite alternate", pointerEvents: "none" }}/>
    </>
  );
}

/* ─── Role display chips ────────────────────────────────────────── */
const ROLE_DISPLAY = [
  { id: "candidate", label: "Candidate", note: null,      active: true  },
  { id: "recruiter", label: "Recruiter", note: "DB only", active: false },
  { id: "admin",     label: "Admin",     note: "DB only", active: false },
  { id: "ceo",       label: "CEO",       note: "DB only", active: false },
];

function RoleChips() {
  return (
    <div style={{ display: "flex", gap: 6, marginBottom: 22 }}>
      {ROLE_DISPLAY.map(r => (
        <div key={r.id} style={{ flex: 1, padding: "9px 6px", borderRadius: 10, fontSize: 11, fontWeight: 600, textAlign: "center", border: r.active ? "1px solid rgba(96,165,250,0.5)" : "1px solid rgba(255,255,255,0.06)", background: r.active ? "rgba(59,130,246,0.14)" : "rgba(255,255,255,0.02)", color: r.active ? "#93c5fd" : "rgba(255,255,255,0.18)", cursor: "default" }}>
          {r.label}
          {r.note && <span style={{ display: "block", fontSize: "8.5px", color: "rgba(255,255,255,0.18)", marginTop: 1, fontWeight: 500 }}>{r.note}</span>}
        </div>
      ))}
    </div>
  );
}

/* ─── Eye icon ──────────────────────────────────────────────────── */
function EyeIcon({ open }) {
  return open ? (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

/* ─── Login ─────────────────────────────────────────────────────── */
function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading,  setLoading]  = useState(false);
  const [focused,  setFocused]  = useState("");
  const [error,    setError]    = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);

  const handleChange = (e) => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await API.post("/auth/login", formData);
      const { token, user } = res.data;

      // Normalise role before writing to localStorage.
      // The backend already does this, but we do it here too so that
      // any account that somehow slips through still works correctly.
      const normalisedUser = { ...user, role: normaliseRole(user?.role) };

      localStorage.setItem("token", token);
      localStorage.setItem("user",  JSON.stringify(normalisedUser));

      // Role-based redirect using the normalised value
      const destination = ROLE_DASHBOARDS[normalisedUser.role] || "/dashboard";

      // If the user was bounced from a protected page, go back there
      const from = location.state?.from?.pathname;
      navigate(from && from !== "/login" ? from : destination, { replace: true });

    } catch (err) {
      setError(err.response?.data?.message || "Incorrect email or password.");
    } finally { setLoading(false); }
  };

  const onKey = useCallback((e) => { if (e.key === "Enter") handleSubmit(); }, [formData]);

  const inputStyle = (name) => ({
    width: "100%", padding: "12px 14px 12px 38px", borderRadius: 11,
    border: `1px solid ${focused === name ? "rgba(96,165,250,0.48)" : "rgba(255,255,255,0.08)"}`,
    background: focused === name ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.2)",
    color: "#fff", fontSize: 13.5, outline: "none",
    fontFamily: "inherit", transition: "border-color 0.18s, background 0.18s",
    boxSizing: "border-box",
  });

  return (
    <div onKeyDown={onKey} style={{ minHeight: "100vh", display: "flex", background: "#08080f", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", overflow: "hidden" }}>

      {/* ═══ LEFT ═══════════════════════════════════════════════ */}
      <div style={{ flex: "1 1 0%", position: "relative", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Aurora/><NeuralCanvas/>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(8,8,15,0.18) 0%, rgba(8,8,15,0.08) 100%)", pointerEvents: "none" }}/>

        <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%", padding: "44px 52px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <LogoMark size={30}/>
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.03em", color: "#fff" }}>
              Mock<span style={{ background: "linear-gradient(90deg,#60a5fa,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Mate AI</span>
            </span>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "rgba(96,165,250,0.8)", marginBottom: 14 }}>AI INTERVIEW COACHING</p>
              <h2 style={{ fontSize: "clamp(30px, 3.2vw, 46px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.08, margin: "0 0 18px", color: "#fff" }}>
                Prepare smarter.<br/>
                <span style={{ background: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Land faster.</span>
              </h2>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.42)", lineHeight: 1.68, margin: "0 0 40px", maxWidth: 380 }}>
                Practice with an AI that thinks like a senior interviewer. Real feedback. Honest scores. Zero fluff.
              </p>
              <div style={{ display: "flex", gap: 32 }}>
                {[{ n: "5K+", l: "Active users" }, { n: "50K+", l: "Sessions done" }, { n: "95%", l: "Success rate" }].map(s => (
                  <div key={s.l}>
                    <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.04em", background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.55) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.n}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2, fontWeight: 500 }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "13px 16px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", maxWidth: 360 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#f59e0b,#ef4444)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>🎯</div>
              <div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.72)", margin: 0, lineHeight: 1.5 }}>"Got my Google offer after 2 weeks of MockMate prep."</p>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: "3px 0 0", fontWeight: 600 }}>SWE II · Google · 2025</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══ RIGHT ══════════════════════════════════════════════ */}
      <div style={{ width: 460, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 48px", borderLeft: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.012)" }}>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} style={{ width: "100%" }}>

          <div style={{ marginBottom: 26 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em", margin: "0 0 6px", color: "#fff" }}>Welcome back</h1>
            <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.35)", margin: 0 }}>Sign in — you'll be redirected based on your account role.</p>
          </div>

          <RoleChips/>

          <div style={{ borderRadius: 20, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(30px)", padding: 28 }}>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 10, border: "1px solid rgba(248,113,113,0.28)", background: "rgba(239,68,68,0.08)", padding: "10px 14px", marginBottom: 16 }}>
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
                    <circle cx="8" cy="8" r="6" stroke="#f87171" strokeWidth="1.5"/>
                    <path d="M8 5v3M8 10.5v.5" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontSize: 12, color: "#f87171" }}>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Email */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.07em", display: "block", marginBottom: 7 }}>EMAIL ADDRESS</label>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: focused === "email" ? "rgba(96,165,250,0.8)" : "rgba(255,255,255,0.25)", transition: "color 0.18s", pointerEvents: "none" }}>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2" y="4" width="12" height="9" rx="2"/><path d="M2 7l6 3 6-3"/></svg>
                  </div>
                  <input name="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} onFocus={() => setFocused("email")} onBlur={() => setFocused("")} autoComplete="email" style={inputStyle("email")}/>
                </div>
              </div>

              {/* Password */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.07em" }}>PASSWORD</label>
                  <a href="#" style={{ fontSize: 11.5, color: "rgba(96,165,250,0.65)", textDecoration: "none" }} onMouseEnter={e => e.currentTarget.style.color="#60a5fa"} onMouseLeave={e => e.currentTarget.style.color="rgba(96,165,250,0.65)"}>Forgot password?</a>
                </div>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: focused === "password" ? "rgba(96,165,250,0.8)" : "rgba(255,255,255,0.25)", transition: "color 0.18s", pointerEvents: "none" }}>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5 7V5a3 3 0 016 0v2" strokeLinecap="round"/></svg>
                  </div>
                  <input name="password" type={showPass ? "text" : "password"} placeholder="••••••••" value={formData.password} onChange={handleChange} onFocus={() => setFocused("password")} onBlur={() => setFocused("")} autoComplete="current-password" style={{ ...inputStyle("password"), paddingRight: 40 }}/>
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.28)", display: "flex", alignItems: "center", padding: 0, transition: "color 0.15s" }} onMouseEnter={e => e.currentTarget.style.color="rgba(255,255,255,0.65)"} onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.28)"}>
                    <EyeIcon open={showPass}/>
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button type="button" onClick={() => setRemember(!remember)} style={{ width: 16, height: 16, borderRadius: 5, flexShrink: 0, border: `1px solid ${remember ? "rgba(96,165,250,0.6)" : "rgba(255,255,255,0.18)"}`, background: remember ? "rgba(59,130,246,0.28)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.14s" }}>
                  <AnimatePresence>
                    {remember && (
                      <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} width="9" height="9" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </motion.svg>
                    )}
                  </AnimatePresence>
                </button>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Remember me for 30 days</span>
              </div>

              {/* Submit */}
              <button onClick={handleSubmit} disabled={loading}
                style={{ width: "100%", padding: "13px", borderRadius: 11, background: loading ? "rgba(255,255,255,0.5)" : "#fff", color: "#09090f", fontSize: 13.5, fontWeight: 700, border: "none", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.18s", fontFamily: "inherit", marginTop: 2 }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.86"; }} onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
              >
                {loading ? (<><div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(0,0,0,0.18)", borderTop: "2px solid #09090f", animation: "spin 0.7s linear infinite" }}/>Signing in…</>) : "Sign in →"}
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "22px 0" }}>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }}/><span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>or continue with</span><div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }}/>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[{ label: "Google", icon: "G" }, { label: "LinkedIn", icon: "in" }].map(s => (
                <button key={s.label} style={{ padding: "10px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.025)", color: "rgba(255,255,255,0.5)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: "inherit", transition: "all 0.14s" }} onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; e.currentTarget.style.color = "rgba(255,255,255,0.8)"; }} onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.025)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}>
                  <span style={{ fontWeight: 800, fontSize: 13 }}>{s.icon}</span> {s.label}
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: "center", fontSize: 13, color: "rgba(255,255,255,0.28)", marginTop: 22 }}>
            New to MockMate? <Link to="/signup" style={{ color: "#60a5fa", textDecoration: "none", fontWeight: 600 }} onMouseEnter={e => e.target.style.color="#93c5fd"} onMouseLeave={e => e.target.style.color="#60a5fa"}>Create a free account →</Link>
          </p>
        </motion.div>
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes auroraA{0%{transform:translateY(0) scale(1)}100%{transform:translateY(-28px) scale(1.04)}}*{box-sizing:border-box}body{margin:0}`}</style>
    </div>
  );
}

export default Login;
