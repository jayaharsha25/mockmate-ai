import { LayoutDashboard, User, History, Brain, FileText } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Brain, label: "Interview", path: "/interview/setup" },
    { icon: FileText, label: "Resume", path: "/resume" },
    { icon: History, label: "History", path: "/dashboard" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  return (
    <aside style={{ width: "220px", minHeight: "calc(100vh - 60px)", borderRight: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.01)", padding: "24px 14px", display: "flex", flexDirection: "column", gap: "4px" }}>
      {menuItems.map(item => {
        const Icon = item.icon;
        const active = location.pathname === item.path;
        return (
          <button key={item.label} onClick={() => navigate(item.path)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px", borderRadius: "10px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: active ? 600 : 500, fontFamily: "'Inter', sans-serif", transition: "all 0.15s", background: active ? "rgba(255,255,255,0.07)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.4)", borderLeft: active ? "1px solid rgba(255,255,255,0.12)" : "1px solid transparent" }}
            onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; } }}
            onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; } }}
          >
            <Icon size={16} />
            <span>{item.label}</span>
            {active && <div style={{ marginLeft: "auto", width: 5, height: 5, borderRadius: "50%", background: "#3b82f6", boxShadow: "0 0 8px #3b82f6" }} />}
          </button>
        );
      })}

      {/* Bottom accent */}
      <div style={{ marginTop: "auto", padding: "16px 14px 8px" }}>
        <div style={{ borderRadius: "12px", border: "1px solid rgba(59,130,246,0.2)", background: "rgba(59,130,246,0.06)", padding: "16px" }}>
          <p style={{ fontSize: "12px", fontWeight: 600, color: "#93c5fd", margin: "0 0 4px" }}>Pro tip</p>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", margin: 0, lineHeight: 1.5 }}>Practice 3× a week to see measurable improvement in your scores.</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
