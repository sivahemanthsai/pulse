const express = require("express");
const store = require("../services/store");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// Create Task (Faculty Only)
router.post("/", requireAuth, requireRole("faculty"), async (req, res) => {
  const {
    title,
    description,
    subject_id,
    category,
    class_name,
    priority,
    status,
    rubric,
    max_score,
    allow_late,
    due_date,
  } = req.body;

  if (!title?.trim() || !due_date) {
    return res.status(400).json({ error: "Title and due date are required." });
  }

  try {
    const created = await store.createTask({
      title: title.trim(),
      description: description || "",
      subject_id: subject_id || null,
      category: category || "General",
      class_name: class_name || "B.Sc CS - Sem 5",
      priority: priority || "Normal",
      status: status || "Active",
      rubric: rubric || "",
      max_score: max_score || 20,
      allow_late: allow_late !== undefined ? allow_late : true,
      posted_by: req.user.id,
      due_date,
    });
    res.status(201).json({ message: "Task created", task: created });
  } catch (err) {
    console.error("Create task failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get All Tasks (uses authenticated user's role & ID)
router.get("/", requireAuth, async (req, res) => {
  try {
    const studentId = req.user.role === "student" ? req.user.id : null;
    const tasks = await store.listTasks({ role: req.user.role, studentId });
    res.json(tasks);
  } catch (err) {
    console.error("Get tasks failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get Task Details (role derived strictly from JWT)
router.get("/:id", requireAuth, async (req, res) => {
  const taskId = req.params.id;
  const role = req.user.role;
  const studentId = role === "student" ? req.user.id : 0;

  try {
    const detail = await store.getTaskDetail(taskId, role, studentId);
    if (!detail) return res.status(404).json({ error: "Task not found" });
    if (role === "student" && detail.task.status === "Draft") {
      return res.status(403).json({ error: "This task is not published yet." });
    }
    res.json(detail);
  } catch (err) {
    console.error("Get task details failed:", err);
    res.status(500).json({ error: "Failed to fetch task details" });
  }
});

// Update Task (Faculty Only)
router.put("/:id", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const ok = await store.updateTask(req.params.id, req.body);
    if (!ok) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task updated successfully" });
  } catch (err) {
    console.error("Update task failed:", err);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// Attendance counts shortcut
router.get("/:id/attendance", requireAuth, async (req, res) => {
  try {
    const data = await store.getTaskAttendance(req.params.id);
    res.json(data);
  } catch (err) {
    console.error("Attendance counts failed:", err);
    res.status(500).json({ error: "Failed to fetch attendance" });
  }
});

// Delete Task (Faculty Only)
router.delete("/:id", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const ok = await store.deleteTask(req.params.id);
    if (!ok) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    console.error("Delete task failed:", err);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

module.exports = router;
