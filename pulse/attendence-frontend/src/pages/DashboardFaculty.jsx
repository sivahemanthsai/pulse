import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getTasks, getFacultyAnalytics } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function DashboardFaculty({ onOpenChat }) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [search, setSearch] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [tRes, aRes] = await Promise.all([getTasks(), getFacultyAnalytics()]);
      setTasks(tRes.data || []);
      setAnalytics(aRes.data || null);
    } catch (err) {
      console.error("Faculty dashboard load failed:", err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const summary = analytics?.summary || {
    totalStudents: 0,
    activeTasksCount: 0,
    totalSubmissions: 0,
    pendingReviewCount: 0,
    overallAttendanceRate: 0,
    atRiskCount: 0,
  };

  const atRiskNames = (analytics?.atRiskStudents || [])
    .slice(0, 3)
    .map((s) => s.name)
    .join(", ");

  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <WorkspaceShell
      title="Faculty Dashboard"
      subtitle={`${user?.department || "Computer Science"} · ${user?.cabin || "Faculty Workspace"}`}
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      {/* Hero Banner */}
      <Paper sx={{ p: { xs: 2.5, md: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
          spacing={2}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" mb={0.75}>
              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "#0d9488" }} />
              <Typography fontSize="0.76rem" color="text.secondary" fontWeight={600}>
                Class Advisor · B.Sc CS - Sem 5
              </Typography>
            </Stack>
            <Typography variant="h4" color="#0f172a">
              Welcome back, {user?.name || "Faculty"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              You have <strong>{summary.activeTasksCount} active tasks</strong> and{" "}
              <strong>{summary.pendingReviewCount} submissions</strong> waiting for review.
              Average class attendance is <strong>{summary.overallAttendanceRate}%</strong>.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.25}>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => navigate("/faculty/task/create")}
              sx={{ bgcolor: "#0d9488", "&:hover": { bgcolor: "#0f766e" } }}
            >
              Create task
            </Button>
            <Button
              variant="outlined"
              startIcon={<RateReviewOutlinedIcon />}
              onClick={() => navigate("/faculty/submissions")}
              sx={{ color: "#334155", borderColor: "#cbd5e1" }}
            >
              Review submissions
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* 4 KPI Cards */}
      <Grid container spacing={2} mb={2.5}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                TOTAL STUDENTS
              </Typography>
              <GroupsOutlinedIcon sx={{ fontSize: 18, color: "#0d9488" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.totalStudents}
            </Typography>
            <Typography fontSize="0.74rem" color="text.secondary" mt={0.5}>
              B.Sc CS Sem 5
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                ACTIVE TASKS
              </Typography>
              <AssignmentOutlinedIcon sx={{ fontSize: 18, color: "#2563eb" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.activeTasksCount}
            </Typography>
            <Typography fontSize="0.74rem" color="#2563eb" fontWeight={600} mt={0.5}>
              {tasks.length} total checkpoints
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                SUBMISSIONS RECEIVED
              </Typography>
              <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: "#10b981" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.totalSubmissions}
            </Typography>
            <Typography fontSize="0.74rem" color="#059669" fontWeight={600} mt={0.5}>
              {summary.pendingReviewCount} pending grading
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Paper sx={{ p: 2.25 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                AVERAGE ATTENDANCE
              </Typography>
              <InsightsOutlinedIcon sx={{ fontSize: 18, color: "#0d9488" }} />
            </Stack>
            <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
              {summary.overallAttendanceRate}%
            </Typography>
            <Typography fontSize="0.74rem" color="#0d9488" fontWeight={600} mt={0.5}>
              +2% this month · Class average
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Workspace Quick Shortcut Strip */}
      <Stack direction="row" spacing={1} mb={2.5} flexWrap="wrap" gap={1}>
        <Chip
          label="Tasks"
          onClick={() => navigate("/faculty/tasks")}
          sx={{ bgcolor: "#0d9488", color: "#fff" }}
        />
        <Chip
          label="AI Analytics"
          variant="outlined"
          onClick={() => navigate("/faculty/analytics")}
        />
        <Chip
          label="Attendance Register"
          variant="outlined"
          onClick={() => navigate("/faculty/attendance")}
        />
      </Stack>

      {/* Bottom Split: Recent Tasks Table + Quick Actions & AI Class Summary */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 2.75 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Recent tasks
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Assignments published to your classes this month
                </Typography>
              </Box>
              <Button size="small" onClick={() => navigate("/faculty/tasks")}>
                Manage all →
              </Button>
            </Stack>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Task</TableCell>
                    <TableCell>Class</TableCell>
                    <TableCell>Submitted</TableCell>
                    <TableCell>Due</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredTasks.slice(0, 5).map((t) => (
                    <TableRow
                      key={t.id}
                      hover
                      sx={{ cursor: "pointer" }}
                      onClick={() => navigate(`/tasks/${t.id}`)}
                    >
                      <TableCell>
                        <Typography fontWeight={700} fontSize="0.85rem">
                          {t.title}
                        </Typography>
                        <Typography fontSize="0.72rem" color="text.secondary">
                          {t.category}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.8rem">
                          {t.class_name || "B.Sc CS - Sem 5"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.8rem" fontWeight={600}>
                          {t.present_count || 0}/{t.total_students || summary.totalStudents}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontSize="0.78rem">
                          {new Date(t.due_date).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={t.status || "Active"}
                          size="small"
                          sx={{
                            bgcolor: t.status === "Closed" ? "#f1f5f9" : "#ecfdf5",
                            color: t.status === "Closed" ? "#64748b" : "#059669",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="1rem" fontWeight={700} mb={1.75}>
                Quick actions
              </Typography>
              <Grid container spacing={1.25}>
                {[
                  {
                    label: "New task",
                    icon: <AddRoundedIcon fontSize="small" sx={{ color: "#0d9488" }} />,
                    path: "/faculty/task/create",
                  },
                  {
                    label: "Mark attendance",
                    icon: <EventAvailableOutlinedIcon fontSize="small" sx={{ color: "#2563eb" }} />,
                    path: "/faculty/attendance",
                  },
                  {
                    label: "Review work",
                    icon: <RateReviewOutlinedIcon fontSize="small" sx={{ color: "#7c3aed" }} />,
                    path: "/faculty/submissions",
                  },
                  {
                    label: "Analytics",
                    icon: <InsightsOutlinedIcon fontSize="small" sx={{ color: "#d97706" }} />,
                    path: "/faculty/analytics",
                  },
                ].map((act) => (
                  <Grid key={act.label} size={{ xs: 6 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={act.icon}
                      onClick={() => navigate(act.path)}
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

            <Paper sx={{ p: 2.75 }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <AutoAwesomeOutlinedIcon sx={{ color: "#0d9488" }} fontSize="small" />
                <Typography fontSize="1rem" fontWeight={700}>
                  AI class summary
                </Typography>
              </Stack>
              <Typography fontSize="0.76rem" color="text.secondary" mb={1.5}>
                Generated from this week's submission and attendance data.
              </Typography>

              <Stack spacing={1.25} mb={2}>
                <Alert severity="success" icon={false} sx={{ py: 0.75 }}>
                  <Typography fontSize="0.78rem" fontWeight={700}>
                    Submission rate improved this week
                  </Typography>
                  <Typography fontSize="0.74rem">
                    On-time uploads remain steady with high AI quality scores across Database Systems.
                  </Typography>
                </Alert>

                <Alert severity="warning" icon={false} sx={{ py: 0.75 }}>
                  <Typography fontSize="0.78rem" fontWeight={700}>
                    {summary.atRiskCount} students below 75% attendance
                  </Typography>
                  <Typography fontSize="0.74rem">
                    {atRiskNames
                      ? `${atRiskNames} need an early attendance warning notice.`
                      : "All students currently above the minimum threshold."}
                  </Typography>
                </Alert>
              </Stack>

              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate("/faculty/analytics")}
                sx={{ color: "#0f172a", borderColor: "#cbd5e1" }}
              >
                Open AI analytics
              </Button>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </WorkspaceShell>
  );
}
