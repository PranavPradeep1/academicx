// routes/auth.js
// Handles login for both students and faculty against the seeded SQLite tables.

const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../db/database");

const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: "username, password and role are required." });
  }

  if (!["student", "faculty"].includes(role)) {
    return res.status(400).json({ error: "role must be 'student' or 'faculty'." });
  }

  const table = role === "student" ? "students" : "faculty";
  const user = db.prepare(`SELECT * FROM ${table} WHERE username = ?`).get(username);

  // NOTE: plain-text password comparison - fine for this demo/prototype only.
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const payload = {
    id: user.id,
    username: user.username,
    name: user.name,
    role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "12h" });

  res.json({ token, user: payload });
});

module.exports = router;
