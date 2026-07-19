// routes/student.js
// Read-only endpoints for the logged-in student's own dashboard data.

const express = require("express");
const db = require("../db/database");
const { verifyToken, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(verifyToken, requireRole("student"));

// GET /api/student/profile
router.get("/profile", (req, res) => {
  const student = db
    .prepare("SELECT id, username, name, roll_no, department, semester FROM students WHERE id = ?")
    .get(req.user.id);
  res.json(student);
});

// GET /api/student/attendance
router.get("/attendance", (req, res) => {
  const rows = db
    .prepare("SELECT subject, classes_held, classes_attended FROM attendance WHERE student_id = ?")
    .all(req.user.id);

  const withPercentage = rows.map((r) => ({
    ...r,
    percentage: r.classes_held > 0 ? Math.round((r.classes_attended / r.classes_held) * 1000) / 10 : 0,
  }));

  const totalHeld = rows.reduce((sum, r) => sum + r.classes_held, 0);
  const totalAttended = rows.reduce((sum, r) => sum + r.classes_attended, 0);
  const overallPercentage = totalHeld > 0 ? Math.round((totalAttended / totalHeld) * 1000) / 10 : 0;

  res.json({ overallPercentage, subjects: withPercentage });
});

// GET /api/student/assignments
router.get("/assignments", (req, res) => {
  const rows = db
    .prepare("SELECT id, subject, title, status, due_date, grade FROM assignments WHERE student_id = ? ORDER BY due_date")
    .all(req.user.id);
  res.json(rows);
});

// GET /api/student/exams  -> both series and main exam marks
router.get("/exams", (req, res) => {
  const series = db
    .prepare("SELECT subject, marks, max_marks FROM series_exam WHERE student_id = ?")
    .all(req.user.id);
  const main = db
    .prepare("SELECT subject, marks, max_marks FROM main_exam WHERE student_id = ?")
    .all(req.user.id);
  res.json({ series, main });
});

module.exports = router;
