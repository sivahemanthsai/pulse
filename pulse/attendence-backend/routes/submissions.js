const express = require("express");
const multer = require("multer");
const store = require("../services/store");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// List submissions (Students only see their own; Faculty sees all)
router.get("/", requireAuth, async (req, res) => {
  try {
    const studentId = req.user.role === "student" ? req.user.id : null;
    const rows = await store.listSubmissions({ studentId });
    res.json(rows);
  } catch (err) {
    console.error("List submissions failed:", err);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

// Submit Task (Student Only, uses authenticated student ID)
router.post(
  "/:task_id/submit",
  requireAuth,
  requireRole("student"),
  upload.single("file"),
  async (req, res) => {
    try {
      const { task_id } = req.params;
      const { content } = req.body;
      const studentId = req.user.id;

      if (!content?.trim() && !req.file) {
        return res
          .status(400)
          .json({ error: "Please provide notes/solution or attach a file." });
      }

      const result = await store.submitTask({
        taskId: task_id,
        studentId,
        content: content?.trim() || "",
        file: req.file || null,
      });

      res.json({
        message: result.isLate
          ? "Task submitted (marked Late) & AI evaluated!"
          : "Task submitted & Attendance marked Present!",
        submissionId: result.id,
        ai: result.ai,
        isLate: result.isLate,
      });
    } catch (err) {
      console.error("Submission failed:", err);
      res.status(400).json({ error: err.message || "Failed to submit task" });
    }
  }
);

// Faculty grade / add remark (Faculty Only)
router.put(
  "/:submission_id/grade",
  requireAuth,
  requireRole("faculty"),
  async (req, res) => {
    try {
      const { faculty_score, faculty_remark } = req.body;
      const ok = await store.gradeSubmission(req.params.submission_id, {
        faculty_score,
        faculty_remark,
      });
      if (!ok) return res.status(404).json({ error: "Submission not found" });
      res.json({ message: "Grade saved successfully" });
    } catch (err) {
      console.error("Grade failed:", err);
      res.status(500).json({ error: "Failed to save grade" });
    }
  }
);

// Download submitted file (Faculty or owning Student)
router.get("/:submission_id/file", requireAuth, async (req, res) => {
  try {
    const file = await store.getSubmissionFile(req.params.submission_id, req.user);
    if (!file) return res.status(404).json({ error: "Attachment not available." });
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(file.fileName)}"`
    );
    res.setHeader("Content-Type", file.mime);
    res.send(file.buffer);
  } catch (err) {
    if (err.message === "FORBIDDEN") {
      return res.status(403).json({ error: "Access denied." });
    }
    console.error("File download failed:", err);
    res.status(500).json({ error: "Failed to download file" });
  }
});

module.exports = router;
