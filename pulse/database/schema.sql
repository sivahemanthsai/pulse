-- ============================================================================
-- PulseTask AI — Student Task & Attendance Management System
-- Matched MySQL 8.0+ / TiDB / Aiven Schema & Seed Data
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `task_attendance`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `task_attendance`;

DROP VIEW IF EXISTS `v_student_attendance_summary`;
DROP VIEW IF EXISTS `v_task_attendance_summary`;
DROP TABLE IF EXISTS `ai_chat_logs`;
DROP TABLE IF EXISTS `demo_requests`;
DROP TABLE IF EXISTS `attendance`;
DROP TABLE IF EXISTS `submission`;
DROP TABLE IF EXISTS `task`;
DROP TABLE IF EXISTS `subject`;
DROP TABLE IF EXISTS `student`;
DROP TABLE IF EXISTS `faculty`;

-- 1. FACULTY
CREATE TABLE `faculty` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `faculty_code` VARCHAR(30) NOT NULL DEFAULT 'FAC-0112',
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(40) DEFAULT '+91 98450 77120',
  `department` VARCHAR(100) DEFAULT 'Computer Science',
  `designation` VARCHAR(100) DEFAULT 'Assistant Professor',
  `cabin` VARCHAR(60) DEFAULT 'Block B - 204',
  `notification_prefs` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_faculty_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. STUDENT
