import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";
import { ROLE_DASHBOARDS } from "../routes/ProtectedRoute";

/* ─── LogoMark ──────────────────────────────────────────────────── */
function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id="slga" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6"/><stop offset="1" stopColor="#7c3aed"/>
        </linearGradient>
        <linearGradient id="slgb" x1="0" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#93c5fd" stopOpacity="0.9"/><stop offset="1" stopColor="#c4b5fd" stopOpacity="0.6"/>
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#slga)"/>
      <rect width="32" height="14" rx="9" fill="white" fillOpacity="0.07"/>
      <path d="M16 7 L23 14 L16 21 L9 14 Z" fill="white" fillOpacity="0.95"/>
      <path d="M16 13 L20 17 L16 21 L12 17 Z" fill="url(#slgb)"/>
      <circle cx="22" cy="9" r="2.2" fill="white" fillOpacity="0.55"/>
    </svg>
  );
}

const strengthColors = ["", "#f87171", "#fbbf24", "#34d399", "#34d399"];
const strengthLabels = ["", "Weak", "Fair", "Strong", "Very strong"];

const FIELDS = [
  {
    name: "name", type: "text", label: "FULL NAME", placeholder: "Jane Smith",
    icon: <path d="M8 7a3 3 0 100-6 3 3 0 000 6zM2 14s1-4 6-4 6 4 6 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>,
  },
  {
    name: "email", type: "email", label: "EMAIL ADDRESS", placeholder: "you@example.com",
    icon: <><rect x="2" y="4" width="12" height="9" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M2 7l6 3 6-3" stroke="currentColor" strokeWidth="1.3"/></>,
  },
  {
    name: "password", type: "password", label: "PASSWORD", placeholder: "Create a strong password",
    icon: <><rect x="3" y="7" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></>,
  },
];

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading]   = useState(false);
  const [focused, setFocused]   = useState("");
  const [error, setError]       = useState("");
  const [strength, setStrength] = useState(0);

  const handleChange = (e) => {
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }));
    if (e.target.name === "password") {
      const p = e.target.value;
      let s = 0;
      if (p.length >= 8)          s++;
      if (/[A-Z]/.test(p))        s++;
      if (/[0-9]/.test(p))        s++;
      if (/[^A-Za-z0-9]/.test(p)) s++;
      setStrength(s);
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError(""); setLoading(true);
    try {
      // Server always assigns role = "candidate" regardless of what we send
      const res = await API.post("/auth/register", {
        name:     formData.name,
        email:    formData.email,
        password: formData.password,
        // role is intentionally NOT sent — server enforces "candidate"
      });

      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user",  JSON.stringify(user));

      // New accounts are always "candidate" → /dashboard
      const role        = user?.role || "candidate";
      const destination = ROLE_DASHBOARDS[role] || "/dashboard";
      navigate(destination, { replace: true });

    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", position: "relative", overflow: "hidden" }}>
      {/* Ambient glows */}
      <div style={{ position: "fixed", top: "-10%", right: "-5%", width: "500px", height: "500px", background: "radial-gradient(ellipse, rgba(139,92,246,0.1) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }}/>
      <div style={{ position: "fixed", bottom: "-15%", left: "-5%", width: "400px", height: "400px", background: "radial-gradient(ellipse, rgba(59,130,246,0.08) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }}/>

      <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22,1,0.36,1] }} style={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 1 }}>

        {/* Logo + heading */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
            <LogoMark size={30}/>
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.03em", color: "#fff" }}>
              Mock<span style={{ background: "linear-gradient(90deg,#60a5fa,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Mate AI</span>
            </span>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em", color: "#fff", margin: "0 0 8px" }}>Start practicing today</h1>
          <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.35)", margin: 0 }}>Free forever. No credit card needed.</p>
        </div>

        {/* Trust chips */}
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 24 }}>
          {["5,000+ users", "Free to start", "AI-powered"].map(b => (
            <div key={b} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#34d399" }}/>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", fontWeight: 500 }}>{b}</span>
            </div>
          ))}
        </div>

        {/* Role notice — transparent about what happens */}
        <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(96,165,250,0.18)", background: "rgba(59,130,246,0.06)", display: "flex", alignItems: "flex-start", gap: 8 }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="8" cy="8" r="6" stroke="#60a5fa" strokeWidth="1.4"/>
            <path d="M8 7v4M8 5.5v.5" stroke="#60a5fa" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <p style={{ fontSize: 12, color: "rgba(96,165,250,0.8)", margin: 0, lineHeight: 1.55 }}>
            All new accounts are created as <strong>Candidate</strong>. Role upgrades (Recruiter, Admin, CEO) are assigned by the project owner directly in the database.
          </p>
        </div>

        {/* Card */}
        <div style={{ borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", backdropFilter: "blur(24px)", padding: 28 }}>

          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 10, border: "1px solid rgba(248,113,113,0.25)", background: "rgba(239,68,68,0.08)", padding: "10px 14px", marginBottom: 16 }}>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="8" cy="8" r="6" stroke="#f87171" strokeWidth="1.5"/>
                  <path d="M8 5v3M8 10.5v.5" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <span style={{ fontSize: 12, color: "#f87171" }}>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {FIELDS.map(f => (
              <div key={f.name}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.35)", letterSpacing: "0.07em", display: "block", marginBottom: 7 }}>{f.label}</label>
                <div style={{ position: "relative" }}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: focused === f.name ? "rgba(96,165,250,0.8)" : "rgba(255,255,255,0.25)", transition: "color 0.18s", pointerEvents: "none" }}>{f.icon}</svg>
                  <input type={f.type} name={f.name} placeholder={f.placeholder} value={formData[f.name]} onChange={handleChange} onFocus={() => setFocused(f.name)} onBlur={() => setFocused("")}
                    style={{ width: "100%", padding: "12px 14px 12px 38px", borderRadius: 11, border: `1px solid ${focused === f.name ? "rgba(96,165,250,0.48)" : "rgba(255,255,255,0.08)"}`, background: focused === f.name ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.2)", color: "#fff", fontSize: 13.5, outline: "none", fontFamily: "inherit", transition: "border-color 0.18s, background 0.18s", boxSizing: "border-box" }}
                  />
                </div>

                {/* Password strength */}
                {f.name === "password" && formData.password.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: "flex", gap: 4, marginBottom: 5 }}>
                      {[1,2,3,4].map(i => (
                        <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= strength ? strengthColors[strength] : "rgba(255,255,255,0.08)", transition: "background 0.3s" }}/>
                      ))}
                    </div>
                    <span style={{ fontSize: 11, color: strengthColors[strength] || "rgba(255,255,255,0.3)" }}>{strengthLabels[strength]}</span>
                  </div>
                )}
              </div>
            ))}

            {/* Terms */}
            <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.25)", lineHeight: 1.6, margin: "2px 0" }}>
              By creating an account you agree to our{" "}
              <a href="#" style={{ color: "rgba(99,160,246,0.7)", textDecoration: "none" }}>Terms of Service</a>{" "}and{" "}
              <a href="#" style={{ color: "rgba(99,160,246,0.7)", textDecoration: "none" }}>Privacy Policy</a>.
            </p>

            {/* Submit */}
            <button onClick={handleSubmit} disabled={loading}
              style={{ width: "100%", padding: "13px", borderRadius: 11, background: loading ? "rgba(255,255,255,0.5)" : "#fff", color: "#09090f", fontSize: 13.5, fontWeight: 700, border: "none", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.18s", fontFamily: "inherit" }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = "0.86"; }} onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
            >
              {loading ? (<><div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(0,0,0,0.18)", borderTop: "2px solid #09090f", animation: "spin 0.7s linear infinite" }}/>Creating account…</>) : "Create free account →"}
            </button>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 13, color: "rgba(255,255,255,0.28)", marginTop: 22 }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#60a5fa", textDecoration: "none", fontWeight: 600 }} onMouseEnter={e => e.target.style.color="#93c5fd"} onMouseLeave={e => e.target.style.color="#60a5fa"}>Sign in →</Link>
        </p>
      </motion.div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}*{box-sizing:border-box}body{margin:0}`}</style>
    </div>
  );
}

export default Signup;
