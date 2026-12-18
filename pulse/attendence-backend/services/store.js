const fs = require("fs");
const os = require("os");
const path = require("path");
const { getDb } = require("../db");
const { analyzeSubmission } = require("./aiEngine");

const DEMO_PASSWORD_HASH =
  "$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m"; // "demo123"
const DEMO_STORE_PATH = path.join(os.tmpdir(), "pulsetask-demo-store-v4.json");

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function createInitialDemoState() {
  const faculty = [
    {
      id: 1,
      faculty_code: "FAC-0112",
      name: "Dr. Meera Nair",
      email: "faculty@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      designation: "Assistant Professor",
      cabin: "Block B - 204",
      notification_prefs: {
        submissionReminders: true,
        lateAlerts: true,
        weeklyDigest: true,
      },
    },
    {
      id: 2,
      faculty_code: "FAC-0118",
      name: "Prof. Arjun Rao",
      email: "arjun@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      designation: "Associate Professor",
      cabin: "Block B - 210",
      notification_prefs: {
        submissionReminders: true,
        lateAlerts: true,
        weeklyDigest: false,
      },
    },
    {
      id: 3,
      faculty_code: "FAC-0124",
      name: "Dr. Kavitha Iyer",
      email: "kavitha@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      designation: "Professor",
      cabin: "Block A - 108",
      notification_prefs: {
        submissionReminders: true,
        lateAlerts: false,
        weeklyDigest: true,
      },
    },
  ];

  const students = [
    {
      id: 1,
      id_number: "CS21-041",
      name: "Aarav Sharma",
      email: "student@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      semester: "Semester 5",
      batch: "2021 - 2025",
      mentor_name: "Dr. Meera Nair",
      advisor_name: "Prof. Arjun Rao",
      notification_prefs: {
        deadlineReminders: true,
        attendanceWarnings: true,
        aiStudySuggestions: true,
        emailDigest: false,
      },
    },
    {
      id: 2,
      id_number: "CS21-042",
      name: "Diya Menon",
      email: "diya@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      semester: "Semester 5",
      batch: "2021 - 2025",
      mentor_name: "Dr. Meera Nair",
      advisor_name: "Prof. Arjun Rao",
    },
    {
      id: 3,
      id_number: "CS21-043",
      name: "Rohan Verma",
      email: "rohan@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      semester: "Semester 5",
      batch: "2021 - 2025",
      mentor_name: "Dr. Meera Nair",
      advisor_name: "Prof. Arjun Rao",
    },
    {
      id: 4,
      id_number: "CS21-044",
      name: "Ananya Pillai",
      email: "ananya@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      semester: "Semester 5",
      batch: "2021 - 2025",
      mentor_name: "Dr. Meera Nair",
      advisor_name: "Prof. Arjun Rao",
    },
    {
      id: 5,
      id_number: "CS21-045",
      name: "Kabir Singh",
      email: "kabir@pulsetask.edu",
      password: DEMO_PASSWORD_HASH,
      phone: "",
      department: "Computer Science",
      semester: "Semester 5",
      batch: "2021 - 2025",
      mentor_name: "Dr. Meera Nair",
      advisor_name: "Prof. Arjun Rao",
    },
  ];

  const subjects = [
    { id: 1, code: "CS501", name: "Database Systems", class_name: "B.Sc CS - Sem 5", semester: "Semester 5", faculty_id: 1 },
    { id: 2, code: "CS502", name: "Full Stack Development", class_name: "B.Sc CS - Sem 5", semester: "Semester 5", faculty_id: 2 },
    { id: 3, code: "CS503", name: "Operating Systems", class_name: "B.Sc CS - Sem 5", semester: "Semester 5", faculty_id: 1 },
    { id: 4, code: "CS504", name: "Software Engineering", class_name: "B.Sc CS - Sem 5", semester: "Semester 5", faculty_id: 3 },
    { id: 5, code: "CS505", name: "Computer Networks", class_name: "B.Sc CS - Sem 5", semester: "Semester 5", faculty_id: 3 },
  ];

  const tasks = [
    {
      id: 1,
      title: "Computer Networks Subnetting Worksheet",
      description: "Solve CIDR subnetting exercises and document ARP resolution steps across two LAN segments.",
      subject_id: 5,
      category: "Computer Networks",
      class_name: "B.Sc CS - Sem 5",
      priority: "Normal",
      status: "Closed",
      rubric: "Subnet Calculations (60%), Protocol Flow (40%)",
      max_score: 20,
      allow_late: true,
      posted_by: 3,
      due_date: daysFromNow(-6),
      created_at: daysFromNow(-10),
    },
    {
      id: 2,
      title: "Python Data Handling Assignment",
      description: "Clean and aggregate student attendance CSV records and summarize key anomalies.",
      subject_id: 2,
      category: "Full Stack Development",
      class_name: "B.Sc CS - Sem 5",
      priority: "Normal",
      status: "Closed",
      rubric: "Data Cleaning (40%), Aggregation Logic (40%), Summary (20%)",
      max_score: 20,
      allow_late: true,
      posted_by: 2,
      due_date: daysFromNow(-4),
      created_at: daysFromNow(-9),
    },
    {
      id: 3,
      title: "Operating Systems Process Scheduling",
      description: "Simulate FCFS, SJF, and Round Robin scheduling on 5 processes and compare waiting & turnaround times.",
      subject_id: 3,
      category: "Operating Systems",
      class_name: "B.Sc CS - Sem 5",
      priority: "High",
      status: "Active",
      rubric: "Algorithm Accuracy (50%), Gantt Chart (30%), Complexity Notes (20%)",
      max_score: 20,
      allow_late: true,
      posted_by: 1,
      due_date: daysFromNow(2),
      created_at: daysFromNow(-3),
    },
    {
      id: 4,
      title: "DBMS Normalization Case Study",
      description: "Design an ER model for a university database and normalize schemas up to 3NF/BCNF.",
      subject_id: 1,
      category: "Database Systems",
      class_name: "B.Sc CS - Sem 5",
      priority: "High",
      status: "Active",
      rubric: "ER Modeling (35%), 3NF/BCNF Proof (40%), SQL DDL (25%)",
      max_score: 20,
      allow_late: true,
      posted_by: 1,
      due_date: daysFromNow(5),
      created_at: daysFromNow(-2),
    },
  ];

  const submissions = [
    {
      id: 1,
      student_id: 1,
      task_id: 1,
      content: "Completed CIDR subnet masks for all 5 blocks and diagrammed ARP broadcast/reply frames.",
      file_name: "subnetting-worksheet.pdf",
      submission_time: daysFromNow(-7),
      is_late: false,
      status: "Reviewed",
      ai_score: 94,
      ai_feedback: "Accurate subnet masks and clear ARP frame breakdown.",
      similarity_score: 8,
      faculty_score: 19,
      faculty_remark: "Excellent CIDR derivations.",
    },
    {
      id: 2,
      student_id: 1,
      task_id: 2,
      content: "Processed attendance dataset in Python, removed duplicates, and computed subject percentages.",
      file_name: "attendance-analysis.py",
      submission_time: daysFromNow(-5),
      is_late: false,
      status: "Reviewed",
      ai_score: 91,
      ai_feedback: "Clean aggregation logic and edge-case checks.",
      similarity_score: 10,
      faculty_score: 18,
      faculty_remark: "Well documented script.",
    },
    {
      id: 3,
      student_id: 2,
      task_id: 1,
      content: "Solved subnet blocks with binary masks and documented ARP flow.",
      file_name: "diya-subnets.pdf",
      submission_time: daysFromNow(-6),
      is_late: false,
      status: "Reviewed",
      ai_score: 89,
      ai_feedback: "Clear calculations and protocol steps.",
      similarity_score: 11,
      faculty_score: 17,
      faculty_remark: "Good work.",
    },
    {
      id: 4,
      student_id: 3,
      task_id: 2,
      content: "Submitted attendance aggregation script after deadline.",
      file_name: "rohan-data.py",
      submission_time: daysFromNow(-3),
      is_late: true,
      status: "Late",
      ai_score: 74,
      ai_feedback: "Good core logic; late upload.",
      similarity_score: 14,
      faculty_score: null,
      faculty_remark: null,
    },
  ];

  const attendance = [
    { id: 1, task_id: 1, subject_id: 5, session_date: daysFromNow(-6).slice(0, 10), student_id: 1, status: "Present", marked_by: 3, remarks: "Auto-marked via submission", marked_at: daysFromNow(-7) },
    { id: 2, task_id: 2, subject_id: 2, session_date: daysFromNow(-4).slice(0, 10), student_id: 1, status: "Present", marked_by: 2, remarks: "Auto-marked via submission", marked_at: daysFromNow(-5) },
    { id: 3, task_id: 1, subject_id: 5, session_date: daysFromNow(-6).slice(0, 10), student_id: 2, status: "Present", marked_by: 3, remarks: "Auto-marked via submission", marked_at: daysFromNow(-6) },
    { id: 4, task_id: 2, subject_id: 2, session_date: daysFromNow(-4).slice(0, 10), student_id: 3, status: "Late", marked_by: 2, remarks: "Submitted past due date", marked_at: daysFromNow(-3) },
    { id: 5, task_id: null, subject_id: 1, session_date: todayStr(), student_id: 1, status: "Present", marked_by: 1, remarks: "Session roll-call", marked_at: new Date().toISOString() },
    { id: 6, task_id: null, subject_id: 1, session_date: todayStr(), student_id: 2, status: "Present", marked_by: 1, remarks: "Session roll-call", marked_at: new Date().toISOString() },
    { id: 7, task_id: null, subject_id: 1, session_date: todayStr(), student_id: 3, status: "Absent", marked_by: 1, remarks: "Session roll-call", marked_at: new Date().toISOString() },
    { id: 8, task_id: null, subject_id: 1, session_date: todayStr(), student_id: 4, status: "Present", marked_by: 1, remarks: "Session roll-call", marked_at: new Date().toISOString() },
    { id: 9, task_id: null, subject_id: 1, session_date: todayStr(), student_id: 5, status: "Late", marked_by: 1, remarks: "Session roll-call", marked_at: new Date().toISOString() },
  ];

  return { faculty, students, subjects, tasks, submissions, attendance, demoRequests: [] };
}

