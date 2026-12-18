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
import { getProfile, updateProfile, getStudentAnalytics } from "../api/api";
import { loginSuccess } from "../store/authSlice";
import WorkspaceShell from "../components/WorkspaceShell";

export default function StudentProfile({ onOpenChat }) {
  const dispatch = useDispatch();
  const { token, role, user } = useSelector((state) => state.auth);
  const userId = localStorage.getItem("userId") || 1;

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    id_number: user?.id_number || "",
    department: user?.department || "",
    semester: user?.semester || "",
  });
  const [prefs, setPrefs] = useState({
    deadlineReminders: true,
    attendanceWarnings: true,
    aiStudySuggestions: true,
    emailDigest: false,
  });
  const [subjects, setSubjects] = useState([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getProfile("student", userId)
      .then((res) => {
        const u = res.data;
        setForm({
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
          id_number: u.id_number || "",
          department: u.department || "",
          semester: u.semester || "",
        });
        if (u.notification_prefs) setPrefs(u.notification_prefs);
      })
      .catch(() => {});

    getStudentAnalytics(userId)
      .then((res) => setSubjects(res.data?.subjectWise || []))
      .catch(() => {});
  }, [userId]);

  const handleSave = async () => {
    try {
      const { data } = await updateProfile("student", userId, {
        ...form,
        notification_prefs: prefs,
      });
      dispatch(loginSuccess({ token, role, id: userId, user: data.user }));
      setNotice("Profile & notification preferences saved!");
    } catch {
      setNotice("Failed to save profile.");
    }
  };

  return (
    <WorkspaceShell
      title="My Profile"
      subtitle="Personal details and account preferences"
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
                  bgcolor: "#2563eb",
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
                {form.id_number} · B.Sc {form.department}
              </Typography>
              <Chip
                label="Active student"
                size="small"
                sx={{ bgcolor: "#ecfdf5", color: "#059669", fontWeight: 700 }}
              />
              <Divider sx={{ my: 2 }} />
              <Stack spacing={1}>
                {[
                  { k: "Batch", v: user?.batch || "2021 - 2025" },
                  { k: "Mentor", v: user?.mentor_name || "Dr. Meera Nair" },
                  { k: "Advisor", v: user?.advisor_name || "Prof. Arjun Rao" },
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
              <Typography fontSize="0.95rem" fontWeight={700} mb={2}>
                Semester snapshot
              </Typography>
              <Stack spacing={1.5}>
                {subjects.map((sub) => (
                  <Box key={sub.id}>
                    <Stack direction="row" justifyContent="space-between" mb={0.4}>
                      <Typography fontSize="0.78rem" fontWeight={600}>
                        {sub.name}
                      </Typography>
                      <Typography fontSize="0.78rem" fontWeight={700}>
                        {sub.percentage}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={sub.percentage}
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
                Personal information
              </Typography>
              <Typography fontSize="0.78rem" color="text.secondary" mb={2.5}>
                Keep your contact details up to date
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
                    label="Phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Student ID"
                    value={form.id_number}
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
                    label="Semester"
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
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
                Notification preferences
              </Typography>
              <Typography fontSize="0.78rem" color="text.secondary" mb={2}>
                Choose when PulseTask AI should alert you
              </Typography>

              <Stack spacing={1.75}>
                {[
                  {
                    key: "deadlineReminders",
                    title: "Task deadline reminders",
                    desc: "Alert 24 hours before a task is due",
                  },
                  {
                    key: "attendanceWarnings",
                    title: "Attendance warnings",
                    desc: "Notify if any subject drops below 75%",
                  },
                  {
                    key: "aiStudySuggestions",
                    title: "AI study suggestions",
                    desc: "Weekly plan based on pending work",
                  },
                  {
                    key: "emailDigest",
                    title: "Email digest",
                    desc: "Sunday summary sent to college email",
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
