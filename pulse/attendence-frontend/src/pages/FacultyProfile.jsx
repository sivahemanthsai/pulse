import React, { useEffect, useState } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  Stack,
  Avatar,
  Chip,
  Divider,
  LinearProgress,
  TextField,
  Button,
  Switch,
  Alert,
  Box,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import { getProfile, updateProfile, getFacultyAnalytics } from "../api/api";
import { loginSuccess } from "../store/authSlice";
import WorkspaceShell from "../components/WorkspaceShell";

export default function FacultyProfile({ onOpenChat }) {
  const dispatch = useDispatch();
  const { token, role, user } = useSelector((state) => state.auth);
  const userId = localStorage.getItem("userId") || 1;

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    faculty_code: user?.faculty_code || "",
    department: user?.department || "",
    cabin: user?.cabin || "",
  });
  const [prefs, setPrefs] = useState({
    submissionReminders: true,
    lateAlerts: true,
    weeklyDigest: true,
  });
  const [subjects, setSubjects] = useState([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getProfile("faculty", userId)
      .then((res) => {
        const u = res.data;
        setForm({
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
          faculty_code: u.faculty_code || "FAC-0112",
          department: u.department || "",
          cabin: u.cabin || "",
        });
        if (u.notification_prefs) setPrefs(u.notification_prefs);
      })
      .catch(() => {});

    getFacultyAnalytics()
      .then((res) => setSubjects(res.data?.subjectPerformance || []))
      .catch(() => {});
  }, [userId]);

  const handleSave = async () => {
    try {
      const { data } = await updateProfile("faculty", userId, {
        ...form,
        notification_prefs: prefs,
      });
      dispatch(loginSuccess({ token, role, id: userId, user: data.user }));
      setNotice("Faculty account details saved!");
    } catch {
      setNotice("Failed to save profile.");
    }
  };

  return (
    <WorkspaceShell
      title="Faculty Profile"
      subtitle="Your account, subjects and notification settings"
      onOpenChat={onOpenChat}
    >
      {notice && (
        <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2.5 }}>
          {notice}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 3, textAlign: "center" }}>
              <Avatar
                sx={{
                  width: 68,
                  height: 68,
                  mx: "auto",
                  mb: 1.5,
                  bgcolor: "#0d9488",
                  fontSize: "1.4rem",
                  fontWeight: 800,
                }}
              >
                {form.name.slice(0, 2).toUpperCase()}
              </Avatar>
              <Typography variant="h6" fontWeight={800}>
                {form.name}
              </Typography>
              <Typography fontSize="0.8rem" color="text.secondary" mb={1.5}>
                Assistant Professor · {form.faculty_code}
              </Typography>
              <Chip
                label="Faculty account"
                size="small"
                sx={{ bgcolor: "#f0fdfa", color: "#0d9488", fontWeight: 700 }}
              />
              <Divider sx={{ my: 2 }} />
              <Stack spacing={1}>
                {[
                  { k: "Department", v: form.department || "—" },
                  { k: "Subjects", v: subjects.map((s) => s.name).join(", ") || "None" },
                  { k: "Cabin", v: form.cabin || "—" },
                ].map((item) => (
                  <Stack key={item.k} direction="row" justifyContent="space-between">
                    <Typography fontSize="0.78rem" color="text.secondary">
                      {item.k}
                    </Typography>
                    <Typography fontSize="0.78rem" fontWeight={600}>
                      {item.v}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>

            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="0.95rem" fontWeight={700} mb={1.5}>
                Subjects handled
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={0.75} mb={2}>
                {subjects.map((sb) => (
                  <Chip
                    key={sb.id}
                    label={sb.name}
                    size="small"
                    sx={{ bgcolor: "#f0fdfa", color: "#0f766e" }}
                  />
                ))}
              </Stack>
              <Stack spacing={1.5}>
                {subjects.slice(0, 3).map((sb) => (
                  <Box key={sb.id}>
                    <Stack direction="row" justifyContent="space-between" mb={0.4}>
                      <Typography fontSize="0.78rem" fontWeight={600}>
                        {sb.name}
                      </Typography>
                      <Typography fontSize="0.78rem" fontWeight={700}>
                        {sb.attendanceRate}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={sb.attendanceRate}
                      sx={{ height: 6, borderRadius: 4, bgcolor: "#f1f5f9" }}
                    />
                  </Box>
                ))}
              </Stack>
            </Paper>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 3 }}>
              <Typography fontSize="1rem" fontWeight={700}>
                Account details
              </Typography>
              <Typography fontSize="0.78rem" color="text.secondary" mb={2.5}>
                Visible to the department office
              </Typography>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="College email"
                    value={form.email}
                    disabled
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Phone number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Faculty ID"
                    value={form.faculty_code}
                    disabled
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Department"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Cabin / office"
                    value={form.cabin}
                    onChange={(e) => setForm({ ...form, cabin: e.target.value })}
                  />
                </Grid>
              </Grid>

              <Stack direction="row" justifyContent="flex-end" mt={2.5}>
                <Button variant="contained" onClick={handleSave}>
                  Save changes
                </Button>
              </Stack>
            </Paper>

            <Paper sx={{ p: 3 }}>
              <Typography fontSize="1rem" fontWeight={700}>
                Notification settings
              </Typography>
              <Typography fontSize="0.78rem" color="text.secondary" mb={2}>
                Choose which class alerts reach you
              </Typography>

              <Stack spacing={1.75}>
                {[
                  {
                    key: "submissionReminders",
                    title: "Submission reminders",
                    desc: "Notify when a deadline is 24 hours away",
                  },
                  {
                    key: "lateAlerts",
                    title: "Late submission alerts",
                    desc: "Notify when a student submits after the deadline",
                  },
                  {
                    key: "weeklyDigest",
                    title: "Weekly class digest",
                    desc: "Attendance and completion summary every Monday",
                  },
                ].map((item) => (
                  <Stack
                    key={item.key}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box>
                      <Typography fontSize="0.86rem" fontWeight={700}>
                        {item.title}
                      </Typography>
                      <Typography fontSize="0.74rem" color="text.secondary">
                        {item.desc}
                      </Typography>
                    </Box>
                    <Switch
                      checked={Boolean(prefs[item.key])}
                      onChange={(e) =>
                        setPrefs({ ...prefs, [item.key]: e.target.checked })
                      }
                    />
                  </Stack>
                ))}
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </WorkspaceShell>
  );
}
