import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Box,
  Chip,
  LinearProgress,
  TextField,
  InputAdornment,
} from "@mui/material";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";
import LocalFireDepartmentOutlinedIcon from "@mui/icons-material/LocalFireDepartmentOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getAssignedTasks, getStudentAnalytics } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";
import { RadialGauge } from "../components/Charts";

export default function DashboardStudent({ onOpenChat }) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const studentId = localStorage.getItem("userId");

  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [tab, setTab] = useState("All tasks");
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    if (!studentId) return;
    try {
      const [tRes, aRes] = await Promise.all([
        getAssignedTasks(studentId),
        getStudentAnalytics(studentId),
      ]);
      setTasks(tRes.data || []);
      setAnalytics(aRes.data || null);
    } catch (err) {
      console.error("Student dashboard load failed:", err);
    }
  }, [studentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = analytics || {
    attendancePercentage: 0,
    sessionsPresent: 0,
    totalSessions: 0,
    sessionsAbsent: 0,
    lateArrivals: 0,
    submittedCount: 0,
    pendingCount: 0,
    overdueCount: 0,
    onTimeCount: 0,
    totalTasks: 0,
    streak: 0,
    subjectWise: [],
  };

  const firstName = (user?.name || "Student").split(" ")[0];

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (tab === "Pending") return !t.submitted;
    if (tab === "Completed") return Boolean(t.submitted);
    if (tab === "Overdue")
      return !t.submitted && new Date(t.due_date) < new Date();
    return true;
  });

  const upcomingDeadlines = tasks.filter((t) => !t.submitted).slice(0, 4);
  const nextPendingTask = upcomingDeadlines[0] || null;
  const lowestSubject = [...(stats.subjectWise || [])]
    .filter((s) => s.total > 0)
    .sort((a, b) => a.percentage - b.percentage)[0];

  return (
    <WorkspaceShell
      title="Student Dashboard"
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      {/* Hero Greeting Banner */}
      <Paper sx={{ p: { xs: 2.5, md: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={2}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" mb={0.75}>
              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#2563eb" }} />
              <Typography fontSize="0.76rem" color="text.secondary" fontWeight={600}>
                {user?.semester || "Semester 5"} · {user?.department || "Computer Science"}
              </Typography>
            </Stack>
            <Typography variant="h4" color="#0f172a">
              Welcome, {firstName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              You have <strong>{stats.pendingCount} pending task(s)</strong> ({stats.overdueCount} overdue).{" "}
              {stats.totalSessions > 0
                ? <>Your recorded attendance is <strong>{stats.attendancePercentage}%</strong>.</>
                : "Submit tasks to verify and build your attendance record."}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.25}>
            <Button
              variant="contained"
              onClick={() => navigate("/student/tasks")}
              sx={{ bgcolor: "#2563eb", "&:hover": { bgcolor: "#1d4ed8" } }}
            >
              Open my tasks
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/student/attendance")}
              sx={{ color: "#334155", borderColor: "#cbd5e1" }}
            >
              View attendance
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* 4 KPI Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                OVERALL ATTENDANCE
              </Typography>
              <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: "#10b981" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {stats.attendancePercentage}%
            </Typography>
            <Typography
              fontSize="0.74rem"
              color={stats.attendancePercentage >= 75 ? "#10b981" : "#d97706"}
              fontWeight={600}
              mt={0.5}
            >
              {stats.totalSessions > 0
                ? `${stats.sessionsPresent} of ${stats.totalSessions} checkpoints`
                : "No checkpoints recorded yet"}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                TASKS COMPLETED
              </Typography>
              <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 18, color: "#2563eb" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {stats.submittedCount}
            </Typography>
            <Typography fontSize="0.74rem" color="#2563eb" fontWeight={600} mt={0.5}>
              {stats.onTimeCount} on time · {stats.totalTasks} assigned
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                PENDING TASKS
              </Typography>
              <PendingActionsOutlinedIcon sx={{ fontSize: 18, color: "#f59e0b" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {stats.pendingCount}
            </Typography>
            <Typography fontSize="0.74rem" color="#d97706" fontWeight={600} mt={0.5}>
              {stats.overdueCount} overdue
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                TASK STREAK
              </Typography>
              <LocalFireDepartmentOutlinedIcon sx={{ fontSize: 18, color: "#7c3aed" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {stats.streak} {stats.streak === 1 ? "task" : "tasks"}
            </Typography>
            <Typography fontSize="0.74rem" color="text.secondary" mt={0.5}>
              Consecutive completed tasks
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Row 2: Attendance Progress + AI Task Assistance */}
      <Grid container spacing={2.5} mb={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.75, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Attendance progress
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Live database record across subjects & tasks
                </Typography>
              </Box>
              <Chip
                label={
                  stats.totalSessions === 0
                    ? "No sessions yet"
                    : stats.attendancePercentage >= 75
                    ? "Above requirement"
                    : "Below 75%"
                }
                size="small"
                sx={{
                  bgcolor: stats.attendancePercentage >= 75 || stats.totalSessions === 0 ? "#ecfdf5" : "#fef2f2",
                  color: stats.attendancePercentage >= 75 || stats.totalSessions === 0 ? "#059669" : "#dc2626",
                  fontWeight: 700,
                }}
              />
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2.5}
              alignItems="center"
              mb={3}
            >
              <RadialGauge
                value={stats.attendancePercentage}
                size={110}
                label="OVERALL"
                sublabel={`${stats.sessionsPresent} of ${stats.totalSessions}`}
              />
              <Grid container spacing={1.5} sx={{ flex: 1, width: "100%" }}>
                <Grid size={{ xs: 4 }}>
                  <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#f0fdf4", borderColor: "#dcfce7" }}>
                    <Typography fontSize="0.65rem" fontWeight={700} color="#15803d">
                      PRESENT
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#166534">
                      {stats.sessionsPresent}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#fef2f2", borderColor: "#fee2e2" }}>
                    <Typography fontSize="0.65rem" fontWeight={700} color="#b91c1c">
                      ABSENT
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#991b1b">
                      {stats.sessionsAbsent}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 4 }}>
                  <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#fffbeb", borderColor: "#fef3c7" }}>
                    <Typography fontSize="0.65rem" fontWeight={700} color="#b45309">
                      LATE
                    </Typography>
                    <Typography variant="h5" fontWeight={800} color="#92400e">
                      {stats.lateArrivals}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Stack>

            <Stack spacing={1.5}>
              {(stats.subjectWise || []).slice(0, 4).map((sub) => (
                <Box key={sub.id}>
                  <Stack direction="row" justifyContent="space-between" mb={0.5}>
                    <Typography fontSize="0.8rem" fontWeight={600}>
                      {sub.name}
                    </Typography>
                    <Typography fontSize="0.78rem" fontWeight={700}>
                      {sub.present}/{sub.total}{" "}
                      <Box component="span" color={sub.percentage >= 80 ? "#059669" : "#d97706"}>
                        {sub.percentage}%
                      </Box>
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={sub.percentage}
                    sx={{
                      height: 6,
                      borderRadius: 4,
                      bgcolor: "#f1f5f9",
                      "& .MuiLinearProgress-bar": {
                        bgcolor: sub.percentage >= 85 ? "#10b981" : sub.percentage >= 75 ? "#2563eb" : "#f59e0b",
                      },
                    }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2.75, height: "100%", display: "flex", flexDirection: "column" }}>
            <Stack direction="row" spacing={1.25} alignItems="center" mb={1}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  bgcolor: "#eff6ff",
                  color: "#2563eb",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <AutoAwesomeOutlinedIcon fontSize="small" />
              </Box>
              <Typography fontSize="1rem" fontWeight={700}>
                AI task assistance
              </Typography>
            </Stack>
            <Typography fontSize="0.78rem" color="text.secondary" mb={2}>
              Computed dynamically from your live tasks and attendance record.
            </Typography>

            <Stack spacing={1.5} sx={{ flex: 1 }}>
              <Paper elevation={0} sx={{ p: 1.75, bgcolor: "#eff6ff", borderColor: "#bfdbfe" }}>
                <Stack direction="row" justifyContent="space-between" mb={0.5}>
                  <Typography fontSize="0.82rem" fontWeight={700}>
                    {nextPendingTask ? `Next up: ${nextPendingTask.title}` : "All tasks completed!"}
                  </Typography>
                  <Chip
                    label={nextPendingTask ? nextPendingTask.priority || "Priority" : "Done"}
                    size="small"
                    sx={{ bgcolor: "#dbeafe", color: "#1d4ed8", height: 20, fontSize: "0.68rem" }}
                  />
                </Stack>
                <Typography fontSize="0.76rem" color="#334155">
                  {nextPendingTask
                    ? `Due ${new Date(nextPendingTask.due_date).toLocaleString()}. Use AI Pre-Submit Coach before submitting.`
                    : "You have no pending tasks right now."}
                </Typography>
              </Paper>

              <Paper elevation={0} sx={{ p: 1.75, bgcolor: "#fffbeb", borderColor: "#fde68a" }}>
                <Stack direction="row" justifyContent="space-between" mb={0.5}>
                  <Typography fontSize="0.82rem" fontWeight={700}>
                    {lowestSubject ? `Focus subject: ${lowestSubject.name}` : "Attendance standing"}
                  </Typography>
                  <Chip
                    label={lowestSubject ? `${lowestSubject.percentage}%` : `${stats.attendancePercentage}%`}
                    size="small"
                    sx={{ bgcolor: "#fef3c7", color: "#b45309", height: 20, fontSize: "0.68rem" }}
                  />
                </Stack>
                <Typography fontSize="0.76rem" color="#334155">
                  {lowestSubject
                    ? `${lowestSubject.present}/${lowestSubject.total} sessions attended in ${lowestSubject.name}.`
                    : "Complete tasks and attend sessions to track subject trends."}
                </Typography>
              </Paper>
            </Stack>

            <Button
              variant="outlined"
              fullWidth
              onClick={onOpenChat}
              startIcon={<AutoAwesomeOutlinedIcon />}
              sx={{ mt: 2, borderColor: "#cbd5e1", color: "#0f172a" }}
            >
              Ask PulseTask AI Copilot
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Row 3: Your Tasks + Upcoming Deadlines & Quick Actions */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.75 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Your tasks
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Click any task to view details and submit work
                </Typography>
              </Box>
              <Button size="small" onClick={() => navigate("/student/tasks")}>
                View all →
              </Button>
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.25}
              justifyContent="space-between"
              mb={2}
            >
              <TextField
                size="small"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Stack direction="row" spacing={0.75} flexWrap="wrap">
                {["All tasks", "Pending", "Completed", "Overdue"].map((tName) => (
                  <Chip
                    key={tName}
                    label={tName}
                    size="small"
                    clickable
                    onClick={() => setTab(tName)}
                    sx={{
                      bgcolor: tab === tName ? "#2563eb" : "#f1f5f9",
                      color: tab === tName ? "#ffffff" : "#475569",
                    }}
                  />
                ))}
              </Stack>
            </Stack>

            <Stack spacing={1.5}>
              {filteredTasks.length === 0 ? (
                <Typography fontSize="0.85rem" color="text.secondary" py={2}>
                  No tasks found for this filter.
                </Typography>
              ) : (
                filteredTasks.slice(0, 5).map((t) => {
                  const overdue = !t.submitted && new Date(t.due_date) < new Date();
                  return (
                    <Paper
                      key={t.id}
                      elevation={0}
                      onClick={() => navigate(`/tasks/${t.id}`)}
                      sx={{
                        p: 2,
                        cursor: "pointer",
                        bgcolor: "#ffffff",
                        "&:hover": { borderColor: "#2563eb" },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.75}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip label={t.category} size="small" sx={{ bgcolor: "#f1f5f9", fontSize: "0.7rem" }} />
                          <Chip
                            label={t.submitted ? "Submitted" : overdue ? "Overdue" : "Pending"}
                            size="small"
                            sx={{
                              bgcolor: t.submitted ? "#ecfdf5" : overdue ? "#fef2f2" : "#fffbeb",
                              color: t.submitted ? "#059669" : overdue ? "#dc2626" : "#d97706",
                              fontSize: "0.7rem",
                            }}
                          />
                        </Stack>
                        <Typography fontSize="0.72rem" color="text.secondary">
                          Due {new Date(t.due_date).toLocaleDateString()}
                        </Typography>
                      </Stack>

                      <Typography fontWeight={700} fontSize="0.92rem" mb={0.5}>
                        {t.title}
                      </Typography>

                      <Typography fontSize="0.74rem" color="text.secondary">
                        {t.faculty_name} · {t.class_name || "Semester 5"} · Max {t.max_score || 20} pts
                      </Typography>
                    </Paper>
                  );
                })
              )}
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="1rem" fontWeight={700} mb={0.25}>
                Upcoming deadlines
              </Typography>
              <Typography fontSize="0.78rem" color="text.secondary" mb={2}>
                Pending tasks ordered by due date
              </Typography>

              <Stack spacing={1.25}>
                {upcomingDeadlines.length === 0 ? (
                  <Typography fontSize="0.82rem" color="text.secondary">
                    No pending deadlines.
                  </Typography>
                ) : (
                  upcomingDeadlines.map((d) => {
                    const dt = new Date(d.due_date);
                    const overdue = dt < new Date();
                    return (
                      <Stack
                        key={d.id}
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        onClick={() => navigate(`/tasks/${d.id}`)}
                        sx={{
                          p: 1.25,
                          borderRadius: 2,
                          border: "1px solid #f1f5f9",
                          cursor: "pointer",
                          "&:hover": { bgcolor: "#f8fafc" },
                        }}
                      >
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 2,
                            bgcolor: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            textAlign: "center",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Typography fontSize="0.82rem" fontWeight={800} lineHeight={1}>
                            {dt.getDate()}
                          </Typography>
                          <Typography fontSize="0.62rem" fontWeight={700} color="text.secondary">
                            {dt.toLocaleString("en", { month: "short" }).toUpperCase()}
                          </Typography>
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography fontSize="0.84rem" fontWeight={700} noWrap>
                            {d.title}
                          </Typography>
                          <Typography fontSize="0.72rem" color="text.secondary">
                            {d.category}
                          </Typography>
                        </Box>
                        <Chip
                          label={overdue ? "Overdue" : "Pending"}
                          size="small"
                          sx={{
                            bgcolor: overdue ? "#fef2f2" : "#fffbeb",
                            color: overdue ? "#dc2626" : "#d97706",
                            fontSize: "0.7rem",
                          }}
                        />
                      </Stack>
                    );
                  })
                )}
              </Stack>
            </Paper>

            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="1rem" fontWeight={700} mb={1.75}>
                Quick actions
              </Typography>
              <Grid container spacing={1.25}>
                {[
                  {
                    label: "Submit work",
                    icon: <UploadFileOutlinedIcon fontSize="small" color="primary" />,
                    path: "/student/tasks",
                  },
                  {
                    label: "Attendance log",
                    icon: <EventAvailableOutlinedIcon fontSize="small" color="success" />,
                    path: "/student/attendance",
                  },
                  {
                    label: "My profile",
                    icon: <PersonOutlineOutlinedIcon fontSize="small" color="secondary" />,
                    path: "/student/profile",
                  },
                  {
                    label: "Submissions",
                    icon: <ListAltOutlinedIcon fontSize="small" color="warning" />,
                    path: "/student/submissions",
                  },
                ].map((act) => (
                  <Grid key={act.label} size={{ xs: 6 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => navigate(act.path)}
                      startIcon={act.icon}
                      sx={{
                        justifyContent: "flex-start",
                        py: 1.25,
                        borderColor: "#e2e8f0",
                        color: "#0f172a",
                        bgcolor: "#f8fafc",
                      }}
                    >
                      {act.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </WorkspaceShell>
  );
}
