const mongoose = require("mongoose");

// ─── Valid roles ───────────────────────────────────────────────────
// "candidate"  – every new signup (default, always)
// "user"       – legacy role from old system → treated as "candidate"
// "recruiter"  – manually set by project owner in DB
// "admin"      – manually set by project owner in DB
// "ceo"        – manually set by project owner in DB
//
// "user" is kept in the enum so existing MongoDB documents are still
// valid and do NOT trigger a Mongoose validation error on read/save.
// The authController normalises "user" → "candidate" at login time.
//
// To promote a user: open MongoDB Atlas or Compass and run:
//   db.users.updateOne({ email: "someone@co.com" }, { $set: { role: "admin" } })

const VALID_ROLES = ["user", "candidate", "recruiter", "admin", "ceo"];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
    },

    // Role is ALWAYS set server-side.
    // register endpoint hard-codes "candidate".
    // "user" is the legacy value — treated as "candidate" everywhere.
    // Only a direct DB edit can assign recruiter / admin / ceo.
    role: {
      type: String,
      enum: VALID_ROLES,
      default: "candidate",
    },
  },
  { timestamps: true }
);

// Expose the valid roles list so middleware can import it
userSchema.statics.VALID_ROLES = VALID_ROLES;

module.exports = mongoose.model("User", userSchema);
