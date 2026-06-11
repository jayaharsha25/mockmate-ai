import { Navigate, useLocation } from "react-router-dom";

/**
 * ProtectedRoute
 *
 * Usage:
 *   <ProtectedRoute>                            – any logged-in user
 *   <ProtectedRoute allowedRoles={["admin"]}>   – role-gated
 *
 * Backward-compatibility:
 *   Legacy accounts stored role = "user" in MongoDB.
 *   The backend normalises "user" → "candidate" in its response, BUT
 *   users who logged in before that fix will still have "user" in
 *   localStorage. normaliseRole() handles that case here too, so
 *   no one gets a blank page while their localStorage is stale.
 *
 * Flow:
 *   1. No token                → redirect to /login (preserves URL)
 *   2. Token + wrong role      → redirect to their own dashboard
 *   3. All good                → render children
 */

// Map each role to its home dashboard path.
// Exported so Login.jsx and Signup.jsx can import it.
export const ROLE_DASHBOARDS = {
  candidate: "/dashboard",
  recruiter: "/recruiter",
  admin:     "/admin",
  ceo:       "/ceo",
};

/**
 * normaliseRole — mirrors the server-side function.
 * "user" and any unrecognised value fall back to "candidate".
 */
function normaliseRole(raw) {
  if (!raw || raw === "user") return "candidate";
  if (ROLE_DASHBOARDS[raw])  return raw;          // known role
  return "candidate";                              // unknown → safe default
}

function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();
  const token    = localStorage.getItem("token");
  const userRaw  = localStorage.getItem("user");

  // 1 — Not logged in
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2 — Role gate
  if (allowedRoles && allowedRoles.length > 0) {
    let role = "candidate";
    try {
      const parsed = JSON.parse(userRaw);
      role = normaliseRole(parsed?.role);
    } catch {
      /* malformed localStorage → treat as candidate */
    }

    // Map "user" in allowedRoles too, just in case any call site passes it
    const normalisedAllowed = allowedRoles.map(normaliseRole);

    if (!normalisedAllowed.includes(role)) {
      const home = ROLE_DASHBOARDS[role] || "/dashboard";
      return <Navigate to={home} replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
