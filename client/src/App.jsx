import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home            from "./pages/Home";
import Login           from "./pages/Login";
import Signup          from "./pages/Signup";
import Dashboard       from "./pages/Dashboard";
import InterviewSetup  from "./pages/InterviewSetup";
import InterviewRoom   from "./pages/InterviewRoom";
import Results         from "./pages/Results";
import ResumeUpload    from "./pages/ResumeUpload";
import Profile         from "./pages/Profile";
import InterviewDetails from "./pages/InterviewDetails";

import ProtectedRoute from "./routes/ProtectedRoute";

/* ─── Placeholder dashboards for non-candidate roles ──────────────
   These are real, minimal pages — not fake UI.
   Replace with your actual Recruiter / Admin / CEO pages later.
   They are fully protected: only users with the correct DB role
   will ever reach them.                                        */
function RecruiterDashboard() {
  const user = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return {}; } })();
  return (
    <div style={{ minHeight: "100vh", background: "#08080f", color: "#fff", fontFamily: "'Inter',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 40 }}>💼</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", margin: 0 }}>Recruiter Dashboard</h1>
      <p style={{ color: "rgba(255,255,255,0.4)", margin: 0 }}>Logged in as <strong style={{ color: "#60a5fa" }}>{user?.name}</strong> · role: recruiter</p>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.25)", maxWidth: 400, textAlign: "center" }}>This area is reserved for recruiters. Build your recruiter features here.</p>
    </div>
  );
}

function AdminDashboard() {
  const user = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return {}; } })();
  return (
    <div style={{ minHeight: "100vh", background: "#08080f", color: "#fff", fontFamily: "'Inter',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 40 }}>🛡️</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", margin: 0 }}>Admin Dashboard</h1>
      <p style={{ color: "rgba(255,255,255,0.4)", margin: 0 }}>Logged in as <strong style={{ color: "#a78bfa" }}>{user?.name}</strong> · role: admin</p>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.25)", maxWidth: 400, textAlign: "center" }}>This area is restricted to admins. Build your admin features here.</p>
    </div>
  );
}

function CeoDashboard() {
  const user = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return {}; } })();
  return (
    <div style={{ minHeight: "100vh", background: "#08080f", color: "#fff", fontFamily: "'Inter',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 40 }}>👑</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", margin: 0 }}>CEO Dashboard</h1>
      <p style={{ color: "rgba(255,255,255,0.4)", margin: 0 }}>Logged in as <strong style={{ color: "#fbbf24" }}>{user?.name}</strong> · role: ceo</p>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.25)", maxWidth: 400, textAlign: "center" }}>Top-level access. Only your account can reach this page.</p>
    </div>
  );
}

/* ─── App ─────────────────────────────────────────────────────── */
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public */}
        <Route path="/"       element={<Home />} />
        <Route path="/login"  element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* ── Candidate routes (default) ── */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <Dashboard />
          </ProtectedRoute>
        }/>

        <Route path="/interview/setup" element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <InterviewSetup />
          </ProtectedRoute>
        }/>

        <Route path="/interview-room" element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <InterviewRoom />
          </ProtectedRoute>
        }/>

        <Route path="/results" element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <Results />
          </ProtectedRoute>
        }/>

        <Route path="/resume" element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <ResumeUpload />
          </ProtectedRoute>
        }/>

        <Route path="/profile" element={
          <ProtectedRoute allowedRoles={["candidate", "recruiter", "admin", "ceo"]}>
            <Profile />
          </ProtectedRoute>
        }/>

        <Route path="/interview-details" element={
          <ProtectedRoute allowedRoles={["candidate"]}>
            <InterviewDetails />
          </ProtectedRoute>
        }/>

        {/* ── Recruiter routes ── */}
        <Route path="/recruiter" element={
          <ProtectedRoute allowedRoles={["recruiter"]}>
            <RecruiterDashboard />
          </ProtectedRoute>
        }/>

        {/* ── Admin routes ── */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={["admin", "ceo"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }/>

        {/* ── CEO routes ── */}
        <Route path="/ceo" element={
          <ProtectedRoute allowedRoles={["ceo"]}>
            <CeoDashboard />
          </ProtectedRoute>
        }/>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