let memoryDemoState = null;

function loadDemoState() {
  if (memoryDemoState) return memoryDemoState;
  try {
    if (fs.existsSync(DEMO_STORE_PATH)) {
      memoryDemoState = JSON.parse(fs.readFileSync(DEMO_STORE_PATH, "utf8"));
      return memoryDemoState;
    }
  } catch {}
  memoryDemoState = createInitialDemoState();
  saveDemoState(memoryDemoState);
  return memoryDemoState;
}

function saveDemoState(state) {
  memoryDemoState = state;
  try {
    fs.writeFileSync(DEMO_STORE_PATH, JSON.stringify(state), "utf8");
  } catch {}
}

function nextId(arr) {
  return arr.length ? Math.max(...arr.map((x) => Number(x.id) || 0)) + 1 : 1;
}

function getRiskTier(pct) {
  if (pct >= 85) return "Safe";
  if (pct >= 75) return "Watch";
  return "At Risk";
}

function isAttendedStatus(status) {
  return status === "Present" || status === "Late" || status === "Excused";
}

async function getMode() {
  const db = await getDb();
  return db ? db.dialect : "demo";
}

// ---------------- AUTH & PROFILE ----------------
async function findUserByEmail(role, email) {
  const db = await getDb();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (db) {
    const table = role === "faculty" ? "faculty" : "student";
    const rows = await db.query(`SELECT * FROM ${table} WHERE LOWER(email) = ?`, [cleanEmail]);
    return rows[0] || null;
  }
  const state = loadDemoState();
  const list = role === "faculty" ? state.faculty : state.students;
  return list.find((u) => u.email.toLowerCase() === cleanEmail) || null;
}

async function findUserById(role, id) {
  const db = await getDb();
  if (db) {
    const table = role === "faculty" ? "faculty" : "student";
    const rows = await db.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
    return rows[0] || null;
  }
  const state = loadDemoState();
  const list = role === "faculty" ? state.faculty : state.students;
  return list.find((u) => Number(u.id) === Number(id)) || null;
}

async function updateUserProfile(role, id, payload) {
  const db = await getDb();
  if (db) {
    const sets = [];
    const params = [];
    const allowed =
      role === "faculty"
        ? ["name", "phone", "department", "cabin"]
        : ["name", "phone", "department", "semester"];

    for (const field of allowed) {
      if (payload[field] !== undefined) {
        sets.push(`${field} = ?`);
        params.push(payload[field]);
      }
    }
    if (payload.notification_prefs) {
      sets.push(
        db.dialect === "postgres"
          ? "notification_prefs = ?::jsonb"
          : "notification_prefs = ?"
      );
      params.push(JSON.stringify(payload.notification_prefs));
    }
    if (sets.length) {
      params.push(id);
      const table = role === "faculty" ? "faculty" : "student";
      await db.execute(`UPDATE ${table} SET ${sets.join(", ")} WHERE id = ?`, params);
    }
    return findUserById(role, id);
  }

  const state = loadDemoState();
  const list = role === "faculty" ? state.faculty : state.students;
  const idx = list.findIndex((u) => Number(u.id) === Number(id));
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...payload, id: list[idx].id };
  saveDemoState(state);
  return list[idx];
}

async function createUser(role, payload) {
  const db = await getDb();
  const { name, email, password, id_number, department, semester, designation } = payload;
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (db) {
    const existing = await findUserByEmail(role, cleanEmail);
    if (existing) {
      throw new Error(`An account with email ${cleanEmail} already exists.`);
    }

    if (role === "faculty") {
      const code = `FAC-${Math.floor(1000 + Math.random() * 9000)}`;
      const res = await db.insert(
        "INSERT INTO faculty (faculty_code, name, email, password, department, designation) VALUES (?, ?, ?, ?, ?, ?)",
        [code, name, cleanEmail, password, department || "Computer Science", designation || "Assistant Professor"]
      );
      return findUserById("faculty", res.insertId);
    }

    const dupId = await db.query("SELECT id FROM student WHERE LOWER(id_number) = ?", [
      String(id_number || "").trim().toLowerCase(),
    ]);
    if (dupId.length) {
      throw new Error(`Student ID ${id_number} is already registered.`);
    }

    const res = await db.insert(
      "INSERT INTO student (id_number, name, email, password, department, semester) VALUES (?, ?, ?, ?, ?, ?)",
      [id_number, name, cleanEmail, password, department || "Computer Science", semester || "Semester 5"]
    );
    return findUserById("student", res.insertId);
  }

  const state = loadDemoState();
  if (role === "faculty") {
    if (state.faculty.some((f) => f.email.toLowerCase() === cleanEmail)) {
      throw new Error("A faculty account with this email already exists.");
    }
    const user = {
      id: nextId(state.faculty),
      faculty_code: `FAC-${100 + state.faculty.length + 1}`,
      name,
      email: cleanEmail,
      password,
      phone: "",
      department: department || "Computer Science",
      designation: designation || "Assistant Professor",
      cabin: "",
      notification_prefs: { submissionReminders: true, lateAlerts: true, weeklyDigest: true },
    };
    state.faculty.push(user);
    saveDemoState(state);
    return user;
  }

  if (
    state.students.some(
      (s) =>
        s.email.toLowerCase() === cleanEmail ||
        s.id_number.toLowerCase() === String(id_number || "").toLowerCase()
    )
  ) {
    throw new Error("Student email or ID number already registered.");
  }
  const user = {
    id: nextId(state.students),
    id_number,
    name,
    email: cleanEmail,
    password,
    phone: "",
    department: department || "Computer Science",
    semester: semester || "Semester 5",
    batch: "2021 - 2025",
    mentor_name: "",
    advisor_name: "",
    notification_prefs: {
      deadlineReminders: true,
      attendanceWarnings: true,
      aiStudySuggestions: true,
      emailDigest: false,
    },
  };
  state.students.push(user);
  saveDemoState(state);
  return user;
}

