import React, { useEffect, useState, useCallback } from "react";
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Box,
} from "@mui/material";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import {
  listSubmissions,
  gradeSubmission,
  getSubmissionFileUrl,
} from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function FacultySubmissions({ onOpenChat }) {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState("");
  const [remark, setRemark] = useState("");
  const [notice, setNotice] = useState("");

  const loadRows = useCallback(async () => {
    try {
      const { data } = await listSubmissions();
      setRows(data || []);
    } catch {}
  }, []);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const openReview = (sub) => {
    setSelected(sub);
    setScore(sub.faculty_score ?? "");
    setRemark(sub.faculty_remark ?? "");
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      await gradeSubmission(selected.id, {
        faculty_score: score,
        faculty_remark: remark,
      });
      setNotice("Marks & feedback saved.");
      setSelected(null);
      loadRows();
    } catch {}
  };

  const pendingCount = rows.filter((r) => r.status === "Pending").length;
  const reviewedCount = rows.filter((r) => r.status === "Reviewed").length;
  const lateCount = rows.filter((r) => r.is_late).length;

  const filtered = rows.filter((r) => {
    const matchSearch =
      (r.student_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.task_title || "").toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === "Pending") return r.status === "Pending";
    if (filter === "Reviewed(s)") return r.status === "Reviewed";
    if (filter === "Late") return Boolean(r.is_late);
    return true;
  });

  return (
    <WorkspaceShell
      title="Submissions"
      subtitle="Review student work, award marks and leave feedback"
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      {notice && (
        <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={2} mb={3}>
        {[
          { label: "TOTAL RECEIVED", val: rows.length, sub: "Across tasks", color: "#0f172a" },
          { label: "PENDING REVIEW", val: pendingCount, sub: "Waiting for marks", color: "#f59e0b" },
          { label: "REVIEWED", val: reviewedCount, sub: "Feedback shared", color: "#10b981" },
          { label: "LATE UPLOADS", val: lateCount, sub: "Flagged late", color: "#ef4444" },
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
          <Box>
            <Typography fontSize="1rem" fontWeight={700}>
              Submission queue
            </Typography>
            <Typography fontSize="0.78rem" color="text.secondary">
              Click Review to open a submission and assign marks
            </Typography>
          </Box>
          <Stack direction="row" spacing={0.75}>
            {["All", "Pending", "Reviewed(s)", "Late"].map((f) => (
              <Chip
                key={f}
                label={f}
                size="small"
                clickable
                onClick={() => setFilter(f)}
                sx={{
                  bgcolor: filter === f ? "#0d9488" : "#f1f5f9",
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
                <TableCell>Student</TableCell>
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
                    <Typography fontWeight={700} fontSize="0.84rem">
                      {r.student_name}
                    </Typography>
                    <Typography fontSize="0.7rem" color="text.secondary">
                      {r.id_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontSize="0.82rem">{r.task_title}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontSize="0.78rem">
                      {new Date(r.submission_time).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontSize="0.76rem" className="mono-text">
                      {r.file_name || "Notes"}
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
                      onClick={() => openReview(r)}
                    >
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Review & Grade Dialog */}
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        maxWidth="sm"
        fullWidth
      >
        {selected && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>
              Review Submission — {selected.student_name}
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Box>
                  <Typography fontSize="0.75rem" color="text.secondary">
                    TASK
                  </Typography>
                  <Typography fontWeight={700}>{selected.task_title}</Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip
                    icon={<AutoAwesomeOutlinedIcon fontSize="small" />}
                    label={`AI Quality Score: ${selected.ai_score ?? "--"}/100`}
                    size="small"
                    color="secondary"
                    variant="outlined"
                  />
                  <Chip
                    label={`Peer Similarity: ${selected.similarity_score ?? 0}%`}
                    size="small"
                    color={(selected.similarity_score || 0) >= 45 ? "error" : "default"}
                    variant="outlined"
                  />
                </Stack>

                {selected.content && (
                  <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#f8fafc" }}>
                    <Typography fontSize="0.72rem" fontWeight={700} color="text.secondary">
                      STUDENT ANSWER / NOTES
                    </Typography>
                    <Typography fontSize="0.84rem" mt={0.5}>
                      {selected.content}
                    </Typography>
                  </Paper>
                )}

                {selected.ai_feedback && (
                  <Alert severity="info" icon={<AutoAwesomeOutlinedIcon fontSize="small" />}>
                    <strong>AI Review:</strong> {selected.ai_feedback}
                  </Alert>
                )}

                {selected.file_download_url && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<DownloadOutlinedIcon />}
                    href={getSubmissionFileUrl(selected.id)}
                    target="_blank"
                    sx={{ alignSelf: "flex-start" }}
                  >
                    Download {selected.file_name || "Attachment"}
                  </Button>
                )}

                <TextField
                  label={`Marks (out of ${selected.max_score || 20})`}
                  type="number"
                  size="small"
                  fullWidth
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                />
                <TextField
                  label="Faculty feedback / remark"
                  size="small"
                  fullWidth
                  multiline
                  rows={3}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelected(null)}>Cancel</Button>
              <Button variant="contained" onClick={handleSave}>
                Save Grade
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </WorkspaceShell>
  );
}
