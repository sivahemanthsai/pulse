const express = require("express");
const xlsx = require("xlsx");
const store = require("../services/store");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Daily/Subject Session Attendance Register (Faculty Only)
router.get("/session", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const subjectId = req.query.subject_id || 1;
    const sessionDate = req.query.date || new Date().toISOString().slice(0, 10);
    const rows = await store.getSessionAttendance({ subjectId, sessionDate });
    res.json(rows);
  } catch (err) {
    console.error("Session attendance failed:", err);
    res.status(500).json({ error: err.message });
  }
});

router.post("/session", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const { subject_id, session_date, student_id, status } = req.body;
    if (!student_id || !["Present", "Absent", "Late", "Excused"].includes(status)) {
      return res.status(400).json({ error: "Valid student_id and status required." });
    }
    await store.saveSessionAttendance({
      subjectId: subject_id || 1,
      sessionDate: session_date || new Date().toISOString().slice(0, 10),
      studentId: student_id,
      status,
      markedBy: req.user.id,
    });
    res.json({ message: `Session attendance marked ${status}` });
  } catch (err) {
    console.error("Save session attendance failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Full Class Attendance Matrix Excel Export (Faculty Only)
router.get("/export/all", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const analytics = await store.getFacultyAnalytics();
    const rows = analytics.studentMatrix.map((s) => ({
      ID_Number: s.id_number,
      Name: s.name,
      Email: s.email,
      Department: s.department,
      Attended_Tasks: s.submittedCount,
      Total_Tasks: s.totalTasks,
      On_Time: s.onTimeCount,
      Late: s.lateCount,
      Attendance_Percent: `${s.attendancePercentage}%`,
      Avg_AI_Score: s.avgAiScore ?? "-",
      Risk_Tier: s.riskLevel,
    }));

    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(rows), "Class_Attendance_Matrix");

    const subRows = (analytics.subjectPerformance || []).map((sb) => ({
      Code: sb.code,
      Subject: sb.name,
      Students: sb.studentsCount,
      Attendance_Rate: `${sb.attendanceRate}%`,
      Submissions: sb.submittedCount,
      Avg_Marks: sb.avgMarks,
      Status: sb.status,
    }));
    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(subRows), "Subject_Performance");

    const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=pulsetask_class_attendance_report.xlsx"
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.send(buffer);
  } catch (err) {
    console.error("Full export failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Attendance counts + present student list for a task
router.get("/:task_id", requireAuth, async (req, res) => {
  try {
    const data = await store.getTaskAttendance(req.params.task_id);
    res.json(data);
  } catch (err) {
    console.error("Attendance count failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Manual attendance override by faculty (Faculty Only)
router.put("/:task_id/mark", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const { student_id, status, remarks } = req.body;
    if (!student_id || !["Present", "Late", "Excused", "Absent"].includes(status)) {
      return res.status(400).json({ error: "Valid student_id and status required." });
    }
    await store.markAttendanceStatus({
      taskId: req.params.task_id,
      studentId: student_id,
      status,
      markedBy: req.user.id,
      remarks,
    });
    res.json({ message: `Attendance updated to ${status}` });
  } catch (err) {
    console.error("Manual mark failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Export Attendance for a Single Task (Faculty Only)
router.get("/:task_id/export", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const { task_id } = req.params;
    const rows = await store.getAttendanceExportRows(task_id);

    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(rows), "Attendance");

    const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Disposition", `attachment; filename=attendance_task_${task_id}.xlsx`);
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.send(buffer);
  } catch (err) {
    console.error("Export failed:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