async function saveDemoRequest(payload) {
  const db = await getDb();
  if (db) {
    await db.insert(
      "INSERT INTO demo_requests (full_name, campus_email, institution, role) VALUES (?, ?, ?, ?)",
      [payload.full_name, payload.campus_email, payload.institution || "", payload.role || "student"]
    );
    return true;
  }
  const state = loadDemoState();
  state.demoRequests.push({
    id: nextId(state.demoRequests),
    ...payload,
    created_at: new Date().toISOString(),
  });
  saveDemoState(state);
  return true;
}

// ---------------- SUBJECTS ----------------
async function listSubjects() {
  const db = await getDb();
  if (db) {
    return db.query(
      `SELECT sub.*, f.name AS faculty_name
       FROM subject sub
       LEFT JOIN faculty f ON sub.faculty_id = f.id
       ORDER BY sub.id ASC`
    );
  }
  const state = loadDemoState();
  return state.subjects.map((sub) => {
    const fac = state.faculty.find((f) => Number(f.id) === Number(sub.faculty_id));
    return { ...sub, faculty_name: fac?.name || "Faculty" };
  });
}

async function createSubject(payload) {
  const db = await getDb();
  const { code, name, class_name = "B.Sc CS - Sem 5", semester = "Semester 5", faculty_id = null } = payload;
  if (db) {
    const res = await db.insert(
      "INSERT INTO subject (code, name, class_name, semester, faculty_id) VALUES (?, ?, ?, ?, ?)",
      [code, name, class_name, semester, faculty_id]
    );
    return { id: res.insertId, code, name, class_name, semester, faculty_id };
  }
  const state = loadDemoState();
  const sub = { id: nextId(state.subjects), code, name, class_name, semester, faculty_id };
  state.subjects.push(sub);
  saveDemoState(state);
  return sub;
}

// ---------------- TASKS ----------------
async function listTasks({ role = "student", studentId = null } = {}) {
  const db = await getDb();
  if (db) {
    const sid = Number(studentId) || 0;
    const [totalRow] = await db.query("SELECT COUNT(*) AS total FROM student");
    const totalStudents = Number(totalRow?.total || 0);
    const statusFilter = role === "student" ? "WHERE t.status <> 'Draft'" : "";
    const tasks = await db.query(
      `SELECT t.*,
              f.name AS faculty_name,
              sub.name AS subject_name,
              (SELECT COUNT(DISTINCT sb.student_id) FROM submission sb WHERE sb.task_id = t.id) AS present_count,
              (SELECT COUNT(DISTINCT sb.student_id) FROM submission sb WHERE sb.task_id = t.id AND sb.faculty_score IS NOT NULL) AS reviewed_count,
              s.submission_time,
              s.status AS submission_status,
              s.ai_score,
              s.faculty_score,
              a.status AS attendance_status
       FROM task t
       LEFT JOIN faculty f ON t.posted_by = f.id
       LEFT JOIN subject sub ON t.subject_id = sub.id
       LEFT JOIN submission s ON t.id = s.task_id AND s.student_id = ?
       LEFT JOIN attendance a ON t.id = a.task_id AND a.student_id = ?
       ${statusFilter}
       ORDER BY t.due_date ASC`,
      [sid, sid]
    );
    return tasks.map((t) => ({
      ...t,
      present_count: Number(t.present_count || 0),
      reviewed_count: Number(t.reviewed_count || 0),
      submitted: Boolean(t.submission_time),
      total_students: totalStudents,
    }));
  }

  const state = loadDemoState();
  const sid = Number(studentId) || 0;
  const totalStudents = state.students.length;
  return [...state.tasks]
    .filter((t) => (role === "student" ? t.status !== "Draft" : true))
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .map((t) => {
      const sub = sid
        ? state.submissions.find((s) => Number(s.task_id) === Number(t.id) && Number(s.student_id) === sid)
        : null;
      const att = sid
        ? state.attendance.find((a) => Number(a.task_id) === Number(t.id) && Number(a.student_id) === sid)
        : null;
      const faculty = state.faculty.find((f) => Number(f.id) === Number(t.posted_by));
      const subject = state.subjects.find((sb) => Number(sb.id) === Number(t.subject_id));
      const presentCount = state.submissions.filter((s) => Number(s.task_id) === Number(t.id)).length;
      const reviewedCount = state.submissions.filter(
        (s) => Number(s.task_id) === Number(t.id) && s.faculty_score != null
      ).length;
      return {
        ...t,
        faculty_name: faculty?.name || "Faculty",
        subject_name: subject?.name || t.category,
        submitted: Boolean(sub),
        submission_time: sub?.submission_time || null,
        submission_status: sub?.status || null,
        ai_score: sub?.ai_score ?? null,
        faculty_score: sub?.faculty_score ?? null,
        attendance_status: att?.status || (sub ? (sub.is_late ? "Late" : "Present") : null),
        present_count: presentCount,
        reviewed_count: reviewedCount,
        total_students: totalStudents,
      };
    });
}

