const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const store = require("./services/store");
const { getLastDbError } = require("./db");
const { requireAuth, requireRole } = require("./middleware/auth");
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");
const submissionsRoutes = require("./routes/submissions");
const attendanceRoutes = require("./routes/attendance");
const analyticsRoutes = require("./routes/analytics");
const aiRoutes = require("./routes/ai");

dotenv.config();
dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "6mb" }));
app.use(express.urlencoded({ extended: true, limit: "6mb" }));
app.use("/uploads", express.static(path.join(__dirname, process.env.UPLOADS_DIR || "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/submissions", submissionsRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai", aiRoutes);

app.get("/api/subjects", requireAuth, async (req, res) => {
  try {
    res.json(await store.listSubjects());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/subjects", requireAuth, requireRole("faculty"), async (req, res) => {
  const { code, name, class_name, semester } = req.body;
  if (!code?.trim() || !name?.trim()) {
    return res.status(400).json({ error: "Subject code and name are required." });
  }
  try {
    const created = await store.createSubject({
      code: code.trim(),
      name: name.trim(),
      class_name,
      semester,
      faculty_id: req.user.id,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/demo-request", async (req, res) => {
  const { full_name, campus_email, institution, role } = req.body;
  if (!full_name?.trim() || !campus_email?.trim()) {
    return res.status(400).json({ error: "Name and campus email are required." });
  }
  try {
    await store.saveDemoRequest({
      full_name: full_name.trim(),
      campus_email: campus_email.trim(),
      institution: institution || "",
      role: role || "student",
    });
    res.json({ message: "Request submitted! You can launch a live demo or sign up below." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/health", async (req, res) => {
  const mode = await store.getMode();
  const dbError = mode === "demo" ? getLastDbError() : null;
  res.json({
    ok: true,
    service: "PulseTask AI Backend",
    dataMode: mode,
    ...(dbError ? { dbError } : {}),
    aiProvider: process.env.GROQ_API_KEY
      ? "groq-llama-free"
      : process.env.GEMINI_API_KEY
      ? "google-gemini-free"
      : "pulsetask-smart-ai",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) =>
  res.json({ status: "ok", message: "PulseTask AI Backend is running" })
);

module.exports = app;
