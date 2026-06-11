const express = require("express");
const router  = express.Router();

const { registerUser, loginUser, getProfile } = require("../controllers/authController");
const { protect, requireRole }                = require("../middleware/authMiddleware");

// Public routes
router.post("/register", registerUser);
router.post("/login",    loginUser);

// Any authenticated user
router.get("/profile", protect, getProfile);

// ── Role-gated example routes ──────────────────────────────────────
// These show how to use requireRole for future dashboard API calls.
// Your existing interview / resume routes are unchanged.

router.get(
  "/recruiter/dashboard",
  protect,
  requireRole("recruiter"),
  (req, res) => res.json({ success: true, message: "Recruiter area" })
);

router.get(
  "/admin/dashboard",
  protect,
  requireRole("admin", "ceo"),          // CEO can also access admin routes
  (req, res) => res.json({ success: true, message: "Admin area" })
);

router.get(
  "/ceo/dashboard",
  protect,
  requireRole("ceo"),
  (req, res) => res.json({ success: true, message: "CEO area" })
);

module.exports = router;