async function createTask(payload) {
  const db = await getDb();
  const {
    title,
    description,
    subject_id = null,
    category = "General",
    class_name = "B.Sc CS - Sem 5",
    priority = "Normal",
    status = "Active",
    rubric = "",
    max_score = 20,
    allow_late = true,
    posted_by = null,
    due_date,
  } = payload;

  if (db) {
    let resolvedSubjectId = subject_id ? Number(subject_id) : null;
    if (resolvedSubjectId) {
      const subCheck = await db.query("SELECT id FROM subject WHERE id = ? LIMIT 1", [resolvedSubjectId]);
      if (!subCheck.length) resolvedSubjectId = null;
    }
    if (!resolvedSubjectId && category) {
      const subMatch = await db.query("SELECT id FROM subject WHERE name = ? LIMIT 1", [category]);
      if (subMatch.length) resolvedSubjectId = subMatch[0].id;
    }
    let resolvedFacultyId = posted_by ? Number(posted_by) : null;
    if (resolvedFacultyId) {
      const facCheck = await db.query("SELECT id FROM faculty WHERE id = ? LIMIT 1", [resolvedFacultyId]);
      if (!facCheck.length) resolvedFacultyId = null;
    }
    const dueObj = new Date(due_date);
    if (Number.isNaN(dueObj.getTime())) {
      throw new Error("Invalid due date provided.");
    }
    const dueParam = db.dialect === "postgres" ? dueObj : dueObj.toISOString().slice(0, 19).replace("T", " ");
    const allowLateParam = db.dialect === "postgres" ? Boolean(allow_late) : allow_late ? 1 : 0;

    const res = await db.insert(
      `INSERT INTO task (title, description, subject_id, category, class_name, priority, status, rubric, max_score, allow_late, posted_by, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || "",
        resolvedSubjectId,
        category,
        class_name,
        priority,
        status,
        rubric || "",
        Number(max_score) || 20,
        allowLateParam,
        resolvedFacultyId,
        dueParam,
      ]
    );
    return { id: res.insertId, title };
  }

  const state = loadDemoState();
  const matchedSub = state.subjects.find(
    (s) => s.name === category || Number(s.id) === Number(subject_id)
  );
  const task = {
    id: nextId(state.tasks),
    title,
    description: description || "",
    subject_id: matchedSub?.id || subject_id || 1,
    category: matchedSub?.name || category,
    class_name,
    priority,
    status,
    rubric: rubric || "",
    max_score: Number(max_score) || 20,
    allow_late: Boolean(allow_late),
    posted_by: posted_by ? Number(posted_by) : 1,
    due_date: new Date(due_date).toISOString(),
    created_at: new Date().toISOString(),
  };
  state.tasks.push(task);
  saveDemoState(state);
  return task;
}

async function updateTask(id, payload) {
  const db = await getDb();
  if (db) {
    const fields = [];
    const values = [];
    for (const key of ["title", "description", "category", "class_name", "priority", "status", "rubric", "max_score", "allow_late"]) {
      if (payload[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(payload[key]);
      }
    }
    if (payload.due_date) {
      fields.push("due_date = ?");
      const dueObj = new Date(payload.due_date);
      values.push(db.dialect === "postgres" ? dueObj : dueObj.toISOString().slice(0, 19).replace("T", " "));
    }
    if (!fields.length) return false;
    values.push(id);
    const res = await db.execute(`UPDATE task SET ${fields.join(", ")} WHERE id = ?`, values);
    return res.rowCount > 0;
  }

  const state = loadDemoState();
  const idx = state.tasks.findIndex((t) => Number(t.id) === Number(id));
  if (idx === -1) return false;
  state.tasks[idx] = {
    ...state.tasks[idx],
    ...payload,
    due_date: payload.due_date ? new Date(payload.due_date).toISOString() : state.tasks[idx].due_date,
  };
  saveDemoState(state);
  return true;
}

async function deleteTask(id) {
  const db = await getDb();
  if (db) {
    await db.execute("DELETE FROM submission WHERE task_id = ?", [id]);
    await db.execute("DELETE FROM attendance WHERE task_id = ?", [id]);
    const res = await db.execute("DELETE FROM task WHERE id = ?", [id]);
    return res.rowCount > 0;
  }

  const state = loadDemoState();
  const before = state.tasks.length;
  state.tasks = state.tasks.filter((t) => Number(t.id) !== Number(id));
  state.submissions = state.submissions.filter((s) => Number(s.task_id) !== Number(id));
  state.attendance = state.attendance.filter((a) => Number(a.task_id) !== Number(id));
  saveDemoState(state);
  return state.tasks.length < before;
}

async function getTaskDetail(taskId, role = "student", studentId = 0) {
  const db = await getDb();
  if (db) {
    const taskRows = await db.query("SELECT * FROM task WHERE id = ?", [taskId]);
    if (!taskRows.length) return null;
    const task = taskRows[0];
    let submissions = [];
    let studentSubmission = null;
    let rosterAttendance = [];

    if (role === "faculty") {
      const subRows = await db.query(
        `SELECT s.*, st.id_number, st.name, st.email
         FROM submission s JOIN student st ON s.student_id = st.id
         WHERE s.task_id = ? ORDER BY s.submission_time DESC`,
        [taskId]
      );
      submissions = subRows.map((r) => ({
        ...r,
        file_download_url: r.file_name || r.file_url ? `/api/submissions/${r.id}/file` : null,
      }));
      rosterAttendance = await db.query(
        `SELECT st.id AS student_id, st.id_number, st.name, st.email,
                COALESCE(a.status, CASE WHEN s.id IS NULL THEN 'Absent' WHEN s.is_late THEN 'Late' ELSE 'Present' END) AS attendance_status,
                a.remarks, s.id AS submission_id, s.submission_time
         FROM student st
         LEFT JOIN submission s ON st.id = s.student_id AND s.task_id = ?
         LEFT JOIN attendance a ON st.id = a.student_id AND a.task_id = ?
         ORDER BY st.id_number ASC`,
        [taskId, taskId]
      );
    } else {
      const sRows = await db.query(
        "SELECT * FROM submission WHERE task_id = ? AND student_id = ?",
        [taskId, studentId]
      );
      if (sRows.length) {
        studentSubmission = {
          ...sRows[0],
          file_download_url: sRows[0].file_name || sRows[0].file_url ? `/api/submissions/${sRows[0].id}/file` : null,
        };
      }
    }
    return { task, submissions, studentSubmission, rosterAttendance };
  }

  const state = loadDemoState();
  const task = state.tasks.find((t) => Number(t.id) === Number(taskId));
  if (!task) return null;

  if (role === "faculty") {
    const submissions = state.submissions
      .filter((s) => Number(s.task_id) === Number(taskId))
      .sort((a, b) => new Date(b.submission_time) - new Date(a.submission_time))
      .map((s) => {
        const st = state.students.find((u) => Number(u.id) === Number(s.student_id));
        return {
          ...s,
          id_number: st?.id_number || "N/A",
          name: st?.name || "Student",
          email: st?.email || "",
          file_download_url: s.file_name || s.file_url ? `/api/submissions/${s.id}/file` : null,
        };
      });

    const rosterAttendance = state.students.map((st) => {
      const sub = state.submissions.find(
        (s) => Number(s.task_id) === Number(taskId) && Number(s.student_id) === Number(st.id)
      );
      const att = state.attendance.find(
        (a) => Number(a.task_id) === Number(taskId) && Number(a.student_id) === Number(st.id)
      );
      return {
        student_id: st.id,
        id_number: st.id_number,
        name: st.name,
        email: st.email,
        attendance_status: att?.status || (sub ? (sub.is_late ? "Late" : "Present") : "Absent"),
        remarks: att?.remarks || "",
        submission_id: sub?.id || null,
        submission_time: sub?.submission_time || null,
      };
    });
    return { task, submissions, studentSubmission: null, rosterAttendance };
  }

  const sub = state.submissions.find(
    (s) => Number(s.task_id) === Number(taskId) && Number(s.student_id) === Number(studentId)
  );
  const studentSubmission = sub
    ? { ...sub, file_download_url: sub.file_name || sub.file_url ? `/api/submissions/${sub.id}/file` : null }
    : null;
  return { task, submissions: [], studentSubmission, rosterAttendance: [] };
}

// ---------------- SUBMISSIONS ----------------
async function listSubmissions({ studentId = null } = {}) {
  const db = await getDb();
  if (db) {
    let sql = `SELECT s.*, t.title AS task_title, t.category AS task_category, t.max_score,
                      st.name AS student_name, st.id_number
               FROM submission s
               JOIN task t ON s.task_id = t.id
               JOIN student st ON s.student_id = st.id`;
    const params = [];
    if (studentId) {
      sql += " WHERE s.student_id = ?";
      params.push(studentId);
    }
    sql += " ORDER BY s.submission_time DESC";
    const rows = await db.query(sql, params);
    return rows.map((r) => ({
      ...r,
      file_download_url: r.file_name || r.file_url ? `/api/submissions/${r.id}/file` : null,
    }));
  }

  const state = loadDemoState();
  return [...state.submissions]
    .filter((s) => !studentId || Number(s.student_id) === Number(studentId))
    .sort((a, b) => new Date(b.submission_time) - new Date(a.submission_time))
    .map((s) => {
      const task = state.tasks.find((t) => Number(t.id) === Number(s.task_id));
      const st = state.students.find((u) => Number(u.id) === Number(s.student_id));
      return {
        ...s,
        task_title: task?.title || `Task #${s.task_id}`,
        task_category: task?.category || "General",
        max_score: task?.max_score || 20,
        student_name: st?.name || "Student",
        id_number: st?.id_number || "N/A",
        file_download_url: s.file_name || s.file_url ? `/api/submissions/${s.id}/file` : null,
      };
    });
}