CREATE TABLE `student` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_number` VARCHAR(50) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(40) DEFAULT '+91 98765 43210',
  `department` VARCHAR(100) DEFAULT 'Computer Science',
  `semester` VARCHAR(40) DEFAULT 'Semester 5',
  `batch` VARCHAR(40) DEFAULT '2021 - 2025',
  `mentor_name` VARCHAR(120) DEFAULT 'Dr. Meera Nair',
  `advisor_name` VARCHAR(120) DEFAULT 'Prof. Arjun Rao',
  `notification_prefs` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_email` (`email`),
  UNIQUE KEY `uq_student_id_number` (`id_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. SUBJECTS
CREATE TABLE `subject` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(30) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `class_name` VARCHAR(80) NOT NULL DEFAULT 'B.Sc CS - Sem 5',
  `semester` VARCHAR(40) NOT NULL DEFAULT 'Semester 5',
  `faculty_id` INT UNSIGNED NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_subject_code` (`code`),
  CONSTRAINT `fk_subject_faculty`
    FOREIGN KEY (`faculty_id`) REFERENCES `faculty` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TASKS
CREATE TABLE `task` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT NULL,
  `subject_id` INT UNSIGNED NULL,
  `category` VARCHAR(60) NOT NULL DEFAULT 'Database Systems',
  `class_name` VARCHAR(80) NOT NULL DEFAULT 'B.Sc CS - Sem 5',
  `priority` ENUM('Low', 'Normal', 'Medium', 'High') NOT NULL DEFAULT 'Normal',
  `status` ENUM('Active', 'Draft', 'Closed') NOT NULL DEFAULT 'Active',
  `rubric` TEXT NULL,
  `max_score` INT UNSIGNED NOT NULL DEFAULT 20,
  `allow_late` TINYINT(1) NOT NULL DEFAULT 1,
  `posted_by` INT UNSIGNED NULL,
  `due_date` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_task_due_date` (`due_date`),
  KEY `idx_task_subject` (`subject_id`),
  CONSTRAINT `fk_task_subject`
    FOREIGN KEY (`subject_id`) REFERENCES `subject` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_task_faculty`
    FOREIGN KEY (`posted_by`) REFERENCES `faculty` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SUBMISSIONS
CREATE TABLE `submission` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `student_id` INT UNSIGNED NOT NULL,
  `task_id` INT UNSIGNED NOT NULL,
  `content` LONGTEXT NULL,
  `file_url` VARCHAR(500) NULL,
  `file_name` VARCHAR(255) NULL,
  `file_mime` VARCHAR(120) NULL,
  `file_data` LONGTEXT NULL,
  `submission_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_late` TINYINT(1) NOT NULL DEFAULT 0,
  `status` ENUM('Pending', 'Reviewed', 'Late') NOT NULL DEFAULT 'Pending',
  `ai_score` DECIMAL(5,2) NULL,
  `ai_feedback` TEXT NULL,
  `similarity_score` DECIMAL(5,2) NULL DEFAULT 0.00,
  `faculty_score` DECIMAL(5,2) NULL,
  `faculty_remark` TEXT NULL,
  `graded_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_submission_student_task` (`student_id`, `task_id`),
  CONSTRAINT `fk_submission_student`
    FOREIGN KEY (`student_id`) REFERENCES `student` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_submission_task`
    FOREIGN KEY (`task_id`) REFERENCES `task` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. ATTENDANCE (Task-Verified + Daily Subject Session Register)
CREATE TABLE `attendance` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `task_id` INT UNSIGNED NULL,
  `subject_id` INT UNSIGNED NULL,
  `session_date` DATE NOT NULL DEFAULT (CURRENT_DATE),
  `student_id` INT UNSIGNED NOT NULL,
  `status` ENUM('Present', 'Absent', 'Late', 'Excused') NOT NULL DEFAULT 'Present',
  `marked_by` INT UNSIGNED NULL,
  `remarks` VARCHAR(255) NULL,
  `marked_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_attendance_student` (`student_id`),
  KEY `idx_attendance_subject_date` (`subject_id`, `session_date`),
  CONSTRAINT `fk_attendance_task`
    FOREIGN KEY (`task_id`) REFERENCES `task` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_attendance_subject`
    FOREIGN KEY (`subject_id`) REFERENCES `subject` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_attendance_student`
    FOREIGN KEY (`student_id`) REFERENCES `student` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_attendance_faculty`
    FOREIGN KEY (`marked_by`) REFERENCES `faculty` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. HOME PAGE DEMO / INQUIRY REQUESTS
CREATE TABLE `demo_requests` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `campus_email` VARCHAR(191) NOT NULL,
  `institution` VARCHAR(160) NOT NULL,
  `role` VARCHAR(40) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. AI CHAT LOGS
CREATE TABLE `ai_chat_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `user_role` ENUM('faculty', 'student') NOT NULL,
  `prompt` TEXT NOT NULL,
  `response` LONGTEXT NOT NULL,
  `provider` VARCHAR(50) NOT NULL DEFAULT 'pulsetask-smart-ai',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- VIEWS
CREATE VIEW `v_task_attendance_summary` AS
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
    CASE WHEN (SELECT COUNT(*) FROM student) = 0 THEN 0
    ELSE (COUNT(DISTINCT s.student_id) * 100.0) / (SELECT COUNT(*) FROM student) END, 1
  ) AS attendance_rate
FROM task t
LEFT JOIN submission s ON t.id = s.task_id
GROUP BY t.id, t.title, t.category, t.priority, t.status, t.due_date;

CREATE VIEW `v_student_attendance_summary` AS
SELECT
  st.id AS student_id,
  st.id_number,
  st.name,
  st.email,
  (SELECT COUNT(*) FROM task WHERE status <> 'Draft') AS total_tasks,
  COUNT(DISTINCT s.task_id) AS submitted_tasks,
  ROUND(
    CASE WHEN (SELECT COUNT(*) FROM task WHERE status <> 'Draft') = 0 THEN 100.0
    ELSE (COUNT(DISTINCT s.task_id) * 100.0) / (SELECT COUNT(*) FROM task WHERE status <> 'Draft') END, 1
  ) AS attendance_percentage
FROM student st
LEFT JOIN submission s ON st.id = s.student_id
GROUP BY st.id, st.id_number, st.name, st.email;

-- ============================================================================
-- SEED DATA (Password for all demo accounts: demo123)
-- ============================================================================
INSERT INTO `faculty` (`id`, `faculty_code`, `name`, `email`, `password`, `phone`, `department`, `designation`, `cabin`) VALUES
(1, 'FAC-0112', 'Dr. Meera Nair', 'faculty@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98450 77120', 'Computer Science', 'Assistant Professor', 'Block B - 204'),
(2, 'FAC-0118', 'Prof. Arjun Rao', 'arjun@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98450 77129', 'Computer Science', 'Associate Professor', 'Block B - 210'),
(3, 'FAC-0124', 'Dr. Kavitha Iyer', 'kavitha@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98450 77135', 'Computer Science', 'Professor', 'Block A - 108');

INSERT INTO `student` (`id`, `id_number`, `name`, `email`, `password`, `phone`, `department`, `semester`, `batch`, `mentor_name`, `advisor_name`) VALUES
(1, 'CS21-041', 'Aarav Sharma', 'student@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43210', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(2, 'CS21-042', 'Diya Menon', 'diya@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43211', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(3, 'CS21-043', 'Rohan Verma', 'rohan@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43212', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(4, 'CS21-044', 'Ananya Pillai', 'ananya@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43213', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(5, 'CS21-045', 'Kabir Singh', 'kabir@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43214', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(6, 'CS21-046', 'Nikhil Reddy', 'nikhil@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43215', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(7, 'CS21-047', 'Sara Khan', 'sara@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43216', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(8, 'CS21-048', 'Manav Joshi', 'manav@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43217', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(9, 'CS21-049', 'Tanisha Gupta', 'tanisha@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43218', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao'),
(10, 'CS21-050', 'Ishita Bose', 'ishita@pulsetask.edu', '$2b$10$pFbNpynoRUUmeDy7TsryruyhkGpXRPFCuJS4k/2OQtaqGp3.Vke8m', '+91 98765 43219', 'Computer Science', 'Semester 5', '2021 - 2025', 'Dr. Meera Nair', 'Prof. Arjun Rao');

INSERT INTO `subject` (`id`, `code`, `name`, `class_name`, `semester`, `faculty_id`) VALUES
(1, 'CS501', 'Database Systems', 'B.Sc CS - Sem 5', 'Semester 5', 1),
(2, 'CS502', 'Full Stack Development', 'B.Sc CS - Sem 5', 'Semester 5', 2),
(3, 'CS503', 'Operating Systems', 'B.Sc CS - Sem 5', 'Semester 5', 1),
(4, 'CS504', 'Software Engineering', 'B.Sc CS - Sem 5', 'Semester 5', 3),
(5, 'CS505', 'Computer Networks', 'B.Sc CS - Sem 5', 'Semester 5', 3);

INSERT INTO `task` (`id`, `title`, `description`, `subject_id`, `category`, `class_name`, `priority`, `status`, `rubric`, `max_score`, `allow_late`, `posted_by`, `due_date`) VALUES
(1, 'Computer Networks Subnetting Worksheet', 'Solve CIDR subnetting exercises and document ARP resolution steps across two LAN segments.', 5, 'Computer Networks', 'B.Sc CS - Sem 5', 'Normal', 'Closed', 'Subnet Calculations (60%), Protocol Flow (40%)', 20, 1, 3, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, 'Python Data Handling Assignment', 'Clean and aggregate student attendance CSV records using Pandas and summarize key anomalies.', 2, 'Full Stack Development', 'B.Sc CS - Sem 5', 'Normal', 'Closed', 'Data Cleaning (40%), Aggregation Logic (40%), Summary (20%)', 20, 1, 2, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 'UI Design Wireframe - Student Module', 'Create responsive wireframe flows for Student Dashboard, Task Details, and Attendance Tracker.', 4, 'Software Engineering', 'B.Sc CS - Sem 5', 'Normal', 'Active', 'Information Architecture (40%), Visual Clarity (40%), Accessibility (20%)', 20, 1, 3, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 'Software Testing Test-Case Sheet', 'Prepare boundary value and equivalence partitioning test cases for the Task Submission workflow.', 4, 'Software Engineering', 'B.Sc CS - Sem 5', 'High', 'Active', 'Coverage (50%), Edge Cases (30%), Traceability (20%)', 20, 1, 3, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(5, 'Operating Systems Process Scheduling', 'Simulate FCFS, SJF, and Round Robin scheduling on 5 processes and compare waiting & turnaround times.', 3, 'Operating Systems', 'B.Sc CS - Sem 5', 'High', 'Active', 'Algorithm Accuracy (50%), Gantt Chart (30%), Complexity Notes (20%)', 20, 1, 1, DATE_ADD(NOW(), INTERVAL 1 DAY)),
(6, 'DBMS Normalization Case Study', 'Design an ER model for a hospital/university database and normalize schemas up to 3NF/BCNF.', 1, 'Database Systems', 'B.Sc CS - Sem 5', 'High', 'Active', 'ER Modeling (35%), 3NF/BCNF Proof (40%), SQL DDL (25%)', 20, 1, 1, DATE_ADD(NOW(), INTERVAL 3 DAY)),
(7, 'REST API Lab Record', 'Build authenticated CRUD endpoints with Express/Spring Boot and document request/response payloads.', 2, 'Full Stack Development', 'B.Sc CS - Sem 5', 'Normal', 'Active', 'Endpoint Design (40%), Validation & Auth (40%), Documentation (20%)', 20, 1, 2, DATE_ADD(NOW(), INTERVAL 5 DAY));

INSERT INTO `submission` (`student_id`, `task_id`, `content`, `file_name`, `submission_time`, `is_late`, `status`, `ai_score`, `ai_feedback`, `similarity_score`, `faculty_score`, `faculty_remark`) VALUES
(1, 1, 'Completed CIDR subnet masks for all 5 blocks and diagrammed ARP broadcast/reply frames.', 'subnetting-worksheet.pdf', DATE_SUB(NOW(), INTERVAL 7 DAY), 0, 'Reviewed', 94.00, 'Accurate subnet masks and clear ARP frame breakdown.', 8.00, 19.00, 'Excellent CIDR derivations.'),
(1, 2, 'Processed attendance dataset in Python, removed duplicates, and computed subject percentages.', 'attendance-analysis.py', DATE_SUB(NOW(), INTERVAL 5 DAY), 0, 'Reviewed', 91.00, 'Clean vectorized aggregation and edge-case checks.', 10.00, 18.00, 'Well documented script.'),
(1, 3, 'Designed student workspace wireframes including KPI cards, attendance ring, and submission modal.', 'wireframes-student-module.pdf', DATE_SUB(NOW(), INTERVAL 3 DAY), 0, 'Reviewed', 89.00, 'Strong layout hierarchy and responsive states.', 11.00, 16.00, 'Good visual hierarchy.'),
(1, 4, 'Submitted boundary test cases for late vs on-time task submissions.', 'test-cases-v1.xlsx', DATE_SUB(NOW(), INTERVAL 6 HOUR), 1, 'Late', 74.00, 'Good core cases; add invalid file format test.', 16.00, NULL, NULL),
(2, 6, 'Normalized hospital entities to BCNF with functional dependency proof.', 'dbms-normalization.pdf', DATE_SUB(NOW(), INTERVAL 1 HOUR), 0, 'Pending', 92.00, 'Thorough normalization steps and clean SQL DDL.', 9.00, NULL, NULL),
(3, 6, 'ER diagram and 3NF schema decomposition uploaded.', 'er-model-v2.pdf', DATE_SUB(NOW(), INTERVAL 2 HOUR), 0, 'Pending', 86.00, 'Clear cardinality constraints.', 12.00, NULL, NULL),
(4, 5, 'CPU scheduling simulation with Gantt charts in Python.', 'scheduling-compare.pdf', DATE_SUB(NOW(), INTERVAL 3 HOUR), 0, 'Pending', 90.00, 'Accurate waiting time calculations.', 7.00, NULL, NULL);

INSERT INTO `attendance` (`task_id`, `subject_id`, `session_date`, `student_id`, `status`, `marked_by`, `remarks`) VALUES
(1, 5, CURDATE(), 1, 'Present', 3, 'Auto-marked via submission'),
(2, 2, CURDATE(), 1, 'Present', 2, 'Auto-marked via submission'),
(3, 4, CURDATE(), 1, 'Present', 3, 'Auto-marked via submission'),
(4, 4, CURDATE(), 1, 'Late', 3, 'Submitted past due date'),
(NULL, 1, CURDATE(), 1, 'Present', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 2, 'Present', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 3, 'Absent', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 4, 'Present', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 5, 'Late', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 6, 'Present', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 7, 'Present', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 8, 'Present', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 9, 'Absent', 1, 'Daily session roll-call'),
(NULL, 1, CURDATE(), 10, 'Present', 1, 'Daily session roll-call');
