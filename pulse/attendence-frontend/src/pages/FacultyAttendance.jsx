import React, { useEffect, useState, useCallback } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  TextField,
  MenuItem,
  Chip,
  InputAdornment,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Alert,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  getSubjects,
  getSessionAttendance,
  saveSessionAttendance,
} from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";
import { RadialGauge } from "../components/Charts";

export default function FacultyAttendance({ onOpenChat }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState(1);
  const [sessionDate, setSessionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [roster, setRoster] = useState([]);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getSubjects()
      .then((res) => {
        const list = res.data || [];
        setSubjects(list);
        if (list.length) setSubjectId(list[0].id);
      })
      .catch(() => {});
  }, []);

  const loadRoster = useCallback(async () => {
    try {
      const { data } = await getSessionAttendance(subjectId, sessionDate);
      setRoster(data || []);
    } catch {}
  }, [subjectId, sessionDate]);

  useEffect(() => {
    loadRoster();
  }, [loadRoster]);

  const handleMark = async (studentId, nextStatus) => {
    if (!nextStatus) return;
    setRoster((prev) =>
      prev.map((r) =>
        r.student_id === studentId ? { ...r, status: nextStatus } : r
      )
    );
    try {
      await saveSessionAttendance({
        subject_id: subjectId,
        session_date: sessionDate,
        student_id: studentId,
        status: nextStatus,
        marked_by: localStorage.getItem("userId") || 1,
      });
      setNotice("Attendance saved.");
    } catch {}
  };

  const presentCount = roster.filter((r) => r.status === "Present").length;
  const absentCount = roster.filter((r) => r.status === "Absent").length;
  const lateCount = roster.filter((r) => r.status === "Late").length;
  const sessionPct = roster.length
    ? Math.round(((presentCount + lateCount) / roster.length) * 100)
    : 0;

  const currentSubjectObj = subjects.find((s) => Number(s.id) === Number(subjectId));
  const currentSubject = currentSubjectObj?.name || "Subject";
  const currentClass = currentSubjectObj?.class_name || "Class";

  const filtered = roster.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.id_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <WorkspaceShell
      title="Attendance Register"
      subtitle="Mark and review daily attendance for your classes"
      searchValue={search}
      onSearchChange={setSearch}
      onOpenChat={onOpenChat}
    >
      {notice && (
        <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}

      {/* 4 KPI Cards */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: "PRESENT TODAY", val: presentCount, sub: "Marked present", color: "#10b981" },
          { label: "ABSENT TODAY", val: absentCount, sub: "Needs follow-up", color: "#ef4444" },
          { label: "LATE ARRIVALS", val: lateCount, sub: "Counted as present", color: "#f59e0b" },
          {
            label: "SESSION ATTENDANCE",
            val: `${sessionPct}%`,
            sub: `Of ${roster.length} students`,
            color: "#0f172a",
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

      <Grid container spacing={2.5}>
        {/* Session Details Card */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="1rem" fontWeight={700} mb={2}>
                Session details
              </Typography>
              <Stack spacing={1.75} mb={3}>
                <TextField
                  size="small"
                  label="Class"
                  value={currentClass}
                  InputProps={{ readOnly: true }}
                  fullWidth
                />

                <TextField
                  select
                  size="small"
                  label="Subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  fullWidth
                >
                  {(subjects.length
                    ? subjects
                    : [{ id: 1, name: "Database Systems" }]
                  ).map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Session date"
                  type="date"
                  size="small"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                />
              </Stack>

              <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <RadialGauge
                  value={sessionPct}
                  size={126}
                  label="SESSION"
                  colorOverride="#0d9488"
                />
                <Typography fontSize="0.76rem" color="text.secondary" mt={1.25}>
                  {currentSubject} · {currentClass}
                </Typography>
              </Box>
            </Paper>

            <Paper sx={{ p: 2.5 }}>
              <Typography fontSize="0.9rem" fontWeight={700} mb={0.75}>
                Attendance rule
              </Typography>
              <Typography fontSize="0.76rem" color="text.secondary">
                Students marked <strong>Late</strong> are counted as present for the 75%
                university threshold, and task submissions automatically verify attendance.
              </Typography>
            </Paper>
          </Stack>
        </Grid>

        {/* Mark Attendance Roster */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 2.75 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
              mb={2.5}
            >
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Mark attendance
                </Typography>
                <Typography fontSize="0.78rem" color="text.secondary">
                  Toggle each student between Present, Absent or Late
                </Typography>
              </Box>
              <TextField
                size="small"
                placeholder="Find student..."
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
            </Stack>

            <Stack spacing={1.25}>
              {filtered.map((st) => (
                <Stack
                  key={st.student_id}
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1.25}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: "1px solid #e2e8f0",
                    bgcolor: "#ffffff",
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        bgcolor: "#f1f5f9",
                        display: "grid",
                        placeItems: "center",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                      }}
                    >
                      {st.name
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")}
                    </Box>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography fontWeight={700} fontSize="0.86rem">
                          {st.name}
                        </Typography>
                        {st.overall_pct < 75 && (
                          <Chip
                            label="Below 75%"
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: "0.66rem",
                              bgcolor: "#fef2f2",
                              color: "#dc2626",
                            }}
                          />
                        )}
                      </Stack>
                      <Typography fontSize="0.74rem" color="text.secondary">
                        {st.id_number} · overall {st.overall_pct}%
                      </Typography>
                    </Box>
                  </Stack>

                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={st.status}
                    onChange={(_, val) => handleMark(st.student_id, val)}
                  >
                    <ToggleButton
                      value="Present"
                      sx={{
                        "&.Mui-selected": {
                          bgcolor: "#10b981",
                          color: "#fff",
                          "&:hover": { bgcolor: "#059669" },
                        },
                      }}
                    >
                      Present
                    </ToggleButton>
                    <ToggleButton
                      value="Absent"
                      sx={{
                        "&.Mui-selected": {
                          bgcolor: "#ef4444",
                          color: "#fff",
                          "&:hover": { bgcolor: "#dc2626" },
                        },
                      }}
                    >
                      Absent
                    </ToggleButton>
                    <ToggleButton
                      value="Late"
                      sx={{
                        "&.Mui-selected": {
                          bgcolor: "#f59e0b",
                          color: "#fff",
                          "&:hover": { bgcolor: "#d97706" },
                        },
                      }}
                    >
                      Late
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </WorkspaceShell>
  );
}
