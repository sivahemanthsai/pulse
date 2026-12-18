import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Chip,
  LinearProgress,
  Button,
  Box,
} from "@mui/material";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import { useNavigate } from "react-router-dom";
import { getAssignedTasks, sendAiChat } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function StudentTasks({ onOpenChat }) {
  const navigate = useNavigate();
  const studentId = localStorage.getItem("userId") || 1;
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All subjects");
  const [search, setSearch] = useState("");
  const [aiPlan, setAiPlan] = useState(
    "Start with high-priority pending tasks this week. Use the AI Pre-Submit Coach inside each task before final upload."
  );
  const [planLoading, setPlanLoading] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await getAssignedTasks(studentId);
      setTasks(data || []);
    } catch (err) {
      console.error(err);
    }
  }, [studentId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleRefreshPlan = async () => {
    setPlanLoading(true);
    try {
      const { data } = await sendAiChat({
        message: "Create a priority plan for my pending tasks",
        role: "student",
        userId: studentId,
      });
      setAiPlan(data.reply);
    } catch {}
    setPlanLoading(false);
  };

  const pendingCount = tasks.filter((t) => !t.submitted).length;
  const submittedCount = tasks.filter((t) => t.submitted).length;
  const overdueCount = tasks.filter(
    (t) => !t.submitted && new Date(t.due_date) < new Date()
  ).length;

  const subjects = [
    "All subjects",
    ...Array.from(new Set(tasks.map((t) => t.category).filter(Boolean))),
  ];

  const filtered = tasks.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (subjectFilter !== "All subjects" && t.category !== subjectFilter) return false;
    if (statusFilter === "Pending") return !t.submitted;
    if (statusFilter === "Completed") return Boolean(t.submitted);
    if (statusFilter === "Overdue")
      return !t.submitted && new Date(t.due_date) < new Date();
    return true;
  });

  return (
    <WorkspaceShell
      title="My Tasks"
      subtitle="All assignments published for your class"
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      {/* 4 KPI Cards */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: "TOTAL TASKS", val: tasks.length, sub: "Semester 5", color: "#0f172a" },
          { label: "PENDING", val: pendingCount, sub: "Awaiting upload", color: "#2563eb" },
          { label: "SUBMITTED", val: submittedCount, sub: "Submitted & graded", color: "#10b981" },
          { label: "OVERDUE", val: overdueCount, sub: "Needs immediate action", color: "#ef4444" },
        ].map((k) => (
          <Grid key={k.label} size={{ xs: 6, md: 3 }}>
            <Paper sx={{ p: 2.25 }}>
              <Typography fontSize="0.7rem" fontWeight={700} color="text.secondary">
                {k.label}
              </Typography>
              <Typography variant="h4" fontWeight={800} sx={{ color: k.color, mt: 0.75 }}>
                {k.val}
              </Typography>
              <Typography fontSize="0.74rem" color="text.secondary" mt={0.5}>
                {k.sub}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 2.75 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={1.5}
              mb={2}
            >
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Task list
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  {filtered.length} tasks matching your filter
                </Typography>
              </Box>
              <Stack direction="row" spacing={0.75}>
                {["All", "Pending", "Completed", "Overdue"].map((st) => (
                  <Chip
                    key={st}
                    label={st}
                    size="small"
                    clickable
                    onClick={() => setStatusFilter(st)}
                    sx={{
                      bgcolor: statusFilter === st ? "#2563eb" : "#f1f5f9",
                      color: statusFilter === st ? "#fff" : "#475569",
                    }}
                  />
                ))}
              </Stack>
            </Stack>

            <Stack direction="row" spacing={0.75} flexWrap="wrap" gap={0.75} mb={2.5}>
              {subjects.map((sb) => (
                <Chip
                  key={sb}
                  label={sb}
                  size="small"
                  clickable
                  variant={subjectFilter === sb ? "filled" : "outlined"}
                  color={subjectFilter === sb ? "primary" : "default"}
                  onClick={() => setSubjectFilter(sb)}
                />
              ))}
            </Stack>

            <Stack spacing={1.5}>
              {filtered.map((t) => {
                const overdue = !t.submitted && new Date(t.due_date) < new Date();
                const pct = t.submitted ? 100 : overdue ? 45 : 65;
                return (
                  <Paper
                    key={t.id}
                    elevation={0}
                    onClick={() => navigate(`/tasks/${t.id}`)}
                    sx={{
                      p: 2,
                      cursor: "pointer",
                      "&:hover": { borderColor: "#2563eb" },
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" mb={0.75}>
                      <Stack direction="row" spacing={1}>
                        <Chip label={t.category} size="small" sx={{ bgcolor: "#f1f5f9" }} />
                        <Chip
                          label={t.submitted ? "Submitted" : overdue ? "Overdue" : "Pending"}
                          size="small"
                          sx={{
                            bgcolor: t.submitted ? "#ecfdf5" : overdue ? "#fef2f2" : "#fffbeb",
                            color: t.submitted ? "#059669" : overdue ? "#dc2626" : "#d97706",
                          }}
                        />
                      </Stack>
                      <Typography fontSize="0.74rem" color="text.secondary">
                        Due {new Date(t.due_date).toLocaleDateString()}
                      </Typography>
                    </Stack>

                    <Typography fontWeight={700} mb={0.5}>
                      {t.title}
                    </Typography>
                    <Typography fontSize="0.78rem" color="text.secondary" mb={1.25}>
                      {t.description}
                    </Typography>

                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                      <Typography fontSize="0.74rem" color="text.secondary">
                        {t.faculty_name} · Max {t.max_score || 20} pts
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 140 }}>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: 4,
                            bgcolor: "#f1f5f9",
                            "& .MuiLinearProgress-bar": {
                              bgcolor: t.submitted ? "#10b981" : overdue ? "#ef4444" : "#2563eb",
                            },
                          }}
                        />
                        <Typography fontSize="0.74rem" fontWeight={700}>
                          {pct}%
                        </Typography>
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 2.5 }}>
              <Typography fontSize="1rem" fontWeight={700} mb={1.5}>
                Quick submissions
              </Typography>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate("/student/submissions")}
              >
                Open my submissions →
              </Button>
            </Paper>

            <Paper sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <AutoAwesomeOutlinedIcon color="primary" fontSize="small" />
                <Typography fontSize="1rem" fontWeight={700}>
                  AI study planner
                </Typography>
              </Stack>
              <Paper
                elevation={0}
                sx={{ p: 1.75, bgcolor: "#eff6ff", borderColor: "#bfdbfe", mb: 1.5 }}
              >
                <Typography fontSize="0.78rem" color="#1e293b" sx={{ whiteSpace: "pre-line" }}>
                  {aiPlan.replace(/\*\*/g, "")}
                </Typography>
              </Paper>
              <Button
                fullWidth
                variant="outlined"
                disabled={planLoading}
                onClick={handleRefreshPlan}
                startIcon={<AutoAwesomeOutlinedIcon />}
              >
                {planLoading ? "Planning..." : "Ask for another plan"}
              </Button>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </WorkspaceShell>
  );
}