async function submitTask({ taskId, studentId, content, file }) {
  const db = await getDb();
  let fileName = null;
  let fileMime = null;
  let fileData = null;
  let fileUrl = null;

  if (file) {
    fileName = file.originalname || "attachment";
    fileMime = file.mimetype || "application/octet-stream";
    const isServerless = Boolean(process.env.VERCEL || process.env.NETLIFY);
    if (!isServerless && file.buffer) {
      try {
        const uploadsDir = path.join(__dirname, "..", process.env.UPLOADS_DIR || "uploads");
        if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
        const diskName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        fs.writeFileSync(path.join(uploadsDir, diskName), file.buffer);
        fileUrl = `/uploads/${diskName}`;
      } catch {}
    }
    if (file.buffer && file.buffer.length <= 4.5 * 1024 * 1024) {
      fileData = file.buffer.toString("base64");
    }
  }

  if (db) {
    const taskRows = await db.query("SELECT * FROM task WHERE id = ?", [taskId]);
    if (!taskRows.length) throw new Error("Task not found.");
    const task = taskRows[0];
    if (task.status === "Draft") throw new Error("This task is not published yet.");

    const isLateBool = new Date() > new Date(task.due_date);
    const isLateParam = db.dialect === "postgres" ? isLateBool : isLateBool ? 1 : 0;
    const status = isLateBool ? "Late" : "Pending";

    const peerRows = await db.query(
      "SELECT content FROM submission WHERE task_id = ? AND student_id <> ? AND content IS NOT NULL",
      [taskId, studentId]
    );
    const ai = analyzeSubmission({
      task,
      content,
      fileName,
      peerContents: peerRows.map((r) => r.content),
    });

    const existing = await db.query(
      "SELECT id FROM submission WHERE student_id = ? AND task_id = ?",
      [studentId, taskId]
    );

    let subId;
    if (existing.length > 0) {
      subId = existing[0].id;
      await db.execute(
        `UPDATE submission
         SET content = ?, file_url = COALESCE(?, file_url), file_name = COALESCE(?, file_name),
             file_mime = COALESCE(?, file_mime), file_data = COALESCE(?, file_data),
             submission_time = NOW(), is_late = ?, status = ?, ai_score = ?, ai_feedback = ?, similarity_score = ?
         WHERE id = ?`,
        [content || "", fileUrl, fileName, fileMime, fileData, isLateParam, status, ai.score, ai.feedback, ai.similarityScore, subId]
      );
    } else {
      const res = await db.insert(
        `INSERT INTO submission
         (student_id, task_id, content, file_url, file_name, file_mime, file_data, submission_time, is_late, status, ai_score, ai_feedback, similarity_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?)`,
        [studentId, taskId, content || "", fileUrl, fileName, fileMime, fileData, isLateParam, status, ai.score, ai.feedback, ai.similarityScore]
      );
      subId = res.insertId;
    }

    const attStatus = isLateBool ? "Late" : "Present";
    const attExisting = await db.query(
      "SELECT id FROM attendance WHERE task_id = ? AND student_id = ?",
      [taskId, studentId]
    );
    if (attExisting.length) {
      await db.execute(
        "UPDATE attendance SET status = ?, remarks = ?, marked_at = NOW() WHERE id = ?",
        [attStatus, `Auto-marked ${attStatus} via submission`, attExisting[0].id]
      );
    } else {
      await db.insert(
        `INSERT INTO attendance (task_id, subject_id, session_date, student_id, status, marked_by, remarks, marked_at)
         VALUES (?, ?, CURRENT_DATE, ?, ?, ?, ?, NOW())`,
        [taskId, task.subject_id || null, studentId, attStatus, task.posted_by || null, `Auto-marked ${attStatus} via submission`]
      );
    }

    return { id: subId, ai, isLate: isLateBool };
  }

  const state = loadDemoState();
  const task = state.tasks.find((t) => Number(t.id) === Number(taskId));
  if (!task) throw new Error("Task not found.");

  const isLateBool = new Date() > new Date(task.due_date);
  const peerContents = state.submissions
    .filter((s) => Number(s.task_id) === Number(taskId) && Number(s.student_id) !== Number(studentId) && s.content)
    .map((s) => s.content);

  const ai = analyzeSubmission({ task, content, fileName, peerContents });
  const existingIdx = state.submissions.findIndex(
    (s) => Number(s.student_id) === Number(studentId) && Number(s.task_id) === Number(taskId)
  );

  const subPayload = {
    id: existingIdx >= 0 ? state.submissions[existingIdx].id : nextId(state.submissions),
    student_id: Number(studentId),
    task_id: Number(taskId),
    content: content || "",
    file_url: fileUrl,
    file_name: fileName || (existingIdx >= 0 ? state.submissions[existingIdx].file_name : null),
    file_mime: fileMime,
    file_data: fileData,
    submission_time: new Date().toISOString(),
    is_late: isLateBool,
    status: isLateBool ? "Late" : "Pending",
    ai_score: ai.score,
    ai_feedback: ai.feedback,
    similarity_score: ai.similarityScore,
    faculty_score: null,
    faculty_remark: null,
  };
  if (existingIdx >= 0) state.submissions[existingIdx] = subPayload;
  else state.submissions.push(subPayload);

  const attIdx = state.attendance.findIndex(
    (a) => Number(a.task_id) === Number(taskId) && Number(a.student_id) === Number(studentId)
  );
  const attRec = {
    id: attIdx >= 0 ? state.attendance[attIdx].id : nextId(state.attendance),
    task_id: Number(taskId),
    subject_id: task.subject_id || 1,
    session_date: todayStr(),
    student_id: Number(studentId),
    status: isLateBool ? "Late" : "Present",
    marked_by: task.posted_by || 1,
    remarks: `Auto-marked ${isLateBool ? "Late" : "Present"} via submission`,
    marked_at: subPayload.submission_time,
  };
  if (attIdx >= 0) state.attendance[attIdx] = attRec;
  else state.attendance.push(attRec);

  saveDemoState(state);
  return { id: subPayload.id, ai, isLate: isLateBool };
}

async function gradeSubmission(submissionId, { faculty_score, faculty_remark }) {
  const db = await getDb();
  const parsedScore = faculty_score !== "" && faculty_score !== null ? Number(faculty_score) : null;
  if (db) {
    const res = await db.execute(
      "UPDATE submission SET faculty_score = ?, faculty_remark = ?, status = 'Reviewed', graded_at = NOW() WHERE id = ?",
      [parsedScore, faculty_remark || null, submissionId]
    );
    return res.rowCount > 0;
  }
  const state = loadDemoState();
  const sub = state.submissions.find((s) => Number(s.id) === Number(submissionId));
  if (!sub) return false;
  sub.faculty_score = parsedScore;
  sub.faculty_remark = faculty_remark || null;
  sub.status = "Reviewed";
  sub.graded_at = new Date().toISOString();
  saveDemoState(state);
  return true;
}

async function getSubmissionFile(submissionId, requester) {
  const db = await getDb();
  let sub = null;
  if (db) {
    const rows = await db.query(
      "SELECT student_id, file_url, file_name, file_mime, file_data FROM submission WHERE id = ?",
      [submissionId]
    );
    sub = rows[0] || null;
  } else {
    const state = loadDemoState();
    sub = state.submissions.find((s) => Number(s.id) === Number(submissionId)) || null;
  }
  if (!sub) return null;
  if (requester?.role === "student" && Number(sub.student_id) !== Number(requester.id)) {
    throw new Error("FORBIDDEN");
  }

  if (sub.file_data) {
    return {
      fileName: sub.file_name || "submission-file",
      mime: sub.file_mime || "application/octet-stream",
      buffer: Buffer.from(sub.file_data, "base64"),
    };
  }
  if (sub.file_url) {
    const absPath = path.join(__dirname, "..", sub.file_url.replace(/^\/+/, ""));
    if (fs.existsSync(absPath)) {
      return {
        fileName: sub.file_name || path.basename(absPath),
        mime: sub.file_mime || "application/octet-stream",
        buffer: fs.readFileSync(absPath),
      };
    }
  }
  return null;
}

// ---------------- ATTENDANCE REGISTER ----------------
async function getSessionAttendance({ subjectId = 1, sessionDate = todayStr() }) {
  const facultyAnalytics = await getFacultyAnalytics();
  const db = await getDb();

  if (db) {
    const rows = await db.query(
      `SELECT st.id AS student_id, st.id_number, st.name, st.email,
              a.status AS session_status
       FROM student st
       LEFT JOIN attendance a
         ON st.id = a.student_id AND a.task_id IS NULL AND a.subject_id = ? AND a.session_date = ?
       ORDER BY st.id_number ASC`,
      [subjectId, sessionDate]
    );
    return rows.map((r) => {
      const m = facultyAnalytics.studentMatrix.find((x) => Number(x.id) === Number(r.student_id));
      return {
        student_id: r.student_id,
        id_number: r.id_number,
        name: r.name,
        email: r.email,
        status: r.session_status || "Unmarked",
        overall_pct: m ? m.attendancePercentage : 0,
      };
    });
  }

  const state = loadDemoState();
  return state.students.map((st) => {
    const rec = state.attendance.find(
      (a) =>
        a.task_id == null &&
        Number(a.student_id) === Number(st.id) &&
        Number(a.subject_id) === Number(subjectId) &&
        String(a.session_date).slice(0, 10) === String(sessionDate).slice(0, 10)
    );
    const m = facultyAnalytics.studentMatrix.find((x) => Number(x.id) === Number(st.id));
    return {
      student_id: st.id,
      id_number: st.id_number,
      name: st.name,
      email: st.email,
      status: rec?.status || "Unmarked",
      overall_pct: m ? m.attendancePercentage : 0,
    };
  });
}

