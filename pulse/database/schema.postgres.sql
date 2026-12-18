-- ============================================================================
-- PulseTask AI — Production PostgreSQL Schema (PostgreSQL 14–17 / Neon / Supabase / Vercel Postgres)
-- Run in psql, pgAdmin, Supabase SQL Editor, or Neon SQL Editor
-- ============================================================================

DROP VIEW IF EXISTS v_student_attendance_summary;
DROP VIEW IF EXISTS v_task_attendance_summary;
DROP TABLE IF EXISTS ai_chat_logs;
DROP TABLE IF EXISTS demo_requests;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS submission;
DROP TABLE IF EXISTS task;
DROP TABLE IF EXISTS subject;
DROP TABLE IF EXISTS student;
DROP TABLE IF EXISTS faculty;

-- 1. FACULTY
CREATE TABLE faculty (
  id SERIAL PRIMARY KEY,
  faculty_code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(40) DEFAULT '',
  department VARCHAR(100) NOT NULL DEFAULT 'Computer Science',
  designation VARCHAR(100) NOT NULL DEFAULT 'Assistant Professor',
  cabin VARCHAR(60) DEFAULT '',
  notification_prefs JSONB NOT NULL DEFAULT '{"submissionReminders":true,"lateAlerts":true,"weeklyDigest":true}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. STUDENT
CREATE TABLE student (
  id SERIAL PRIMARY KEY,
  id_number VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(40) DEFAULT '',
  department VARCHAR(100) NOT NULL DEFAULT 'Computer Science',
  semester VARCHAR(40) NOT NULL DEFAULT 'Semester 5',
  batch VARCHAR(40) NOT NULL DEFAULT '2021 - 2025',
  mentor_name VARCHAR(120) DEFAULT '',
  advisor_name VARCHAR(120) DEFAULT '',
  notification_prefs JSONB NOT NULL DEFAULT '{"deadlineReminders":true,"attendanceWarnings":true,"aiStudySuggestions":true,"emailDigest":false}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SUBJECTS
CREATE TABLE subject (
  id SERIAL PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  class_name VARCHAR(80) NOT NULL DEFAULT 'B.Sc CS - Sem 5',
  semester VARCHAR(40) NOT NULL DEFAULT 'Semester 5',
  faculty_id INTEGER REFERENCES faculty(id) ON DELETE SET NULL ON UPDATE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TASKS
CREATE TABLE task (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT DEFAULT '',
  subject_id INTEGER REFERENCES subject(id) ON DELETE SET NULL ON UPDATE CASCADE,
  category VARCHAR(80) NOT NULL DEFAULT 'General',
  class_name VARCHAR(80) NOT NULL DEFAULT 'B.Sc CS - Sem 5',
  priority VARCHAR(20) NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'Medium', 'High')),
  status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Draft', 'Closed')),
  rubric TEXT DEFAULT '',
  max_score INTEGER NOT NULL DEFAULT 20 CHECK (max_score > 0),
  allow_late BOOLEAN NOT NULL DEFAULT TRUE,
  posted_by INTEGER REFERENCES faculty(id) ON DELETE SET NULL ON UPDATE CASCADE,
  due_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_task_due_date ON task(due_date);
CREATE INDEX idx_task_subject ON task(subject_id);
CREATE INDEX idx_task_status ON task(status);

-- 5. SUBMISSIONS
CREATE TABLE submission (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES student(id) ON DELETE CASCADE ON UPDATE CASCADE,
  task_id INTEGER NOT NULL REFERENCES task(id) ON DELETE CASCADE ON UPDATE CASCADE,
  content TEXT DEFAULT '',
  file_url VARCHAR(500),
  file_name VARCHAR(255),
  file_mime VARCHAR(120),
  file_data TEXT,
  submission_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_late BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Reviewed', 'Late')),
  ai_score NUMERIC(5,2),
  ai_feedback TEXT,
  similarity_score NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  faculty_score NUMERIC(5,2),
  faculty_remark TEXT,
  graded_at TIMESTAMPTZ,
  CONSTRAINT uq_submission_student_task UNIQUE (student_id, task_id)
);

CREATE INDEX idx_submission_task ON submission(task_id);
CREATE INDEX idx_submission_student ON submission(student_id);

-- 6. ATTENDANCE (Supports both Task-Verified Submissions & Subject Session Roll-Call)
CREATE TABLE attendance (
  id SERIAL PRIMARY KEY,
  task_id INTEGER REFERENCES task(id) ON DELETE CASCADE ON UPDATE CASCADE,
  subject_id INTEGER REFERENCES subject(id) ON DELETE CASCADE ON UPDATE CASCADE,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  student_id INTEGER NOT NULL REFERENCES student(id) ON DELETE CASCADE ON UPDATE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'Present' CHECK (status IN ('Present', 'Absent', 'Late', 'Excused')),
  marked_by INTEGER REFERENCES faculty(id) ON DELETE SET NULL ON UPDATE CASCADE,
  remarks VARCHAR(255) DEFAULT '',
  marked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_attendance_task_student
  ON attendance(task_id, student_id)
  WHERE task_id IS NOT NULL;

CREATE UNIQUE INDEX uq_attendance_session_student
  ON attendance(subject_id, session_date, student_id)
  WHERE task_id IS NULL AND subject_id IS NOT NULL;

CREATE INDEX idx_attendance_student ON attendance(student_id);

-- 7. DEMO REQUESTS
CREATE TABLE demo_requests (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  campus_email VARCHAR(191) NOT NULL,
  institution VARCHAR(160) DEFAULT '',
  role VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. AI CHAT LOGS
CREATE TABLE ai_chat_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  user_role VARCHAR(20) NOT NULL CHECK (user_role IN ('faculty', 'student')),
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  provider VARCHAR(50) NOT NULL DEFAULT 'pulsetask-smart-ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ANALYTICS VIEWS
-- ============================================================================
CREATE VIEW v_task_attendance_summary AS
SELECT
  t.id AS task_id,
  t.title,
  t.category,
  t.priority,
  t.status,
  t.due_date,
  (SELECT COUNT(*) FROM student) AS total_students,
  COUNT(DISTINCT s.student_id) AS present_count,
  ROUND(
    CASE
      WHEN (SELECT COUNT(*) FROM student) = 0 THEN 0
      ELSE (COUNT(DISTINCT s.student_id) * 100.0) / (SELECT COUNT(*) FROM student)
    END, 1
  ) AS attendance_rate
FROM task t
LEFT JOIN submission s ON t.id = s.task_id
GROUP BY t.id, t.title, t.category, t.priority, t.status, t.due_date;

CREATE VIEW v_student_attendance_summary AS
SELECT
  st.id AS student_id,
  st.id_number,
  st.name,
  st.email,
  (SELECT COUNT(*) FROM task WHERE status <> 'Draft') AS total_tasks,
  COUNT(DISTINCT s.task_id) AS submitted_tasks,
  ROUND(
    CASE
      WHEN (SELECT COUNT(*) FROM task WHERE status <> 'Draft') = 0 THEN 100.0
      ELSE (COUNT(DISTINCT s.task_id) * 100.0) / (SELECT COUNT(*) FROM task WHERE status <> 'Draft')
    END, 1
  ) AS attendance_percentage
FROM student st
LEFT JOIN submission s ON st.id = s.student_id
GROUP BY st.id, st.id_number, st.name, st.email;

-- ============================================================================
-- SEED DATA (Demo password for all seeded accounts: demo123)
-- ============================================================================
INSERT INTO faculty (id, faculty_code, name, email, password, phone, department, designation, cabin) VALUES
(1, 'FAC-0112', 'Dr. Meera Nair', 'faculty@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98450 77120', 'Computer Science', 'Assistant Professor', 'Block B - 204'),
(2, 'FAC-0118', 'Prof. Arjun Rao', 'arjun@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98450 77129', 'Computer Science', 'Associate Professor', 'Block B - 210'),
(3, 'FAC-0124', 'Dr. Kavitha Iyer', 'kavitha@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98450 77135', 'Computer Science', 'Professor', 'Block A - 108');

INSERT INTO student (id, id_number, name, email, password, phone, department, semester, batch, mentor_name, advisor_name) VALUES
(1, 'CS21-041', 'Aarav Sharma', 'student@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43210', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(2, 'CS21-042', 'Diya Menon', 'diya@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43211', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(3, 'CS21-043', 'Rohan Verma', 'rohan@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43212', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(4, 'CS21-044', 'Ananya Pillai', 'ananya@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43213', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(5, 'CS21-045', 'Kabir Singh', 'kabir@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43214', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao');

INSERT INTO subject (id, code, name, class_name, semester, faculty_id) VALUES
(1, 'CS501', 'Database Systems', 'B.Sc CS - Sem 5', 'Semester 5', 1),
(2, 'CS502', 'Full Stack Development', 'B.Sc CS - Sem 5', 'Semester 5', 2),
(3, 'CS503', 'Operating Systems', 'B.Sc CS - Sem 5', 'Semester 5', 1),
(4, 'CS504', 'Software Engineering', 'B.Sc CS - Sem 5', 'Semester 5', 3),
(5, 'CS505', 'Computer Networks', 'B.Sc CS - Sem 5', 'Semester 5', 3);

INSERT INTO task (id, title, description, subject_id, category, class_name, priority, status, rubric, max_score, allow_late, posted_by, due_date) VALUES
(1, 'Computer Networks Subnetting Worksheet', 'Solve CIDR subnetting exercises and document ARP resolution steps across two LAN segments.', 5, 'Computer Networks', 'B.Sc CS - Sem 5', 'Normal', 'Closed', 'Subnet Calculations (60%), Protocol Flow (40%)', 20, TRUE, 3, NOW() - INTERVAL '6 days'),
(2, 'Python Data Handling Assignment', 'Clean and aggregate student attendance CSV records and summarize key anomalies.', 2, 'Full Stack Development', 'B.Sc CS - Sem 5', 'Normal', 'Closed', 'Data Cleaning (40%), Aggregation Logic (40%), Summary (20%)', 20, TRUE, 2, NOW() - INTERVAL '4 days'),
(3, 'Operating Systems Process Scheduling', 'Simulate FCFS, SJF, and Round Robin scheduling on 5 processes and compare waiting & turnaround times.', 3, 'Operating Systems', 'B.Sc CS - Sem 5', 'High', 'Active', 'Algorithm Accuracy (50%), Gantt Chart (30%), Complexity Notes (20%)', 20, TRUE, 1, NOW() + INTERVAL '2 days'),
(4, 'DBMS Normalization Case Study', 'Design an ER model for a university database and normalize schemas up to 3NF/BCNF.', 1, 'Database Systems', 'B.Sc CS - Sem 5', 'High', 'Active', 'ER Modeling (35%), 3NF/BCNF Proof (40%), SQL DDL (25%)', 20, TRUE, 1, NOW() + INTERVAL '5 days');

INSERT INTO submission (id, student_id, task_id, content, file_name, submission_time, is_late, status, ai_score, ai_feedback, similarity_score, faculty_score, faculty_remark, graded_at) VALUES
(1, 1, 1, 'Completed CIDR subnet masks for all 5 blocks and diagrammed ARP broadcast/reply frames.', 'subnetting-worksheet.pdf', NOW() - INTERVAL '7 days', FALSE, 'Reviewed', 94.00, 'Accurate subnet masks and clear ARP frame breakdown.', 8.00, 19.00, 'Excellent CIDR derivations.', NOW() - INTERVAL '6 days'),
(2, 1, 2, 'Processed attendance dataset in Python, removed duplicates, and computed subject percentages.', 'attendance-analysis.py', NOW() - INTERVAL '5 days', FALSE, 'Reviewed', 91.00, 'Clean aggregation logic and edge-case checks.', 10.00, 18.00, 'Well documented script.', NOW() - INTERVAL '4 days'),
(3, 2, 1, 'Solved subnet blocks with binary masks and documented ARP flow.', 'diya-subnets.pdf', NOW() - INTERVAL '6 days', FALSE, 'Reviewed', 89.00, 'Clear calculations and protocol steps.', 11.00, 17.00, 'Good work.', NOW() - INTERVAL '5 days'),
(4, 3, 2, 'Submitted attendance aggregation script after deadline.', 'rohan-data.py', NOW() - INTERVAL '3 days', TRUE, 'Late', 74.00, 'Good core logic; late upload.', 14.00, NULL, NULL, NULL);

INSERT INTO attendance (task_id, subject_id, session_date, student_id, status, marked_by, remarks, marked_at) VALUES
(1, 5, (CURRENT_DATE - INTERVAL '6 days')::date, 1, 'Present', 3, 'Auto-marked via submission', NOW() - INTERVAL '7 days'),
(2, 2, (CURRENT_DATE - INTERVAL '4 days')::date, 1, 'Present', 2, 'Auto-marked via submission', NOW() - INTERVAL '5 days'),
(1, 5, (CURRENT_DATE - INTERVAL '6 days')::date, 2, 'Present', 3, 'Auto-marked via submission', NOW() - INTERVAL '6 days'),
(2, 2, (CURRENT_DATE - INTERVAL '4 days')::date, 3, 'Late', 2, 'Submitted past due date', NOW() - INTERVAL '3 days'),
(NULL, 1, CURRENT_DATE, 1, 'Present', 1, 'Session roll-call', NOW()),
(NULL, 1, CURRENT_DATE, 2, 'Present', 1, 'Session roll-call', NOW()),
(NULL, 1, CURRENT_DATE, 3, 'Absent', 1, 'Session roll-call', NOW()),
(NULL, 1, CURRENT_DATE, 4, 'Present', 1, 'Session roll-call', NOW()),
(NULL, 1, CURRENT_DATE, 5, 'Late', 1, 'Session roll-call', NOW());

-- Sync PostgreSQL sequences so subsequent INSERTs never collide
SELECT setval(pg_get_serial_sequence('faculty', 'id'), COALESCE((SELECT MAX(id) FROM faculty), 1));
SELECT setval(pg_get_serial_sequence('student', 'id'), COALESCE((SELECT MAX(id) FROM student), 1));
SELECT setval(pg_get_serial_sequence('subject', 'id'), COALESCE((SELECT MAX(id) FROM subject), 1));
SELECT setval(pg_get_serial_sequence('task', 'id'), COALESCE((SELECT MAX(id) FROM task), 1));
SELECT setval(pg_get_serial_sequence('submission', 'id'), COALESCE((SELECT MAX(id) FROM submission), 1));
SELECT setval(pg_get_serial_sequence('attendance', 'id'), COALESCE((SELECT MAX(id) FROM attendance), 1));
