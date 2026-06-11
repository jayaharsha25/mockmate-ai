const jwt  = require("jsonwebtoken");
const User = require("../models/User");

/* ─── protect ─────────────────────────────────────────────────────
   Validates the JWT and attaches req.user (with role).
   Use on every route that needs a logged-in user.            */
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Always fetch fresh from DB so role changes take effect immediately
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found. Token may be stale.",
        });
      }

      next();
    } else {
      return res.status(401).json({
        success: false,
        message: "No token provided. Please log in.",
      });
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

/* ─── requireRole ─────────────────────────────────────────────────
   Role-gate middleware factory.
   Usage:  router.get("/admin-only", protect, requireRole("admin"), handler)
   Accepts one role string or an array of role strings.       */
const requireRole = (...allowedRoles) => {
  // flatten in case caller passes an array
  const roles = allowedRoles.flat();

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(" or ")}. Your role: ${req.user.role}.`,
      });
    }

    next();
  };
};

module.exports = { protect, requireRole };
