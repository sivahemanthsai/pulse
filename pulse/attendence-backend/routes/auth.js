const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const store = require("../services/store");
const { JWT_SECRET, requireAuth } = require("../middleware/auth");

const router = express.Router();

function sanitizeUser(user, role) {
  return {
    id: user.id,
    role,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    id_number: user.id_number || null,
    faculty_code: user.faculty_code || null,
    department: user.department || "Computer Science",
    semester: user.semester || "Semester 5",
    batch: user.batch || "2021 - 2025",
    mentor_name: user.mentor_name || "",
    advisor_name: user.advisor_name || "",
    designation: user.designation || null,
    cabin: user.cabin || "",
    notification_prefs: user.notification_prefs || null,
  };
}

// Signup (Faculty or Student) — returns JWT + profile for immediate login
router.post("/signup/:role", async (req, res) => {
  const { name, email, password, id_number, department, semester, designation } = req.body;
  const { role } = req.params;

  if (!["faculty", "student"].includes(role)) {
    return res.status(400).json({ error: "Invalid role specified." });
  }
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }
  if (role === "student" && !id_number?.trim()) {
    return res.status(400).json({ error: "Student ID number is required." });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const created = await store.createUser(role, {
      name: name.trim(),
      email: email.trim(),
      password: hashed,
      id_number: id_number ? id_number.trim() : null,
      department,
      semester,
      designation,
    });
    const token = jwt.sign({ id: created.id, role }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({
      message: `${role === "faculty" ? "Faculty" : "Student"} registered successfully`,
      token,
      id: created.id,
      role,
      user: sanitizeUser(created, role),
    });
  } catch (err) {
    res.status(400).json({ error: err.message || "Signup failed" });
  }
});

// Login (Faculty or Student)
router.post("/login/:role", async (req, res) => {
  const { email, password } = req.body;
  const { role } = req.params;

  if (!["faculty", "student"].includes(role)) {
    return res.status(400).json({ error: "Invalid role specified." });
  }
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const user = await store.findUserByEmail(role, email);
    if (!user) {
      return res.status(401).json({ error: "No account found with this email for the selected role." });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    const token = jwt.sign({ id: user.id, role }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, role, id: user.id, user: sanitizeUser(user, role) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Login failed" });
  }
});

// One-click Demo Login (Public, creates a real signed token for demo student/faculty)
router.post("/demo/:role", async (req, res) => {
  const { role } = req.params;
  if (!["faculty", "student"].includes(role)) {
    return res.status(400).json({ error: "Invalid role specified." });
  }

  const demoEmail =
    role === "faculty" ? "faculty@pulsetask.edu" : "student@pulsetask.edu";
  try {
    const user = await store.findUserByEmail(role, demoEmail);
    if (!user) return res.status(404).json({ error: "Demo account not found in database." });
    const token = jwt.sign({ id: user.id, role }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, role, id: user.id, user: sanitizeUser(user, role) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Current authenticated user
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await store.findUserById(req.user.role, req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(sanitizeUser(user, req.user.role));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Profile read/update (strictly own profile)
router.get("/profile/:role/:id", requireAuth, async (req, res) => {
  if (req.user.role !== req.params.role || Number(req.user.id) !== Number(req.params.id)) {
    return res.status(403).json({ error: "You can only view your own profile." });
  }
  try {
    const user = await store.findUserById(req.params.role, req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(sanitizeUser(user, req.params.role));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/profile/:role/:id", requireAuth, async (req, res) => {
  if (req.user.role !== req.params.role || Number(req.user.id) !== Number(req.params.id)) {
    return res.status(403).json({ error: "You can only update your own profile." });
  }
  try {
    const updated = await store.updateUserProfile(req.params.role, req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "User not found" });
    res.json({
      message: "Profile saved successfully",
      user: sanitizeUser(updated, req.params.role),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
