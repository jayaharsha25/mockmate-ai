import { motion } from "framer-motion";

const accents = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];
let idx = 0;

function StatCard({ title, value }) {
  const accent = accents[idx++ % accents.length];

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }}
      style={{ borderRadius: "16px", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.025)", padding: "24px", position: "relative", overflow: "hidden", cursor: "default" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg, ${accent}60, transparent)` }} />
      <p style={{ fontSize: "12px", fontWeight: 500, color: "rgba(255,255,255,0.35)", margin: "0 0 12px", letterSpacing: "0.02em" }}>{title}</p>
      <p style={{ fontSize: "32px", fontWeight: 800, letterSpacing: "-0.04em", margin: 0, background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.6) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{value}</p>
    </motion.div>
  );
}

export default StatCard;
