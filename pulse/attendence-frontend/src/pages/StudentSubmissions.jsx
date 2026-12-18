import React, { useEffect, useState } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { listSubmissions } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function StudentSubmissions({ onOpenChat }) {
  const navigate = useNavigate();
  const studentId = localStorage.getItem("userId") || 1;
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    listSubmissions(studentId)
      .then((res) => setRows(res.data || []))
      .catch(() => {});
  }, [studentId]);

  const reviewed = rows.filter((r) => r.status === "Reviewed");
  const pending = rows.filter((r) => r.status === "Pending");
  const avgScore = reviewed.length
    ? Math.round(
        reviewed.reduce(
          (a, b) => a + ((Number(b.faculty_score) || 0) / (b.max_score || 20)) * 100,
          0
        ) / reviewed.length
      )
    : null;

  const filtered = rows.filter((r) => filter === "All" || r.status === filter);

  return (
    <WorkspaceShell
      title="My Submissions"
      subtitle="Everything you uploaded this semester"
      onOpenChat={onOpenChat}
    >
      <Grid container spacing={2} mb={3}>
        {[
          { label: "TOTAL SUBMITTED", val: rows.length, sub: "Across tasks", color: "#0f172a" },
          { label: "REVIEWED", val: reviewed.length, sub: "Feedback available", color: "#10b981" },
          { label: "AWAITING REVIEW", val: pending.length, sub: "Faculty review pending", color: "#2563eb" },
          { label: "AVERAGE SCORE", val: avgScore !== null ? `${avgScore}%` : "—", sub: "Reviewed work only", color: "#7c3aed" },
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
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1.5}
          mb={2.5}
        >
          <div>
            <Typography fontSize="1rem" fontWeight={700}>
              Submission history
            </Typography>
            <Typography fontSize="0.78rem" color="text.secondary">
              Click View to inspect marks and AI/faculty feedback
            </Typography>
          </div>
          <Stack direction="row" spacing={0.75}>
            {["All", "Reviewed", "Pending", "Late"].map((f) => (
              <Chip
                key={f}
                label={f}
                size="small"
                clickable
                onClick={() => setFilter(f)}
                sx={{
                  bgcolor: filter === f ? "#2563eb" : "#f1f5f9",
                  color: filter === f ? "#fff" : "#475569",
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
                <TableCell>Submitted</TableCell>
                <TableCell>File</TableCell>
                <TableCell>Marks</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="0.85rem">
                      {r.task_title}
                    </Typography>
                    <Typography fontSize="0.72rem" color="text.secondary">
                      {r.task_category}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontSize="0.8rem">
                      {new Date(r.submission_time).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontSize="0.78rem" className="mono-text">
                      {r.file_name || "Notes only"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="0.82rem">
                      {r.faculty_score != null
                        ? `${r.faculty_score}/${r.max_score || 20}`
                        : "—"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={r.status}
                      size="small"
                      sx={{
                        bgcolor:
                          r.status === "Reviewed"
                            ? "#ecfdf5"
                            : r.status === "Late"
                            ? "#fef2f2"
                            : "#fffbeb",
                        color:
                          r.status === "Reviewed"
                            ? "#059669"
                            : r.status === "Late"
                            ? "#dc2626"
                            : "#d97706",
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/tasks/${r.task_id}`)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems="center"
          mt={2.5}
          pt={2}
          borderTop="1px solid #f1f5f9"
        >
          <Typography fontSize="0.76rem" color="text.secondary">
            Submitted a file twice? The latest upload is used for evaluation.
          </Typography>
          <Button variant="outlined" onClick={() => navigate("/student/tasks")}>
            Submit another task →
          </Button>
        </Stack>
      </Paper>
    </WorkspaceShell>
  );
}