async function saveSessionAttendance({ subjectId, sessionDate, studentId, status, markedBy }) {
  const db = await getDb();
  if (db) {
    const existing = await db.query(
      "SELECT id FROM attendance WHERE task_id IS NULL AND subject_id = ? AND session_date = ? AND student_id = ? LIMIT 1",
      [subjectId, sessionDate, studentId]
    );
    if (existing.length) {
      await db.execute("UPDATE attendance SET status = ?, marked_by = ?, marked_at = NOW() WHERE id = ?", [
        status,
        markedBy || null,
        existing[0].id,
      ]);
    } else {
      await db.insert(
        "INSERT INTO attendance (task_id, subject_id, session_date, student_id, status, marked_by, remarks) VALUES (NULL, ?, ?, ?, ?, ?, ?)",
        [subjectId, sessionDate, studentId, status, markedBy || null, "Session roll-call"]
      );
    }
    return true;
  }

  const state = loadDemoState();
  const idx = state.attendance.findIndex(
    (a) =>
      a.task_id == null &&
      Number(a.subject_id) === Number(subjectId) &&
      String(a.session_date).slice(0, 10) === String(sessionDate).slice(0, 10) &&
      Number(a.student_id) === Number(studentId)
  );
  const record = {
    id: idx >= 0 ? state.attendance[idx].id : nextId(state.attendance),
    task_id: null,
    subject_id: Number(subjectId),
    session_date: String(sessionDate).slice(0, 10),
    student_id: Number(studentId),
    status,
    marked_by: markedBy || 1,
    remarks: "Session roll-call",
    marked_at: new Date().toISOString(),
  };
  if (idx >= 0) state.attendance[idx] = record;
  else state.attendance.push(record);
  saveDemoState(state);
  return true;
}

async function getTaskAttendance(taskId) {
  const db = await getDb();
  if (db) {
    const [totalRow] = await db.query("SELECT COUNT(*) AS total_students FROM student");
    const total = Number(totalRow?.total_students || 0);
    const presentRows = await db.query(
      `SELECT DISTINCT st.id AS student_id FROM student st
       LEFT JOIN submission s ON st.id = s.student_id AND s.task_id = ?
       LEFT JOIN attendance a ON st.id = a.student_id AND a.task_id = ?
       WHERE s.id IS NOT NULL OR a.status IN ('Present', 'Late', 'Excused')`,
      [taskId, taskId]
    );
    const presentStudents = presentRows.map((r) => r.student_id);
    return { total, present: presentStudents.length, presentStudents };
  }

  const state = loadDemoState();
  const total = state.students.length;
  const presentSet = new Set([
    ...state.submissions.filter((s) => Number(s.task_id) === Number(taskId)).map((s) => Number(s.student_id)),
    ...state.attendance
      .filter((a) => Number(a.task_id) === Number(taskId) && isAttendedStatus(a.status))
      .map((a) => Number(a.student_id)),
  ]);
  const presentStudents = Array.from(presentSet);
  return { total, present: presentStudents.length, presentStudents };
}

async function markAttendanceStatus({ taskId, studentId, status, markedBy, remarks }) {
  const db = await getDb();
  if (db) {
    const existing = await db.query(
      "SELECT id FROM attendance WHERE task_id = ? AND student_id = ? LIMIT 1",
      [taskId, studentId]
    );
    if (existing.length) {
      await db.execute(
        "UPDATE attendance SET status = ?, marked_by = ?, remarks = ?, marked_at = NOW() WHERE id = ?",
        [status, markedBy || null, remarks || `Manually marked ${status}`, existing[0].id]
      );
    } else {
      await db.insert(
        "INSERT INTO attendance (task_id, session_date, student_id, status, marked_by, remarks, marked_at) VALUES (?, CURRENT_DATE, ?, ?, ?, ?, NOW())",
        [taskId, studentId, status, markedBy || null, remarks || `Manually marked ${status}`]
      );
    }
    return true;
  }

  const state = loadDemoState();
  const idx = state.attendance.findIndex(
    (a) => Number(a.task_id) === Number(taskId) && Number(a.student_id) === Number(studentId)
  );
  const record = {
    id: idx >= 0 ? state.attendance[idx].id : nextId(state.attendance),
    task_id: Number(taskId),
    subject_id: 1,
    session_date: todayStr(),
    student_id: Number(studentId),
    status,
    marked_by: markedBy || 1,
    remarks: remarks || `Manually marked ${status}`,
    marked_at: new Date().toISOString(),
  };
  if (idx >= 0) state.attendance[idx] = record;
  else state.attendance.push(record);
  saveDemoState(state);
  return true;
}

async function getAttendanceExportRows(taskId) {
  const db = await getDb();
  if (db) {
    return db.query(
      `SELECT st.id_number AS "ID_Number", st.name AS "Name", st.email AS "Email",
              COALESCE(a.status, CASE WHEN s.id IS NULL THEN 'Absent' WHEN s.is_late THEN 'Late' ELSE 'Present' END) AS "Status",
              s.submission_time AS "Submission_Time",
              s.ai_score AS "AI_Score",
              s.faculty_score AS "Faculty_Score"
       FROM student st
       LEFT JOIN submission s ON st.id = s.student_id AND s.task_id = ?
       LEFT JOIN attendance a ON st.id = a.student_id AND a.task_id = ?
       ORDER BY st.id_number ASC`,
      [taskId, taskId]
    );
  }

  const state = loadDemoState();
  return state.students.map((st) => {
    const sub = state.submissions.find(
      (s) => Number(s.task_id) === Number(taskId) && Number(s.student_id) === Number(st.id)
    );
    const att = state.attendance.find(
      (a) => Number(a.task_id) === Number(taskId) && Number(a.student_id) === Number(st.id)
    );
    return {
      ID_Number: st.id_number,
      Name: st.name,
      Email: st.email,
      Status: att?.status || (sub ? (sub.is_late ? "Late" : "Present") : "Absent"),
      Submission_Time: sub ? new Date(sub.submission_time).toLocaleString() : "-",
      AI_Score: sub?.ai_score ?? "-",
      Faculty_Score: sub?.faculty_score ?? "-",
    };
  });
}

// ---------------- ANALYTICS (100% REAL COMPUTED FROM DB) ----------------
async function getRawDataset() {
  const db = await getDb();
  if (db) {
    const [students, subjects, tasks, submissions, attendance, faculty] = await Promise.all([
      db.query("SELECT * FROM student ORDER BY id_number ASC"),
      db.query("SELECT * FROM subject ORDER BY id ASC"),
      db.query("SELECT * FROM task ORDER BY due_date ASC"),
      db.query("SELECT * FROM submission"),
      db.query("SELECT * FROM attendance ORDER BY marked_at DESC"),
      db.query("SELECT id, name, email, department, designation FROM faculty"),
    ]);
    return { students, subjects, tasks, submissions, attendance, faculty };
  }
  const state = loadDemoState();
  return {
    students: state.students,
    subjects: state.subjects,
    tasks: [...state.tasks].sort((a, b) => new Date(a.due_date) - new Date(b.due_date)),
    submissions: state.submissions,
    attendance: [...state.attendance].sort((a, b) => new Date(b.marked_at) - new Date(a.marked_at)),
    faculty: state.faculty,
  };
}

