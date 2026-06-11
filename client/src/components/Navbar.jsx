import { Bell, LogOut, FileText, History, Settings, HelpCircle, ChevronDown, Briefcase, Shield, TrendingUp } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ROLE_DASHBOARDS } from "../routes/ProtectedRoute";

/* ─── Helpers ───────────────────────────────────────────────────── */
function getStoredUser() {
  try { return JSON.parse(localStorage.getItem("user")) || {}; }
  catch { return {}; }
}

const ROLE_META = {
  candidate: { label: "Candidate",  color: "#34d399", bg: "rgba(52,211,153,0.09)",  border: "rgba(52,211,153,0.22)"  },
  recruiter: { label: "Recruiter",  color: "#60a5fa", bg: "rgba(59,130,246,0.09)",  border: "rgba(96,165,250,0.22)"  },
  admin:     { label: "Admin",      color: "#a78bfa", bg: "rgba(139,92,246,0.09)",  border: "rgba(167,139,250,0.22)" },
  ceo:       { label: "CEO",        color: "#fbbf24", bg: "rgba(245,158,11,0.09)",  border: "rgba(251,191,36,0.22)"  },
};

/* ─── Logo ──────────────────────────────────────────────────────── */
export function LogoMark({ size = 28 }) {
  const id = `lm${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6"/><stop offset="1" stopColor="#7c3aed"/>
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="16" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#93c5fd" stopOpacity="0.9"/><stop offset="1" stopColor="#c4b5fd" stopOpacity="0.6"/>
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${id}a)`}/>
      <rect width="32" height="14" rx="9" fill="white" fillOpacity="0.07"/>
      <path d="M16 7 L23 14 L16 21 L9 14 Z" fill="white" fillOpacity="0.95"/>
      <path d="M16 13 L20 17 L16 21 L12 17 Z" fill={`url(#${id}b)`}/>
      <circle cx="22" cy="9" r="2.2" fill="white" fillOpacity="0.55"/>
    </svg>
  );
}

/* ─── Profile Dropdown ──────────────────────────────────────────── */
function ProfileDropdown({ onClose }) {
  const navigate = useNavigate();
  const user     = getStoredUser();
  const role     = user?.role || "candidate";
  const meta     = ROLE_META[role] || ROLE_META.candidate;
  const initials = (user?.name || "U").slice(0, 2).toUpperCase();

  const go = (path) => { onClose(); navigate(path); };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onClose();
    navigate("/login");
  };

  const menuItems = [
    { icon: Briefcase,   label: "My Profile",       path: "/profile" },
    { icon: FileText,    label: "Resume Analyzer",   path: "/resume" },
    { icon: History,     label: "Interview History", path: "/dashboard" },
    { icon: Settings,    label: "Account Settings",  path: "/profile" },
    { icon: HelpCircle,  label: "Help Center",       path: "/dashboard" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: -6 }}
      animate={{ opacity: 1, scale: 1,    y: 0  }}
      exit={{    opacity: 0, scale: 0.96, y: -6 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 244, borderRadius: 18, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(12,12,20,0.93)", backdropFilter: "blur(40px) saturate(1.8)", boxShadow: "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04) inset", overflow: "hidden", zIndex: 300 }}
    >
      {/* User header */}
      <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#3b82f6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", flexShrink: 0, letterSpacing: "-0.01em" }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#fff", letterSpacing: "-0.02em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name || "User"}</p>
            <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.35)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email || ""}</p>
          </div>
        </div>

        {/* ── Current Role badge ── */}
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 6, background: meta.bg, border: `1px solid ${meta.border}` }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: meta.color, boxShadow: `0 0 5px ${meta.color}` }}/>
            <span style={{ fontSize: 10, fontWeight: 800, color: meta.color, letterSpacing: "0.07em" }}>{meta.label.toUpperCase()}</span>
          </div>
          {/* Go to their role dashboard */}
          <button onClick={() => go(ROLE_DASHBOARDS[role] || "/dashboard")}
            style={{ fontSize: 10, color: "rgba(255,255,255,0.28)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", padding: 0, transition: "color 0.14s" }}
            onMouseEnter={e => e.currentTarget.style.color="rgba(255,255,255,0.6)"} onMouseLeave={e => e.currentTarget.style.color="rgba(255,255,255,0.28)"}
          >
            My dashboard →
          </button>
        </div>
      </div>

      {/* Nav items */}
      <div style={{ padding: "6px 6px" }}>
        {menuItems.map(({ icon: Icon, label, path }) => (
          <button key={label} onClick={() => go(path)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 11px", borderRadius: 10, border: "none", background: "transparent", color: "rgba(255,255,255,0.55)", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "all 0.12s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; }}
          >
            <Icon size={14} strokeWidth={1.8} style={{ flexShrink: 0 }}/>{label}
          </button>
        ))}
      </div>

      {/* Logout */}
      <div style={{ padding: "6px 6px 8px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <button onClick={logout}
          style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 11px", borderRadius: 10, border: "none", background: "transparent", color: "rgba(248,113,113,0.65)", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "all 0.12s" }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.09)"; e.currentTarget.style.color = "#f87171"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(248,113,113,0.65)"; }}
        >
          <LogOut size={14} strokeWidth={1.8} style={{ flexShrink: 0 }}/>Sign out
        </button>
      </div>
    </motion.div>
  );
}

