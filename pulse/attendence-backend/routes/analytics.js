const express = require("express");
const store = require("../services/store");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Faculty Analytics Overview (Faculty Only)
router.get("/faculty", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const data = await store.getFacultyAnalytics();
    res.json(data);
  } catch (err) {
    console.error("Faculty analytics failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Student Personal Analytics (Student sees own only; Faculty can inspect any student)
router.get("/student/:student_id", requireAuth, async (req, res) => {
  if (
    req.user.role === "student" &&
    Number(req.params.student_id) !== Number(req.user.id)
  ) {
    return res.status(403).json({ error: "Access denied." });
  }
  try {
    const data = await store.getStudentAnalytics(req.params.student_id);
    res.json(data);
  } catch (err) {
    console.error("Student analytics failed:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
