import React, { useMemo, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { buildWorkspaceTheme } from "./theme";

// Public pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Student Workspace Pages
import DashboardStudent from "./pages/DashboardStudent";
import StudentTasks from "./pages/StudentTasks";
import StudentAttendance from "./pages/StudentAttendance";
import StudentSubmissions from "./pages/StudentSubmissions";
import StudentProfile from "./pages/StudentProfile";

// Faculty Workspace Pages
import DashboardFaculty from "./pages/DashboardFaculty";
import FacultyTasks from "./pages/FacultyTasks";
import TaskCreate from "./pages/TaskCreate";
import FacultyAttendance from "./pages/FacultyAttendance";
import FacultySubmissions from "./pages/FacultySubmissions";
import FacultyAnalytics from "./pages/FacultyAnalytics";
import FacultyProfile from "./pages/FacultyProfile";

// Shared Task Detail + Global AI Copilot
import TaskDetail from "./pages/TaskDetail";
import AIChatbot from "./components/AIChatbot";

function PrivateRoute({ children, allowedRoles }) {
  const { token, role } = useSelector((state) => state.auth);
  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={role === "faculty" ? "/faculty" : "/student"} replace />;
  }
  return children;
}

export default function AppRoutes() {
  const [chatOpen, setChatOpen] = useState(false);
  const { token, role } = useSelector((state) => state.auth);

  const theme = useMemo(() => buildWorkspaceTheme(role || "student"), [role]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        {/* Readdy-style Dark Home Page */}
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            token ? (
              <Navigate to={role === "faculty" ? "/faculty" : "/student"} replace />
            ) : (
              <Login />
            )
          }
        />
        <Route
          path="/signup"
          element={
            token ? (
              <Navigate to={role === "faculty" ? "/faculty" : "/student"} replace />
            ) : (
              <Signup />
            )
          }
        />

        {/* Student Workspace Routes */}
        <Route
          path="/student"
          element={
            <PrivateRoute allowedRoles={["student"]}>
              <DashboardStudent onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/student/tasks"
          element={
            <PrivateRoute allowedRoles={["student"]}>
              <StudentTasks onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/student/attendance"
          element={
            <PrivateRoute allowedRoles={["student"]}>
              <StudentAttendance onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/student/submissions"
          element={
            <PrivateRoute allowedRoles={["student"]}>
              <StudentSubmissions onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <PrivateRoute allowedRoles={["student"]}>
              <StudentProfile onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />

        {/* Faculty Workspace Routes */}
        <Route
          path="/faculty"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <DashboardFaculty onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/faculty/tasks"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <FacultyTasks onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/faculty/task/create"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <TaskCreate onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/faculty/attendance"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <FacultyAttendance onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/faculty/submissions"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <FacultySubmissions onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/faculty/analytics"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <FacultyAnalytics onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />
        <Route
          path="/faculty/profile"
          element={
            <PrivateRoute allowedRoles={["faculty"]}>
              <FacultyProfile onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />

        {/* Shared Task Detail */}
        <Route
          path="/tasks/:id"
          element={
            <PrivateRoute allowedRoles={["faculty", "student"]}>
              <TaskDetail onOpenChat={() => setChatOpen(true)} />
            </PrivateRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <AIChatbot
        open={chatOpen}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
      />
    </ThemeProvider>
  );
}