/* ─── Navbar ────────────────────────────────────────────────────── */
function Navbar() {
  const [notif, setNotif] = useState(true);
  const [open,  setOpen]  = useState(false);
  const ref = useRef(null);
  const user    = getStoredUser();
  const role    = user?.role || "candidate";
  const meta    = ROLE_META[role] || ROLE_META.candidate;
  const initials = (user?.name || "U").slice(0, 2).toUpperCase();

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <nav style={{ height: 60, position: "sticky", top: 0, zIndex: 100, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(10,10,16,0.84)", backdropFilter: "blur(24px) saturate(1.6)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>

      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 9, userSelect: "none" }}>
        <LogoMark size={28}/>
        <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.03em", color: "#fff" }}>
          Mock<span style={{ background: "linear-gradient(90deg,#60a5fa,#a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Mate AI</span>
        </span>
      </div>

      {/* Right */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

        {/* Bell */}
        <button onClick={() => setNotif(false)}
          style={{ position: "relative", width: 36, height: 36, borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.14s" }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
        >
          <Bell size={14} color="rgba(255,255,255,0.5)"/>
          <AnimatePresence>
            {notif && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                style={{ position: "absolute", top: 8, right: 8, width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", boxShadow: "0 0 7px #3b82f6", border: "1.5px solid #0a0a10" }}/>
            )}
          </AnimatePresence>
        </button>

        {/* Profile button */}
        <div ref={ref} style={{ position: "relative" }}>
          <button onClick={() => setOpen(!open)}
            style={{ display: "flex", alignItems: "center", gap: 7, padding: "4px 10px 4px 5px", borderRadius: 11, border: `1px solid ${open ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.08)"}`, background: open ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)", cursor: "pointer", fontFamily: "inherit", transition: "all 0.14s" }}
            onMouseEnter={e => { if (!open) { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.13)"; }}}
            onMouseLeave={e => { if (!open) { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}}
          >
            <div style={{ width: 27, height: 27, borderRadius: 8, background: "linear-gradient(135deg,#3b82f6,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#fff", flexShrink: 0 }}>{initials}</div>
            {/* Role chip inside button */}
            <div style={{ padding: "2px 7px", borderRadius: 5, background: meta.bg, border: `1px solid ${meta.border}`, fontSize: 9.5, fontWeight: 800, color: meta.color, letterSpacing: "0.05em", lineHeight: 1.6 }}>{meta.label}</div>
            <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}>
              <ChevronDown size={12} color="rgba(255,255,255,0.38)"/>
            </motion.div>
          </button>

          <AnimatePresence>
            {open && <ProfileDropdown onClose={() => setOpen(false)}/>}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
