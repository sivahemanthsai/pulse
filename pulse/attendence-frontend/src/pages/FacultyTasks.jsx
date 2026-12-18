import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Box,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { useNavigate } from "react-router-dom";
import { getTasks, deleteTask, exportAttendance } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function FacultyTasks({ onOpenChat }) {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [statusTab, setStatusTab] = useState("All tasks");
  const [search, setSearch] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const { data } = await getTasks();
      setTasks(data || []);
    } catch {}
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task and its submissions?")) return;
    await deleteTask(id);
    loadTasks();
  };

  const handleExport = async (taskId) => {
    const res = await exportAttendance(taskId);
    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `attendance_task_${taskId}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const activeCount = tasks.filter((t) => (t.status || "Active") === "Active").length;
  const draftCount = tasks.filter((t) => t.status === "Draft").length;
  const pendingReviews = tasks.reduce(
    (acc, t) => acc + Math.max(0, (t.present_count || 0) - (t.reviewed_count || 0)),
    0
  );

  const filtered = tasks.filter((t) => {
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || "").toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (statusTab !== "All tasks") return (t.status || "Active") === statusTab;
    return true;
  });

  return (
    <WorkspaceShell
      title="Manage Tasks"
      subtitle="Create, publish and track class assignments"
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      <Stack direction="row" justifyContent="flex-end" mb={2.5}>
        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={() => navigate("/faculty/task/create")}
        >
          Create new task
        </Button>
      </Stack>

      <Grid container spacing={2} mb={3}>
        {[
          { label: "TOTAL TASKS", val: tasks.length, sub: "This semester", color: "#0f172a" },
          { label: "ACTIVE", val: activeCount, sub: "Accepting submissions", color: "#10b981" },
          { label: "SAVED DRAFTS", val: draftCount, sub: "Not published yet", color: "#2563eb" },
          { label: "PENDING REVIEWS", val: pendingReviews, sub: "Awaiting your marks", color: "#f59e0b" },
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

      <Paper sx={{ p: 2.75 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", sm: "center" }}
          spacing={1.5}
          mb={2.5}
        >
          <TextField
            size="small"
            placeholder="Search tasks by title or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: { sm: 260 } }}
          />
          <Stack direction="row" spacing={0.75}>
            {["All tasks", "Active", "Draft", "Closed"].map((tab) => (
              <Chip
                key={tab}
                label={tab}
                size="small"
                clickable
                onClick={() => setStatusTab(tab)}
                sx={{
                  bgcolor: statusTab === tab ? "#0d9488" : "#f1f5f9",
                  color: statusTab === tab ? "#fff" : "#475569",
                }}
              />
            ))}
          </Stack>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Task</TableCell>
                <TableCell>Class</TableCell>
                <TableCell>Due Date</TableCell>
                <TableCell>Submissions</TableCell>
                <TableCell>Reviewed</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="0.86rem">
                      {t.title}
                    </Typography>
                    <Typography fontSize="0.72rem" color="text.secondary">
                      {t.category}
                    </Typography>
                  </TableCell>
                  <TableCell>{t.class_name || "B.Sc CS - Sem 5"}</TableCell>
                  <TableCell>{new Date(t.due_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {t.present_count || 0}/{t.total_students || 10}
                  </TableCell>
                  <TableCell>
                    {t.reviewed_count || 0}/{t.present_count || 0}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={t.status || "Active"}
                      size="small"
                      sx={{
                        bgcolor:
                          t.status === "Draft"
                            ? "#eff6ff"
                            : t.status === "Closed"
                            ? "#f1f5f9"
                            : "#ecfdf5",
                        color:
                          t.status === "Draft"
                            ? "#2563eb"
                            : t.status === "Closed"
                            ? "#64748b"
                            : "#059669",
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "inline-flex", gap: 0.5 }}>
                      <Tooltip title="View submissions & roster">
                        <IconButton size="small" onClick={() => navigate(`/tasks/${t.id}`)}>
                          <VisibilityOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Export Excel">
                        <IconButton size="small" onClick={() => handleExport(t.id)}>
                          <DownloadOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete task">
                        <IconButton size="small" color="error" onClick={() => handleDelete(t.id)}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </WorkspaceShell>
  );
}
