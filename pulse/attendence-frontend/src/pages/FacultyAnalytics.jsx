import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Chip,
  LinearProgress,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Box,
} from "@mui/material";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import {
  getFacultyAnalytics,
  exportAllAttendance,
  getAiAnalyticsInsights,
} from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";
import { SubjectStackedChart, MonthlyTrendChart } from "../components/Charts";

export default function FacultyAnalytics({ onOpenChat }) {
  const [data, setData] = useState(null);
  const [aiInsights, setAiInsights] = useState([]);
  const [aiNarrative, setAiNarrative] = useState("");
  const [aiProvider, setAiProvider] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const loadInsights = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await getAiAnalyticsInsights();
      setAiInsights(res.data?.insights || []);
      setAiNarrative(res.data?.aiNarrative || "");
      setAiProvider(res.data?.provider || "pulsetask-smart-ai");
    } catch {}
    setAiLoading(false);
  }, []);

  useEffect(() => {
    getFacultyAnalytics()
      .then((res) => setData(res.data))
      .catch(() => {});
    loadInsights();
  }, [loadInsights]);

  const handleExportReport = async () => {
    const res = await exportAllAttendance();
    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "pulsetask_class_attendance_report.xlsx");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const summary = data?.summary || {
    avgTaskCompletion: 0,
    overallAttendanceRate: 0,
    avgMarks: 0,
    atRiskCount: 0,
  };

  return (
    <WorkspaceShell
      title="Analytics"
      subtitle="Live class performance, attendance and AI insights"
      onOpenChat={onOpenChat}
    >
      <Grid container spacing={2} mb={3}>
        {[
          {
            label: "AVG. TASK COMPLETION",
            val: `${summary.avgTaskCompletion}%`,
            sub: `${summary.totalSubmissions || 0} total submissions`,
            color: "#0f172a",
          },
          {
            label: "AVG. ATTENDANCE",
            val: `${summary.overallAttendanceRate}%`,
            sub: `${summary.totalStudents || 0} enrolled students`,
            color: "#10b981",
          },
          {
            label: "AVG. GRADED MARKS",
            val: summary.avgMarks || "—",
            sub: "Reviewed submissions",
            color: "#2563eb",
          },
          {
            label: "STUDENTS AT RISK",
            val: summary.atRiskCount,
            sub: "Below 75% attendance",
            color: summary.atRiskCount > 0 ? "#ef4444" : "#10b981",
          },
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

      <Grid container spacing={2.5} mb={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.75, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Submission status by subject
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Live on-time, late and missing counts
                </Typography>
              </Box>
              <Chip label="Live DB" size="small" />
            </Stack>
            <SubjectStackedChart data={data?.subjectPerformance || []} />
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2.75, height: "100%" }}>
            <Typography fontSize="1rem" fontWeight={700}>
              Grade distribution
            </Typography>
            <Typography fontSize="0.78rem" color="text.secondary" mb={2.5}>
              Computed from faculty-reviewed submissions
            </Typography>

            <Stack spacing={2}>
              {(data?.gradeDistribution || []).map((g) => (
                <Box key={g.label}>
                  <Stack direction="row" justifyContent="space-between" mb={0.5}>
                    <Typography fontSize="0.82rem" fontWeight={600}>
                      {g.label}
                    </Typography>
                    <Typography fontSize="0.82rem" fontWeight={700}>
                      {g.pct}%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={g.pct}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: "#f1f5f9",
                      "& .MuiLinearProgress-bar": { bgcolor: g.color },
                    }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2.5} mb={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.75, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Attendance trend
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Attendance rate across recorded dates
                </Typography>
              </Box>
            </Stack>
            {(data?.monthlyTrend || []).length > 0 ? (
              <MonthlyTrendChart data={data.monthlyTrend} strokeColor="#0d9488" />
            ) : (
              <Typography fontSize="0.84rem" color="text.secondary" py={6} textAlign="center">
                Record task submissions or daily sessions to view attendance trends.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2.75, height: "100%", display: "flex", flexDirection: "column" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AutoAwesomeOutlinedIcon sx={{ color: "#0d9488" }} fontSize="small" />
                <Typography fontSize="1rem" fontWeight={700}>
                  AI analytics summary
                </Typography>
              </Stack>
              <Button
                size="small"
                startIcon={<RefreshRoundedIcon />}
                onClick={loadInsights}
                disabled={aiLoading}
              >
                {aiLoading ? "Analyzing..." : "Refresh AI"}
              </Button>
            </Stack>
            <Typography fontSize="0.74rem" color="text.secondary" mb={1.75}>
              Live analysis ({aiProvider || "pulsetask-smart-ai"})
            </Typography>

            <Stack spacing={1.25} sx={{ flex: 1 }}>
              {aiInsights.map((ins, idx) => (
                <Alert key={idx} severity={ins.severity || "info"} icon={false}>
                  <Typography fontSize="0.8rem" fontWeight={700}>
                    {ins.title}
                  </Typography>
                  <Typography fontSize="0.74rem">{ins.detail}</Typography>
                </Alert>
              ))}

              {aiNarrative && (
                <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#f0fdfa", borderColor: "#ccfbf1" }}>
                  <Typography fontSize="0.72rem" fontWeight={700} color="#0f766e" mb={0.5}>
                    LLM EXECUTIVE SUMMARY
                  </Typography>
                  <Typography fontSize="0.76rem" color="#1e293b" sx={{ whiteSpace: "pre-line" }}>
                    {aiNarrative}
                  </Typography>
                </Paper>
              )}
            </Stack>

            <Stack direction="row" spacing={1} mt={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<DownloadOutlinedIcon />}
                onClick={handleExportReport}
                sx={{ color: "#0f172a", borderColor: "#cbd5e1" }}
              >
                Excel report
              </Button>
              <Button
                fullWidth
                variant="contained"
                startIcon={<AutoAwesomeOutlinedIcon />}
                onClick={onOpenChat}
              >
                Ask AI Copilot
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.75 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography fontSize="1rem" fontWeight={700}>
              Subject performance
            </Typography>
            <Typography fontSize="0.78rem" color="text.secondary">
              Comparison across all subjects in database
            </Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            startIcon={<DownloadOutlinedIcon />}
            onClick={handleExportReport}
          >
            Export Excel
          </Button>
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Subject</TableCell>
                <TableCell>Students</TableCell>
                <TableCell>Attendance</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell>Avg. Marks</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(data?.subjectPerformance || []).map((sb) => (
                <TableRow key={sb.id} hover>
                  <TableCell>
                    <Typography fontWeight={700} fontSize="0.86rem">
                      {sb.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{sb.studentsCount}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 130 }}>
                      <LinearProgress
                        variant="determinate"
                        value={sb.attendanceRate}
                        sx={{
                          flex: 1,
                          height: 6,
                          borderRadius: 4,
                          bgcolor: "#f1f5f9",
                          "& .MuiLinearProgress-bar": {
                            bgcolor: sb.attendanceRate >= 80 ? "#10b981" : "#f59e0b",
                          },
                        }}
                      />
                      <Typography fontSize="0.78rem" fontWeight={700}>
                        {sb.attendanceRate}%
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {sb.submittedCount}/{sb.expectedCount}
                  </TableCell>
                  <TableCell>{sb.avgMarks || "—"}</TableCell>
                  <TableCell>
                    <Chip
                      label={sb.status}
                      size="small"
                      sx={{
                        bgcolor:
                          sb.status === "Good"
                            ? "#ecfdf5"
                            : sb.status === "Watch"
                            ? "#fffbeb"
                            : sb.status === "No Data"
                            ? "#f1f5f9"
                            : "#fef2f2",
                        color:
                          sb.status === "Good"
                            ? "#059669"
                            : sb.status === "Watch"
                            ? "#d97706"
                            : sb.status === "No Data"
                            ? "#64748b"
                            : "#dc2626",
                      }}
                    />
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