function buildMonthlyTrend(records) {
  if (!records.length) return [];
  const monthBuckets = new Map();
  const dayBuckets = new Map();

  for (const r of records) {
    const dt = new Date(r.date);
    if (Number.isNaN(dt.getTime())) continue;
    const mKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    const mLabel = dt.toLocaleString("en", { month: "short" });
    if (!monthBuckets.has(mKey)) monthBuckets.set(mKey, { key: mKey, month: mLabel, total: 0, attended: 0 });
    const mb = monthBuckets.get(mKey);
    mb.total += 1;
    if (r.attended) mb.attended += 1;

    const dKey = dt.toISOString().slice(0, 10);
    const dLabel = `${dt.getDate()} ${mLabel}`;
    if (!dayBuckets.has(dKey)) dayBuckets.set(dKey, { key: dKey, month: dLabel, total: 0, attended: 0 });
    const db = dayBuckets.get(dKey);
    db.total += 1;
    if (r.attended) db.attended += 1;
  }

  // If records span multiple months, group by month; otherwise show day-by-day curve so trends are always readable
  const chosen = monthBuckets.size > 1 ? monthBuckets : dayBuckets;
  return Array.from(chosen.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-8)
    .map((b) => ({
      month: b.month,
      pct: b.total ? Math.round((b.attended / b.total) * 100) : 0,
    }));
}

async function getFacultyAnalytics() {
  const { students, subjects, tasks, submissions, attendance, faculty } = await getRawDataset();
  const totalStudents = students.length;
  const activeTasks = tasks.filter((t) => t.status !== "Draft");
  const totalTasks = activeTasks.length;

  let onTimeCount = 0;
  let lateCount = 0;
  let excusedCount = 0;

  const taskBreakdown = activeTasks.map((t) => {
    let presentCount = 0;
    let taskOnTime = 0;
    let taskLate = 0;
    const aiScores = [];

    for (const st of students) {
      const sub = submissions.find(
        (s) => Number(s.task_id) === Number(t.id) && Number(s.student_id) === Number(st.id)
      );
      const att = attendance.find(
        (a) => Number(a.task_id) === Number(t.id) && Number(a.student_id) === Number(st.id)
      );
      const status = att?.status || (sub ? (sub.is_late ? "Late" : "Present") : "Absent");
      if (isAttendedStatus(status)) presentCount += 1;
      if (status === "Present") taskOnTime += 1;
      else if (status === "Late") taskLate += 1;
      if (sub?.ai_score != null) aiScores.push(Number(sub.ai_score));
    }

    const avgAiScore = aiScores.length
      ? Math.round((aiScores.reduce((a, b) => a + b, 0) / aiScores.length) * 10) / 10
      : 0;

    return {
      id: t.id,
      title: t.title,
      category: t.category,
      priority: t.priority,
      status: t.status,
      due_date: t.due_date,
      presentCount,
      absentCount: Math.max(0, totalStudents - presentCount),
      onTimeCount: taskOnTime,
      lateCount: taskLate,
      attendanceRate: totalStudents ? Math.round((presentCount / totalStudents) * 1000) / 10 : 0,
      avgAiScore,
    };
  });

  const studentMatrix = students.map((st) => {
    let taskAttended = 0;
    let stOnTime = 0;
    let stLate = 0;
    let streak = 0;
    const aiScores = [];

    for (const t of activeTasks) {
      const sub = submissions.find(
        (s) => Number(s.task_id) === Number(t.id) && Number(s.student_id) === Number(st.id)
      );
      const att = attendance.find(
        (a) => Number(a.task_id) === Number(t.id) && Number(a.student_id) === Number(st.id)
      );
      const status = att?.status || (sub ? (sub.is_late ? "Late" : "Present") : "Absent");
      if (isAttendedStatus(status)) {
        taskAttended += 1;
        streak += 1;
      } else if (new Date(t.due_date) < new Date()) {
        streak = 0;
      }
      if (status === "Present") {
        stOnTime += 1;
        onTimeCount += 1;
      } else if (status === "Late") {
        stLate += 1;
        lateCount += 1;
      } else if (status === "Excused") {
        excusedCount += 1;
      }
      if (sub?.ai_score != null) aiScores.push(Number(sub.ai_score));
    }

    // Include session attendance records (where task_id IS NULL)
    const sessionRecords = attendance.filter(
      (a) => Number(a.student_id) === Number(st.id) && a.task_id == null
    );
    const sessionAttended = sessionRecords.filter((a) => isAttendedStatus(a.status)).length;
    const combinedAttended = taskAttended + sessionAttended;
    const combinedTotal = totalTasks + sessionRecords.length;
    const attendancePercentage = combinedTotal
      ? Math.round((combinedAttended / combinedTotal) * 1000) / 10
      : 0;

    const avgAiScore = aiScores.length
      ? Math.round((aiScores.reduce((a, b) => a + b, 0) / aiScores.length) * 10) / 10
      : null;

    return {
      id: st.id,
      id_number: st.id_number,
      name: st.name,
      email: st.email,
      department: st.department,
      semester: st.semester,
      submittedCount: taskAttended,
      totalTasks,
      onTimeCount: stOnTime,
      lateCount: stLate,
      streak,
      attendancePercentage,
      avgAiScore,
      riskLevel: combinedTotal === 0 ? "Safe" : getRiskTier(attendancePercentage),
    };
  });

  const avgClassAttendance = studentMatrix.length
    ? Math.round(
        (studentMatrix.reduce((a, s) => a + s.attendancePercentage, 0) / studentMatrix.length) * 10
      ) / 10
    : 0;

  const atRiskStudents = studentMatrix.filter(
    (s) => s.riskLevel === "At Risk" && (s.totalTasks > 0 || attendance.some((a) => Number(a.student_id) === Number(s.id)))
  );
  const watchStudents = studentMatrix.filter((s) => s.riskLevel === "Watch");
  const pendingReviewCount = submissions.filter((s) => s.faculty_score == null).length;

  const gradedSubs = submissions.filter((s) => s.faculty_score != null);
  const avgMarks = gradedSubs.length
    ? Math.round(
        (gradedSubs.reduce((acc, s) => acc + Number(s.faculty_score), 0) / gradedSubs.length) * 10
      ) / 10
    : 0;

  // Real grade distribution from graded submissions
  const gradeCounts = { A: 0, B: 0, C: 0, D: 0 };
  for (const s of gradedSubs) {
    const task = tasks.find((t) => Number(t.id) === Number(s.task_id));
    const maxScore = Number(task?.max_score || 20);
    const pct = maxScore > 0 ? (Number(s.faculty_score) / maxScore) * 100 : 0;
    if (pct >= 85) gradeCounts.A += 1;
    else if (pct >= 70) gradeCounts.B += 1;
    else if (pct >= 50) gradeCounts.C += 1;
    else gradeCounts.D += 1;
  }
  const totalGraded = Math.max(gradedSubs.length, 1);
  const gradeDistribution = [
    { label: "A (85–100%)", pct: gradedSubs.length ? Math.round((gradeCounts.A / totalGraded) * 100) : 0, color: "#10b981" },
    { label: "B (70–84%)", pct: gradedSubs.length ? Math.round((gradeCounts.B / totalGraded) * 100) : 0, color: "#2563eb" },
    { label: "C (50–69%)", pct: gradedSubs.length ? Math.round((gradeCounts.C / totalGraded) * 100) : 0, color: "#f59e0b" },
    { label: "D (<50%)", pct: gradedSubs.length ? Math.round((gradeCounts.D / totalGraded) * 100) : 0, color: "#ef4444" },
  ];

  // Real subject performance computed from tasks, submissions, and attendance
  const subjectPerformance = subjects.map((sub) => {
    const fac = faculty.find((f) => Number(f.id) === Number(sub.faculty_id));
    const subTasks = activeTasks.filter(
      (t) => Number(t.subject_id) === Number(sub.id) || t.category === sub.name
    );
    const subSubs = submissions.filter((s) =>
      subTasks.some((t) => Number(t.id) === Number(s.task_id))
    );
    const subAtt = attendance.filter((a) => Number(a.subject_id) === Number(sub.id));

    const totalAttCheckpoints = subAtt.length + subTasks.length * totalStudents;
    const attendedFromSessions = subAtt.filter((a) => a.task_id == null && isAttendedStatus(a.status)).length;
    const attendedFromTasks = subSubs.length;
    const denom = subAtt.filter((a) => a.task_id == null).length + subTasks.length * totalStudents;
    const attRate = denom > 0 ? Math.round(((attendedFromSessions + attendedFromTasks) / denom) * 100) : 0;

    const onTime = subSubs.filter((s) => !s.is_late).length;
    const late = subSubs.filter((s) => s.is_late).length;
    const expectedCount = subTasks.length * totalStudents;
    const subGraded = subSubs.filter((s) => s.faculty_score != null);
    const subAvgMarks = subGraded.length
      ? Math.round((subGraded.reduce((a, b) => a + Number(b.faculty_score), 0) / subGraded.length) * 10) / 10
      : 0;

    return {
      id: sub.id,
      code: sub.code,
      name: sub.name,
      facultyName: fac?.name || "Faculty",
      studentsCount: totalStudents,
      attendanceRate: attRate,
      submittedCount: subSubs.length,
      expectedCount,
      onTime,
      late,
      missing: Math.max(0, expectedCount - subSubs.length),
      avgMarks: subAvgMarks,
      status: denom === 0 ? "No Data" : attRate >= 85 ? "Good" : attRate >= 75 ? "Watch" : "Low",
      totalCheckpoints: totalAttCheckpoints,
    };
  });

  // Real monthly trend from attendance table
  const monthlyTrend = buildMonthlyTrend(
    attendance.map((a) => ({
      date: a.session_date || a.marked_at,
      attended: isAttendedStatus(a.status),
    }))
  );

  return {
    summary: {
      totalTasks,
      activeTasksCount: tasks.filter((t) => t.status === "Active").length,
      draftTasksCount: tasks.filter((t) => t.status === "Draft").length,
      totalStudents,
      totalSubmissions: submissions.length,
      pendingReviewCount,
      overallAttendanceRate: avgClassAttendance,
      avgTaskCompletion:
        totalTasks && totalStudents
          ? Math.round((submissions.length / (totalTasks * totalStudents)) * 100)
          : 0,
      atRiskCount: atRiskStudents.length,
      watchCount: watchStudents.length,
      avgMarks,
      avgClassAiScore: submissions.length
        ? Math.round(
            (submissions.reduce((acc, s) => acc + (Number(s.ai_score) || 0), 0) /
              submissions.length) *
              10
          ) / 10
        : 0,
      statusBreakdown: {
        onTime: onTimeCount,
        late: lateCount,
        excused: excusedCount,
        missing: Math.max(0, totalTasks * totalStudents - (onTimeCount + lateCount + excusedCount)),
      },
    },
    taskBreakdown,
    studentMatrix,
    atRiskStudents,
    subjectPerformance,
    gradeDistribution,
    monthlyTrend,
  };
}

