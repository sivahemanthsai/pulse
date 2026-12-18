import React, { useEffect, useState, useCallback } from "react";
import {
  Typography,
  Paper,
  TextField,
  Button,
  Stack,
  Chip,
  Box,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  Divider,
  LinearProgress,
  Grid2 as Grid,
} from "@mui/material";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import UploadFileRounded from "@mui/icons-material/UploadFileRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import SaveRounded from "@mui/icons-material/SaveRounded";
import { useParams, useNavigate } from "react-router-dom";
import {
  getTaskDetails,
  submitTask,
  exportAttendance,
  analyzeAiDraft,
  gradeSubmission,
  markAttendance,
  getSubmissionFileUrl,
} from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function TaskDetail({ onOpenChat }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "student";
  const studentId = localStorage.getItem("userId");

  const [task, setTask] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [studentSubmission, setStudentSubmission] = useState(null);
  const [rosterAttendance, setRosterAttendance] = useState([]);
  const [tab, setTab] = useState(0);

  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [aiPreview, setAiPreview] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [gradeMap, setGradeMap] = useState({});

  const loadTask = useCallback(async () => {
    try {
      const { data } = await getTaskDetails(id, studentId);
      setTask(data.task);
      setSubmissions(data.submissions || []);
      setStudentSubmission(data.studentSubmission || null);
      setRosterAttendance(data.rosterAttendance || []);

      const map = {};
      for (const s of data.submissions || []) {
        map[s.id] = {
          faculty_score: s.faculty_score ?? "",
          faculty_remark: s.faculty_remark ?? "",
        };
      }
      setGradeMap(map);
    } catch {
      setNotice({ type: "error", text: "Failed to load task details." });
    }
  }, [id, studentId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleAiCoach = async () => {
    if (!content.trim() && !file) {
      setNotice({
        type: "warning",
        text: "Write a brief solution summary or attach a file so AI Coach can review it.",
      });
      return;
    }
    setCoachLoading(true);
    try {
      const { data } = await analyzeAiDraft({
        taskId: id,
        content,
        fileName: file?.name || "",
      });
      setAiPreview(data);
    } catch {
      setNotice({ type: "error", text: "AI Pre-Submit Coach unavailable." });
    } finally {
      setCoachLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !file) {
      setNotice({
        type: "warning",
        text: "Please enter notes or attach a file before submitting.",
      });
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      if (content.trim()) formData.append("content", content.trim());
      if (file) formData.append("file", file);
      const { data } = await submitTask(id, formData);
      setNotice({ type: "success", text: data.message });
      setContent("");
      setFile(null);
      setAiPreview(null);
      await loadTask();
    } catch (err) {
      setNotice({
        type: "error",
        text: err.response?.data?.error || "Task submission failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveGrade = async (subId) => {
    try {
      await gradeSubmission(subId, gradeMap[subId] || {});
      setNotice({ type: "success", text: "Grade & feedback saved!" });
      await loadTask();
    } catch {
      setNotice({ type: "error", text: "Failed to save grade." });
    }
  };

  const handleMarkAttendance = async (targetStudentId, status) => {
    try {
      await markAttendance(id, {
        student_id: targetStudentId,
        status,
        marked_by: localStorage.getItem("userId"),
      });
      setNotice({ type: "success", text: `Updated attendance to ${status}.` });
      await loadTask();
    } catch {
      setNotice({ type: "error", text: "Failed to update attendance." });
    }
  };

  const handleExport = async () => {
    try {
      const res = await exportAttendance(id);
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `attendance_task_${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      setNotice({ type: "error", text: "Export failed." });
    }
  };

  return (
    <WorkspaceShell
      title={task ? task.title : "Task Workspace"}
      subtitle={task ? `${task.category} · Due ${new Date(task.due_date).toLocaleString()}` : ""}
      onOpenChat={onOpenChat}
    >
      <Button
        startIcon={<ArrowBackRounded />}
        onClick={() => navigate(role === "faculty" ? "/faculty/tasks" : "/student/tasks")}
        sx={{ mb: 2, color: "#475569" }}
      >
        Back to Tasks
      </Button>

      {!task ? (
        <LinearProgress />
      ) : (
        <>
          {notice.text && (
            <Alert
              severity={notice.type || "info"}
              onClose={() => setNotice({ type: "", text: "" })}
              sx={{ mb: 2.5 }}
            >
              {notice.text}
            </Alert>
          )}

          <Paper sx={{ p: 3, mb: 3 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
              gap={2}
            >
              <Box>
                <Stack direction="row" spacing={1} mb={1}>
                  <Chip label={task.category} size="small" color="primary" />
                  <Chip label={`${task.priority || "Normal"} Priority`} size="small" variant="outlined" />
                  <Chip label={`Max ${task.max_score || 20} marks`} size="small" variant="outlined" />
                </Stack>
                <Typography variant="h5" fontWeight={800}>
                  {task.title}
                </Typography>
                <Typography fontSize="0.8rem" color="text.secondary" mt={0.5}>
                  Due: {new Date(task.due_date).toLocaleString()}
                </Typography>
              </Box>

              {role === "faculty" && (
                <Button
                  variant="outlined"
                  startIcon={<DownloadRounded />}
                  onClick={handleExport}
                >
                  Export Task Excel
                </Button>
              )}
            </Stack>

            <Divider sx={{ my: 2 }} />
            <Typography variant="body2">{task.description || "No description provided."}</Typography>
            {task.rubric && (
              <Alert severity="info" icon={<AutoAwesomeRounded />} sx={{ mt: 2 }}>
                <strong>Grading Rubric:</strong> {task.rubric}
              </Alert>
            )}
          </Paper>

          {role === "student" && (
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, md: 7 }}>
                {studentSubmission ? (
                  <Paper sx={{ p: 3 }}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                      <CheckCircleRounded color="success" />
                      <Typography fontWeight={700} fontSize="1rem">
                        Submission Recorded & Attendance Marked
                      </Typography>
                    </Stack>
                    <Typography fontSize="0.8rem" color="text.secondary" mb={2}>
                      Submitted {new Date(studentSubmission.submission_time).toLocaleString()}{" "}
                      {studentSubmission.is_late ? "(Late)" : "(On Time)"}
                    </Typography>
                    {studentSubmission.content && (
                      <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8fafc", mb: 2 }}>
                        <Typography fontSize="0.72rem" fontWeight={700} color="text.secondary">
                          YOUR NOTES
                        </Typography>
                        <Typography fontSize="0.85rem" mt={0.5}>
                          {studentSubmission.content}
                        </Typography>
                      </Paper>
                    )}
                    {studentSubmission.file_download_url && (
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<DownloadRounded />}
                        href={getSubmissionFileUrl(studentSubmission.id)}
                        target="_blank"
                      >
                        Download ({studentSubmission.file_name || "Attachment"})
                      </Button>
                    )}
                  </Paper>
                ) : (
                  <Paper sx={{ p: 3 }}>
                    <Typography fontWeight={700} fontSize="1rem" mb={2}>
                      Submit Your Work
                    </Typography>
                    <TextField
                      label="Solution Summary / Notes"
                      fullWidth
                      multiline
                      rows={5}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      sx={{ mb: 2 }}
                    />
                    <Box
                      sx={{
                        p: 2,
                        border: "1px dashed #cbd5e1",
                        borderRadius: 2,
                        mb: 2.5,
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={1.5}
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <UploadFileRounded color="primary" />
                          <Typography fontSize="0.82rem">
                            {file ? file.name : "Attach PDF, code, or worksheet"}
                          </Typography>
                        </Stack>
                        <Button component="label" size="small" variant="outlined">
                          Choose File
                          <input
                            type="file"
                            hidden
                            onChange={(e) => setFile(e.target.files[0] || null)}
                          />
                        </Button>
                      </Stack>
                    </Box>

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                      <Button
                        variant="outlined"
                        startIcon={<AutoAwesomeRounded />}
                        onClick={handleAiCoach}
                        disabled={coachLoading}
                      >
                        {coachLoading ? "Analyzing..." : "AI Pre-Submit Coach"}
                      </Button>
                      <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={submitting}
                        sx={{ flex: 1 }}
                      >
                        {submitting ? "Submitting..." : "Submit Task & Mark Attendance"}
                      </Button>
                    </Stack>
                  </Paper>
                )}
              </Grid>

              <Grid size={{ xs: 12, md: 5 }}>
                <Paper sx={{ p: 3, height: "100%" }}>
                  <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                    <AutoAwesomeRounded color="primary" />
                    <Typography fontWeight={700} fontSize="1rem">
                      {studentSubmission ? "Evaluation & AI Review" : "AI Pre-Submit Coach"}
                    </Typography>
                  </Stack>

                  {studentSubmission ? (
                    <Stack spacing={2}>
                      <Box>
                        <Typography fontSize="0.72rem" color="text.secondary" fontWeight={700}>
                          AI QUALITY ESTIMATE
                        </Typography>
                        <Typography variant="h4" fontWeight={800} color="primary.main">
                          {studentSubmission.ai_score ?? "--"}/100
                        </Typography>
                        <Typography fontSize="0.84rem" mt={0.5}>
                          {studentSubmission.ai_feedback}
                        </Typography>
                      </Box>
                      <Divider />
                      <Box>
                        <Typography fontSize="0.72rem" color="text.secondary" fontWeight={700}>
                          FACULTY GRADE
                        </Typography>
                        <Typography variant="h5" fontWeight={800}>
                          {studentSubmission.faculty_score != null
                            ? `${studentSubmission.faculty_score} / ${task.max_score || 20}`
                            : "Pending faculty review"}
                        </Typography>
                        {studentSubmission.faculty_remark && (
                          <Typography fontSize="0.82rem" color="text.secondary" mt={0.5}>
                            “{studentSubmission.faculty_remark}”
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  ) : aiPreview ? (
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Chip label={aiPreview.readinessLabel} color="primary" size="small" />
                        <Typography variant="h5" fontWeight={800}>
                          {aiPreview.score}/100
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={aiPreview.score}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                      {aiPreview.strengths?.map((s, i) => (
                        <Typography key={i} fontSize="0.82rem" color="#059669">
                          ✓ {s}
                        </Typography>
                      ))}
                      {aiPreview.improvements?.map((s, i) => (
                        <Typography key={i} fontSize="0.82rem" color="#d97706">
                          • {s}
                        </Typography>
                      ))}
                    </Stack>
                  ) : (
                    <Typography fontSize="0.84rem" color="text.secondary">
                      Run <strong>AI Pre-Submit Coach</strong> to check your draft for rubric
                      alignment and get improvement suggestions before submitting.
                    </Typography>
                  )}
                </Paper>
              </Grid>
            </Grid>
          )}

          {role === "faculty" && (
            <Paper sx={{ p: 3 }}>
              <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5 }}>
                <Tab label={`Submissions (${submissions.length})`} />
                <Tab label={`Attendance Roster (${rosterAttendance.length})`} />
              </Tabs>

              {tab === 0 && (
                <Stack spacing={2}>
                  {submissions.length === 0 ? (
                    <Typography color="text.secondary">No submissions yet.</Typography>
                  ) : (
                    submissions.map((s) => (
                      <Paper key={s.id} elevation={0} sx={{ p: 2.25 }}>
                        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" gap={2}>
                          <Box sx={{ flex: 1 }}>
                            <Stack direction="row" spacing={1} alignItems="center" mb={0.75}>
                              <Typography fontWeight={700}>
                                {s.name} ({s.id_number})
                              </Typography>
                              <Chip
                                label={s.is_late ? "Late" : "On Time"}
                                size="small"
                                color={s.is_late ? "warning" : "success"}
                              />
                              <Chip
                                label={`AI Score: ${s.ai_score ?? "--"}`}
                                size="small"
                                variant="outlined"
                              />
                              {s.similarity_score >= 45 && (
                                <Chip
                                  icon={<WarningAmberRounded fontSize="small" />}
                                  label={`${s.similarity_score}% Similarity`}
                                  size="small"
                                  color="error"
                                />
                              )}
                            </Stack>
                            <Typography fontSize="0.76rem" color="text.secondary">
                              Submitted {new Date(s.submission_time).toLocaleString()}
                            </Typography>
                            {s.content && (
                              <Typography fontSize="0.84rem" mt={1}>
                                {s.content}
                              </Typography>
                            )}
                            {s.file_download_url && (
                              <Button
                                size="small"
                                sx={{ mt: 1 }}
                                startIcon={<DownloadRounded />}
                                href={getSubmissionFileUrl(s.id)}
                                target="_blank"
                              >
                                {s.file_name || "Download Attachment"}
                              </Button>
                            )}
                          </Box>

                          <Stack spacing={1} sx={{ minWidth: { md: 240 } }}>
                            <TextField
                              size="small"
                              type="number"
                              label={`Marks (/ ${task.max_score || 20})`}
                              value={gradeMap[s.id]?.faculty_score ?? ""}
                              onChange={(e) =>
                                setGradeMap((prev) => ({
                                  ...prev,
                                  [s.id]: { ...prev[s.id], faculty_score: e.target.value },
                                }))
                              }
                            />
                            <TextField
                              size="small"
                              label="Remark"
                              value={gradeMap[s.id]?.faculty_remark ?? ""}
                              onChange={(e) =>
                                setGradeMap((prev) => ({
                                  ...prev,
                                  [s.id]: { ...prev[s.id], faculty_remark: e.target.value },
                                }))
                              }
                            />
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<SaveRounded />}
                              onClick={() => handleSaveGrade(s.id)}
                            >
                              Save Grade
                            </Button>
                          </Stack>
                        </Stack>
                      </Paper>
                    ))
                  )}
                </Stack>
              )}

              {tab === 1 && (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>ID Number</TableCell>
                        <TableCell>Student</TableCell>
                        <TableCell>Submitted</TableCell>
                        <TableCell>Attendance Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rosterAttendance.map((r) => (
                        <TableRow key={r.student_id}>
                          <TableCell className="mono-text">{r.id_number}</TableCell>
                          <TableCell>{r.name}</TableCell>
                          <TableCell>
                            {r.submission_time
                              ? new Date(r.submission_time).toLocaleDateString()
                              : "—"}
                          </TableCell>
                          <TableCell>
                            <Select
                              size="small"
                              value={r.attendance_status}
                              onChange={(e) => handleMarkAttendance(r.student_id, e.target.value)}
                            >
                              <MenuItem value="Present">Present</MenuItem>
                              <MenuItem value="Late">Late</MenuItem>
                              <MenuItem value="Excused">Excused</MenuItem>
                              <MenuItem value="Absent">Absent</MenuItem>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          )}
        </>
      )}
    </WorkspaceShell>
  );
}
