const express = require("express");
const store = require("../services/store");
const { requireAuth, requireRole } = require("../middleware/auth");
const {
  analyzeSubmission,
  generateTaskDraft,
  generateChatResponse,
  generateAnalyticsInsights,
} = require("../services/aiEngine");

const router = express.Router();

// Context-aware AI Chatbot (full live DB context + conversation history)
router.post("/chat", requireAuth, async (req, res) => {
  try {
    const { message, history = [], customProvider = "", customApiKey = "" } = req.body;
    const role = req.user.role;
    const userId = req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message is required." });
    }

    const user = await store.findUserById(role, userId);
    let context = {};
    if (role === "faculty") {
      const [analytics, submissions] = await Promise.all([
        store.getFacultyAnalytics(),
        store.listSubmissions(),
      ]);
      context = {
        ...analytics.summary,
        atRiskStudents: analytics.atRiskStudents,
        studentMatrix: analytics.studentMatrix,
        taskBreakdown: analytics.taskBreakdown,
        subjectPerformance: analytics.subjectPerformance,
        submissions: submissions.slice(0, 20).map((s) => ({
          id: s.id,
          student_id: s.student_id,
          student_name: s.student_name,
          task_title: s.task_title,
          status: s.status,
          is_late: s.is_late,
          ai_score: s.ai_score,
          similarity_score: s.similarity_score,
          faculty_score: s.faculty_score,
        })),
      };
    } else {
      const [analytics, allTasks, submissions] = await Promise.all([
        store.getStudentAnalytics(userId),
        store.listTasks({ role: "student", studentId: userId }),
        store.listSubmissions({ studentId: userId }),
      ]);
      context = {
        ...analytics,
        allTasks: allTasks.map((t) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          category: t.category,
          priority: t.priority,
          rubric: t.rubric,
          due_date: t.due_date,
          submitted: t.submitted,
        })),
        submissions: submissions.map((s) => ({
          task_title: s.task_title,
          status: s.status,
          ai_score: s.ai_score,
          faculty_score: s.faculty_score,
          max_score: s.max_score,
          faculty_remark: s.faculty_remark,
        })),
      };
    }

    const result = await generateChatResponse({
      message: message.trim(),
      history,
      role,
      userName: user?.name || (role === "faculty" ? "Faculty" : "Student"),
      context,
      customProvider,
      customApiKey,
    });

    res.json(result);
  } catch (err) {
    console.error("AI chat failed:", err);
    res.status(500).json({ error: "AI assistant temporarily unavailable." });
  }
});

// AI Task & Rubric Generator (Faculty Only — async with Cloud LLM + dynamic local generator)
router.post("/generate-task", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const { topic, category, priority, customProvider = "", customApiKey = "" } = req.body;
    const draft = await generateTaskDraft({
      topic,
      category,
      priority,
      customProvider,
      customApiKey,
    });
    res.json(draft);
  } catch (err) {
    console.error("AI task draft failed:", err);
    res.status(500).json({ error: "Failed to generate task draft." });
  }
});

// Live AI Analytics Insights for Faculty Analytics Page
router.post("/analytics-insights", requireAuth, requireRole("faculty"), async (req, res) => {
  try {
    const { customProvider = "", customApiKey = "" } = req.body || {};
    const facultyAnalytics = await store.getFacultyAnalytics();
    const result = await generateAnalyticsInsights({
      facultyAnalytics,
      customProvider,
      customApiKey,
    });
    res.json(result);
  } catch (err) {
    console.error("AI analytics insights failed:", err);
    res.status(500).json({ error: "Failed to generate AI analytics insights." });
  }
});

// AI Pre-Submit Coach / Draft Analyzer
router.post("/analyze-draft", requireAuth, async (req, res) => {
  try {
    const { taskId, content, fileName } = req.body;
    const detail = taskId ? await store.getTaskDetail(taskId, "faculty", 0) : null;
    const peerContents = (detail?.submissions || [])
      .map((s) => s.content)
      .filter(Boolean);

    const analysis = analyzeSubmission({
      task: detail?.task || { title: "Task", description: "" },
      content: content || "",
      fileName: fileName || "",
      peerContents,
    });

    res.json(analysis);
  } catch (err) {
    console.error("AI draft analysis failed:", err);
    res.status(500).json({ error: "Failed to analyze draft." });
  }
});

module.exports = router;
