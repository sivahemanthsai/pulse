import React, { useEffect, useState } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Chip,
  LinearProgress,
  Box,
} from "@mui/material";
import { getStudentAnalytics } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";
import { RadialGauge, MonthlyTrendChart } from "../components/Charts";

export default function StudentAttendance({ onOpenChat }) {
  const studentId = localStorage.getItem("userId");
  const [data, setData] = useState(null);
  const [sessionFilter, setSessionFilter] = useState("All sessions");

  useEffect(() => {
    if (!studentId) return;
    getStudentAnalytics(studentId)
      .then((res) => setData(res.data))
      .catch(() => {});
  }, [studentId]);

  const stats = data || {
    attendancePercentage: 0,
    sessionsPresent: 0,
    totalSessions: 0,
    sessionsAbsent: 0,
    lateArrivals: 0,
    subjectWise: [],
    monthlyTrend: [],
    recentSessions: [],
  };

  const trend = stats.monthlyTrend || [];
  const bestMonth = trend.length
    ? [...trend].sort((a, b) => b.pct - a.pct)[0]
    : null;
  const lowestMonth = trend.length
    ? [...trend].sort((a, b) => a.pct - b.pct)[0]
    : null;

  const filteredSessions = (stats.recentSessions || []).filter((s) => {
    if (sessionFilter === "All sessions") return true;
    return s.status === sessionFilter;
  });

  return (
    <WorkspaceShell
      title="Attendance"
      subtitle="Live subject-wise and session attendance record · Minimum requirement 75%"
      onOpenChat={onOpenChat}
    >
      <Grid container spacing={2} mb={3}>
        {[
          {
            label: "OVERALL ATTENDANCE",
            val: `${stats.attendancePercentage}%`,
            sub: stats.totalSessions > 0 ? "Target >= 75%" : "No records yet",
            color: stats.attendancePercentage >= 75 ? "#10b981" : "#f59e0b",
          },
          {
            label: "CHECKPOINTS ATTENDED",
            val: stats.sessionsPresent,
            sub: `of ${stats.totalSessions} recorded`,
            color: "#0f172a",
          },
          {
            label: "SESSIONS ABSENT",
            val: stats.sessionsAbsent,
            sub: "Unattended checkpoints",
            color: "#ef4444",
          },
          {
            label: "LATE SUBMISSIONS / ARRIVALS",
            val: stats.lateArrivals,
            sub: "Counted as present",
            color: "#f59e0b",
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
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper sx={{ p: 2.75, height: "100%" }}>
            <Typography fontSize="1rem" fontWeight={700}>
              This semester
            </Typography>
            <Typography fontSize="0.78rem" color="text.secondary" mb={2.5}>
              Across {(stats.subjectWise || []).length} subjects and {stats.totalSessions} recorded checkpoints
            </Typography>

            <Box sx={{ display: "flex", justifyContent: "center", mb: 2.5 }}>
              <RadialGauge
                value={stats.attendancePercentage}
                size={136}
                label="OVERALL"
                sublabel={`${stats.sessionsPresent} attended`}
              />
            </Box>

            <Stack direction="row" justifyContent="space-between" mb={0.5}>
              <Typography fontSize="0.78rem" color="text.secondary">
                University Threshold
              </Typography>
              <Typography fontSize="0.78rem" fontWeight={700}>
                75% ({Math.ceil(stats.totalSessions * 0.75)} of {stats.totalSessions})
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.min(100, stats.attendancePercentage)}
              sx={{ height: 7, borderRadius: 4, mb: 1.5, bgcolor: "#f1f5f9" }}
            />
            <Typography fontSize="0.76rem" color="text.secondary">
              {stats.totalSessions === 0
                ? "Submit tasks or wait for faculty roll-call to start building your attendance history."
                : stats.attendancePercentage >= 75
                ? "You are currently above the 75% attendance threshold."
                : "Your attendance is below 75%. Complete pending tasks and attend upcoming sessions."}
            </Typography>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper sx={{ p: 2.75, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Monthly trend
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Computed from recorded attendance dates
                </Typography>
              </Box>
              {trend.length > 0 && (
                <Chip
                  label={stats.attendancePercentage >= 75 ? "On track" : "Needs attention"}
                  size="small"
                  sx={{
                    bgcolor: stats.attendancePercentage >= 75 ? "#ecfdf5" : "#fffbeb",
                    color: stats.attendancePercentage >= 75 ? "#059669" : "#d97706",
                    fontWeight: 700,
                  }}
                />
              )}
            </Stack>

            {trend.length > 0 ? (
              <MonthlyTrendChart data={trend} strokeColor="#2563eb" />
            ) : (
              <Typography fontSize="0.85rem" color="text.secondary" py={6} textAlign="center">
                No monthly attendance history recorded yet.
              </Typography>
            )}

            <Grid container spacing={2} mt={1.5} pt={1.5} borderTop="1px solid #f1f5f9">
              <Grid size={{ xs: 4 }}>
                <Typography fontSize="0.68rem" fontWeight={700} color="text.secondary">
                  BEST MONTH
                </Typography>
                <Typography fontWeight={700} fontSize="0.9rem">
                  {bestMonth ? `${bestMonth.month} · ${bestMonth.pct}%` : "—"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <Typography fontSize="0.68rem" fontWeight={700} color="text.secondary">
                  LOWEST MONTH
                </Typography>
                <Typography fontWeight={700} fontSize="0.9rem">
                  {lowestMonth ? `${lowestMonth.month} · ${lowestMonth.pct}%` : "—"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 4 }}>
                <Typography fontSize="0.68rem" fontWeight={700} color="text.secondary">
                  PENDING TASKS
                </Typography>
                <Typography fontWeight={700} fontSize="0.9rem">
                  {stats.pendingCount ?? 0} remaining
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2.75, mb: 3 }}>
        <Typography fontSize="1rem" fontWeight={700} mb={0.25}>
          Subject-wise attendance
        </Typography>
        <Typography fontSize="0.78rem" color="text.secondary" mb={2.5}>
          Calculated from submitted tasks and faculty session registers
        </Typography>

        <Stack spacing={2}>
          {(stats.subjectWise || []).map((sub) => (
            <Grid container key={sub.id} spacing={2} alignItems="center">
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography fontWeight={700} fontSize="0.88rem">
                  {sub.name}
                </Typography>
                <Typography fontSize="0.74rem" color="text.secondary">
                  {sub.facultyName}
                </Typography>
              </Grid>
              <Grid size={{ xs: 8, sm: 5 }}>
                <LinearProgress
                  variant="determinate"
                  value={sub.percentage}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: "#f1f5f9",
                    "& .MuiLinearProgress-bar": {
                      bgcolor:
                        sub.status === "Good"
                          ? "#10b981"
                          : sub.status === "Watch"
                          ? "#f59e0b"
                          : sub.status === "No Data"
                          ? "#94a3b8"
                          : "#ef4444",
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 4, sm: 3 }}>
                <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                  <Typography fontSize="0.8rem" fontWeight={700}>
                    {sub.present}/{sub.total} ({sub.percentage}%)
                  </Typography>
                  <Chip
                    label={sub.status}
                    size="small"
                    sx={{
                      bgcolor:
                        sub.status === "Good"
                          ? "#ecfdf5"
                          : sub.status === "Watch"
                          ? "#fffbeb"
                          : sub.status === "No Data"
                          ? "#f1f5f9"
                          : "#fef2f2",
                      color:
                        sub.status === "Good"
                          ? "#059669"
                          : sub.status === "Watch"
                          ? "#d97706"
                          : sub.status === "No Data"
                          ? "#64748b"
                          : "#dc2626",
                    }}
                  />
                </Stack>
              </Grid>
            </Grid>
          ))}
        </Stack>
      </Paper>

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
              Recent sessions & task logs
            </Typography>
            <Typography fontSize="0.78rem" color="text.secondary">
              Latest database attendance entries
            </Typography>
          </Box>
          <Stack direction="row" spacing={0.75}>
            {["All sessions", "Present", "Absent", "Late"].map((f) => (
              <Chip
                key={f}
                label={f}
                size="small"
                clickable
                onClick={() => setSessionFilter(f)}
                sx={{
                  bgcolor: sessionFilter === f ? "#2563eb" : "#f1f5f9",
                  color: sessionFilter === f ? "#fff" : "#475569",
                }}
              />
            ))}
          </Stack>
        </Stack>

        <Stack spacing={1}>
          {filteredSessions.length === 0 ? (
            <Typography fontSize="0.84rem" color="text.secondary" py={2}>
              No attendance records yet.
            </Typography>
          ) : (
            filteredSessions.map((ses, idx) => (
              <Stack
                key={ses.id || idx}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ p: 1.5, borderRadius: 2, border: "1px solid #f1f5f9" }}
              >
                <Box>
                  <Typography fontWeight={700} fontSize="0.88rem">
                    {ses.subject}
                  </Typography>
                  <Typography fontSize="0.74rem" color="text.secondary">
                    {ses.date} {ses.remarks ? `· ${ses.remarks}` : ""}
                  </Typography>
                </Box>
                <Chip
                  label={ses.status}
                  size="small"
                  sx={{
                    bgcolor:
                      ses.status === "Present"
                        ? "#ecfdf5"
                        : ses.status === "Late"
                        ? "#fffbeb"
                        : "#fef2f2",
                    color:
                      ses.status === "Present"
                        ? "#059669"
                        : ses.status === "Late"
                        ? "#d97706"
                        : "#dc2626",
                  }}
                />
              </Stack>
            ))
          )}
        </Stack>
      </Paper>
    </WorkspaceShell>
  );
}