async function getStudentAnalytics(studentId) {
  const { subjects, tasks, submissions, attendance, faculty } = await getRawDataset();
  const sid = Number(studentId);
  const activeTasks = tasks.filter((t) => t.status !== "Draft");
  const totalTasks = activeTasks.length;

  let submittedCount = 0;
  let onTimeCount = 0;
  let lateCount = 0;
  let streak = 0;
  const aiScores = [];
  const pendingTasks = [];
  const overdueTasks = [];

  for (const t of activeTasks) {
    const sub = submissions.find(
      (s) => Number(s.task_id) === Number(t.id) && Number(s.student_id) === sid
    );
    if (sub) {
      submittedCount += 1;
      streak += 1;
      if (!sub.is_late) onTimeCount += 1;
      else lateCount += 1;
      if (sub.ai_score != null) aiScores.push(Number(sub.ai_score));
    } else {
      pendingTasks.push(t);
      if (new Date(t.due_date) < new Date()) {
        overdueTasks.push(t);
        streak = 0;
      }
    }
  }

  // Real attendance records for this student
  const studentAttendance = attendance.filter((a) => Number(a.student_id) === sid);
  const sessionsPresent = studentAttendance.filter((a) => a.status === "Present").length;
  const sessionsAbsent = studentAttendance.filter((a) => a.status === "Absent").length;
  const lateArrivals = studentAttendance.filter((a) => a.status === "Late").length;
  const excusedCount = studentAttendance.filter((a) => a.status === "Excused").length;
  const totalSessions = studentAttendance.length;
  const attendedCount = sessionsPresent + lateArrivals + excusedCount;

  // Overall percentage combines recorded attendance checkpoints (and falls back to task completion if no session rows yet)
  const overallAttendance = totalSessions
    ? Math.round((attendedCount / totalSessions) * 100)
    : totalTasks
    ? Math.round((submittedCount / totalTasks) * 100)
    : 0;

  // Real subject-wise attendance computed from tasks & attendance rows
  const subjectWise = subjects.map((sub) => {
    const fac = faculty.find((f) => Number(f.id) === Number(sub.faculty_id));
    const subAtt = studentAttendance.filter((a) => Number(a.subject_id) === Number(sub.id));
    const subTasks = activeTasks.filter(
      (t) => Number(t.subject_id) === Number(sub.id) || t.category === sub.name
    );

    const sessionAtt = subAtt.filter((a) => a.task_id == null);
    const taskAttIds = new Set(subAtt.filter((a) => a.task_id != null).map((a) => Number(a.task_id)));
    const unrecordedSubTasks = subTasks.filter((t) => !taskAttIds.has(Number(t.id)));

    const total = sessionAtt.length + subAtt.filter((a) => a.task_id != null).length + unrecordedSubTasks.length;
    const present = subAtt.filter((a) => isAttendedStatus(a.status)).length;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;

    return {
      id: sub.id,
      code: sub.code,
      name: sub.name,
      facultyName: fac?.name || "Faculty",
      present,
      total,
      percentage: pct,
      status: total === 0 ? "No Data" : pct >= 85 ? "Good" : pct >= 75 ? "Watch" : "Low",
    };
  });

  const avgAiScore = aiScores.length
    ? Math.round((aiScores.reduce((a, b) => a + b, 0) / aiScores.length) * 10) / 10
    : 0;

  const monthlyTrend = buildMonthlyTrend(
    studentAttendance.map((a) => ({
      date: a.session_date || a.marked_at,
      attended: isAttendedStatus(a.status),
    }))
  );

  const recentSessions = studentAttendance.slice(0, 10).map((a) => {
    const sub = subjects.find((s) => Number(s.id) === Number(a.subject_id));
    const task = tasks.find((t) => Number(t.id) === Number(a.task_id));
    return {
      id: a.id,
      subject: sub?.name || task?.category || "Coursework",
      date: new Date(a.marked_at || a.session_date).toLocaleString(),
      remarks: a.remarks || (task ? `Task: ${task.title}` : "Class session"),
      status: a.status,
    };
  });

  return {
    totalTasks,
    submittedCount,
    pendingCount: pendingTasks.length,
    overdueCount: overdueTasks.length,
    onTimeCount,
    lateCount,
    streak,
    attendancePercentage: overallAttendance,
    sessionsPresent: attendedCount,
    totalSessions,
    sessionsAbsent,
    lateArrivals,
    avgAiScore,
    riskLevel: totalSessions === 0 && totalTasks === 0 ? "Safe" : getRiskTier(overallAttendance),
    subjectWise,
    monthlyTrend,
    recentSessions,
    pendingTasks,
    overdueTasks,
    categoryBreakdown: subjectWise.map((s) => ({
      category: s.name,
      completed: s.present,
      total: s.total,
      percentage: s.percentage,
    })),
  };
}

module.exports = {
  getMode,
  findUserByEmail,
  findUserById,
  updateUserProfile,
  createUser,
  saveDemoRequest,
  listSubjects,
  createSubject,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskDetail,
  listSubmissions,
  submitTask,
  gradeSubmission,
  getSubmissionFile,
  getSessionAttendance,
  saveSessionAttendance,
  getTaskAttendance,
  markAttendanceStatus,
  getAttendanceExportRows,
  getFacultyAnalytics,
  getStudentAnalytics,
};
