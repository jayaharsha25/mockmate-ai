const User   = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");

/* ─── Helpers ───────────────────────────────────────────────────── */
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

/**
 * normaliseRole
 * Legacy accounts have role = "user".
 * Everywhere in the new system "user" is treated as "candidate".
 * This function maps the raw DB value to the canonical role the
 * frontend expects, without requiring any MongoDB migration script.
 */
const normaliseRole = (rawRole) => {
  if (!rawRole || rawRole === "user") return "candidate";
  return rawRole;
};

/**
 * safeUser
 * Returns a clean user object for the client.
 * role is always the normalised value — never "user".
 */
const safeUser = (user) => ({
  _id:       user._id,
  name:      user.name,
  email:     user.email,
  role:      normaliseRole(user.role),   // ← "user" → "candidate" here
  createdAt: user.createdAt,
});

/* ─── registerUser ─────────────────────────────────────────────────
   Role is ALWAYS forced to "candidate" server-side.
   Even if a client sends { role: "admin" } it is ignored.         */
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email:    email.toLowerCase(),
      password: hashedPassword,
      role:     "candidate",   // hard-coded — never from req.body
    });

    res.status(201).json({
      success: true,
      token:   generateToken(user._id),
      user:    safeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ─── loginUser ────────────────────────────────────────────────────
   Returns the user's normalised role so the frontend can redirect
   to the correct dashboard. Legacy "user" roles become "candidate". */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Optionally persist the normalised role back to the DB so the
    // document is updated silently on first login after migration.
    // This is a one-time, zero-downtime migration per user.
    if (user.role === "user") {
      await User.findByIdAndUpdate(user._id, { role: "candidate" });
    }

    res.status(200).json({
      success: true,
      token:   generateToken(user._id),
      user:    safeUser(user),   // normalised — "user" → "candidate"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ─── getProfile ────────────────────────────────────────────────── */
const getProfile = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: safeUser(req.user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { registerUser, loginUser, getProfile };
