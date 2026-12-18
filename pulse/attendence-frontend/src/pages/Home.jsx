import React, { useState } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Stack,
  Grid2 as Grid,
  TextField,
  MenuItem,
  Alert,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
} from "@mui/material";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import OfflineBoltOutlinedIcon from "@mui/icons-material/OfflineBoltOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { demoLogin, submitDemoRequest } from "../api/api";
import { loginSuccess } from "../store/authSlice";

const BENTO_TOP = [
  {
    icon: <AutoAwesomeOutlinedIcon sx={{ color: "#818cf8" }} />,
    title: "AI Copilot & Study Assistant",
    desc: "Draft tasks, get readiness feedback and study help in seconds with a copilot tuned for coursework.",
    highlight: true,
  },
  {
    icon: <VerifiedUserOutlinedIcon sx={{ color: "#3b82f6" }} />,
    title: "Task-Verified Attendance",
    desc: "Attendance updates automatically when real work is submitted, so presence reflects actual effort.",
    highlight: false,
  },
];

const BENTO_BOTTOM = [
  {
    icon: <InsightsOutlinedIcon sx={{ color: "#818cf8" }} />,
    title: "Predictive Risk Analytics",
    desc: "Spot at-risk students early with attendance, submission and quality signals in one view.",
  },
  {
    icon: <OfflineBoltOutlinedIcon sx={{ color: "#0ea5e9" }} />,
    title: "Offline PWA Support",
    desc: "Keep drafting and submitting on weak campus Wi-Fi; everything syncs when you reconnect.",
  },
  {
    icon: <AssessmentOutlinedIcon sx={{ color: "#10b981" }} />,
    title: "Quality Scoring & Reports",
    desc: "Every submission gets AI quality scoring, rubrics and class-ready Excel export reports.",
  },
];

const FAQS = [
  {
    q: "How does task-verified attendance work?",
    a: "When a student submits an assigned task before the deadline, PulseTask AI automatically logs Present attendance for that checkpoint; late submissions are flagged Late, and faculty can override any status in the Attendance Register.",
  },
  {
    q: "Are the AI features free to run?",
    a: "Yes. PulseTask AI includes a built-in zero-key Smart AI engine for submission scoring, peer similarity checks, task generation, and chatbot insights, plus optional support for free-tier Gemini, Groq, or OpenRouter keys.",
  },
  {
    q: "Can we test both Student and Faculty views right away?",
    a: "Yes! Use the Live Student Demo or Live Faculty Demo buttons below, or sign up with your own Student or Faculty account.",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem("pulsetask_home_theme") || "dark"
  );
  const isDark = themeMode === "dark";

  const [demoLoading, setDemoLoading] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    campus_email: "",
    institution: "",
    role: "",
  });
  const [formStatus, setFormStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const toggleTheme = () => {
    setThemeMode((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("pulsetask_home_theme", next);
      return next;
    });
  };

  const handleQuickDemo = async (role) => {
    setDemoLoading(role);
    setFormStatus({ type: "", text: "" });
    try {
      const { data } = await demoLogin(role);
      if (!data?.token || !data?.role) {
        setFormStatus({ type: "error", text: "API backend did not return a valid session." });
        return;
      }
      dispatch(
        loginSuccess({
          token: data.token,
          role: data.role,
          id: data.id,
          user: data.user,
        })
      );
      navigate(role === "faculty" ? "/faculty" : "/student");
    } catch (err) {
      setFormStatus({
        type: "error",
        text: err.response?.data?.error || "Unable to launch demo session.",
      });
    } finally {
      setDemoLoading("");
    }
  };

  const handleDemoRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus({ type: "", text: "" });
    try {
      const { data } = await submitDemoRequest(form);
      setFormStatus({ type: "success", text: data.message });
      setForm({ full_name: "", campus_email: "", institution: "", role: "" });
    } catch (err) {
      setFormStatus({
        type: "error",
        text: err.response?.data?.error || "Could not submit request.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const palette = isDark
    ? {
      canvas: "#080c15",
      navBg: "rgba(8, 12, 21, 0.85)",
      gridLine: "rgba(255,255,255,0.035)",
      border: "rgba(255,255,255,0.08)",
      surface: "#111622",
      surfaceHighlight: "#111936",
      formSurface: "#111827",
      inputBg: "#090d16",
      text: "#f8fafc",
      muted: "#94a3b8",
      subtext: "#cbd5e1",
      faint: "#64748b",
      primaryCtaBg: "#ffffff",
      primaryCtaText: "#0f172a",
      primaryCtaHover: "#e2e8f0",
      secondaryBtnBg: "rgba(15, 23, 42, 0.65)",
      secondaryBtnBorder: "rgba(255,255,255,0.22)",
      heroScrim:
        "radial-gradient(ellipse 75% 58% at 50% 30%, rgba(99, 102, 241, 0.24), rgba(8, 12, 21, 0.88) 78%)",
    }
    : {
      canvas: "#f8fafc",
      navBg: "rgba(255, 255, 255, 0.86)",
      gridLine: "rgba(15, 23, 42, 0.045)",
      border: "#e2e8f0",
      surface: "#ffffff",
      surfaceHighlight: "#eef2ff",
      formSurface: "#ffffff",
      inputBg: "#f8fafc",
      text: "#0f172a",
      muted: "#475569",
      subtext: "#334155",
      faint: "#64748b",
      primaryCtaBg: "#4f46e5",
      primaryCtaText: "#ffffff",
      primaryCtaHover: "#4338ca",
      secondaryBtnBg: "rgba(255, 255, 255, 0.85)",
      secondaryBtnBorder: "#cbd5e1",
      heroScrim:
        "radial-gradient(ellipse 75% 58% at 50% 30%, rgba(99, 102, 241, 0.14), rgba(248, 250, 252, 0.86) 78%)",
    };

  const gridBg = {
    backgroundColor: palette.canvas,
    backgroundImage: `linear-gradient(${palette.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${palette.gridLine} 1px, transparent 1px)`,
    backgroundSize: "48px 48px",
    transition: "background-color 0.25s ease, color 0.25s ease",
  };

  return (
    <Box sx={{ ...gridBg, color: palette.text, minHeight: "100vh", position: "relative" }}>
      {/* Top Navbar */}
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backdropFilter: "blur(14px)",
          backgroundColor: palette.navBg,
          borderBottom: `1px solid ${palette.border}`,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ py: 1.75 }}
          >
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              sx={{ cursor: "pointer" }}
              onClick={() => navigate("/")}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 2,
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  color: "#fff",
                  fontSize: "0.95rem",
                }}
              >
                P
              </Box>
              <Typography fontWeight={700} fontSize="1rem" color={palette.text}>
                PulseTask AI
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={3.5}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              <Typography
                component="a"
                href="#hero"
                sx={{ color: palette.text, textDecoration: "none", fontSize: "0.9rem", fontWeight: 600 }}
              >
                Home
              </Typography>
              <Typography
                component="a"
                href="#features"
                sx={{ color: palette.muted, textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: palette.text } }}
              >
                Features
              </Typography>
              <Typography
                component="a"
                href="#demo"
                sx={{ color: palette.muted, textDecoration: "none", fontSize: "0.9rem", "&:hover": { color: palette.text } }}
              >
                Demo
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Tooltip title={`Switch to ${isDark ? "Light" : "Dark"} Theme`}>
                <IconButton
                  onClick={toggleTheme}
                  size="small"
                  sx={{
                    color: palette.subtext,
                    border: `1px solid ${palette.border}`,
                    borderRadius: 2,
                  }}
                >
                  {isDark ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Button
                size="small"
                onClick={() => navigate("/login")}
                sx={{ color: palette.subtext, textTransform: "none", fontWeight: 600 }}
              >
                Sign In
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={() => navigate("/signup")}
                sx={{
                  bgcolor: "#7b74ff",
                  color: "#fff",
                  px: 2,
                  py: 0.9,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#6860f5" },
                }}
              >
                Get Started
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* Hero Section with Subtle Background Photo Behind the Grid */}
      <Box
        id="hero"
        sx={{
          position: "relative",
          overflow: "hidden",
          py: { xs: 9, md: 13 },
          textAlign: "center",
          borderBottom: `1px solid ${palette.border}`,
        }}
      >
        {/* Layer 1: Campus Attendance Photo at low opacity */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/hero-campus.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: isDark ? 0.16 : 0.13,
            filter: isDark ? "saturate(0.75) contrast(1.05)" : "saturate(0.8)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
        {/* Layer 2: Grid lines + gradient scrim over image */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            backgroundImage: `${palette.heroScrim}, linear-gradient(${palette.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${palette.gridLine} 1px, transparent 1px)`,
            backgroundSize: "100% 100%, 48px 48px, 48px 48px",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />

        <Container maxWidth="md" sx={{ position: "relative", zIndex: 2 }}>
          <Box
            sx={{
              display: "inline-block",
              px: 2,
              py: 0.6,
              mb: 3,
              borderRadius: 99,
              bgcolor: isDark ? "rgba(123, 116, 255, 0.16)" : "rgba(79, 70, 229, 0.1)",
              border: `1px solid ${isDark ? "rgba(123, 116, 255, 0.35)" : "rgba(79, 70, 229, 0.25)"}`,
              color: isDark ? "#c7d2fe" : "#4338ca",
              fontSize: "0.78rem",
              fontWeight: 600,
            }}
          >
            AI task management for campus
          </Box>

          <Typography
            variant="h2"
            fontWeight={800}
            sx={{
              fontSize: { xs: "2.35rem", sm: "3.35rem", md: "4rem" },
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: palette.text,
            }}
          >
            Smarter tasks, verified attendance, better grades
          </Typography>

          <Typography
            variant="body1"
            sx={{
              mt: 3,
              mx: "auto",
              maxWidth: 640,
              color: palette.subtext,
              fontSize: { xs: "1rem", md: "1.1rem" },
              lineHeight: 1.65,
            }}
          >
            PulseTask AI turns every assignment into a clear path forward with
            task-verified attendance, an AI study copilot and predictive risk
            analytics—built for students and faculty.
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            justifyContent="center"
            sx={{ mt: 4.5 }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate("/signup")}
              sx={{
                bgcolor: palette.primaryCtaBg,
                color: palette.primaryCtaText,
                px: 3.5,
                py: 1.35,
                borderRadius: 2.5,
                fontWeight: 700,
                textTransform: "none",
                "&:hover": { bgcolor: palette.primaryCtaHover },
              }}
            >
              Create Free Account
            </Button>
            <Button
              variant="outlined"
              size="large"
              component="a"
              href="#demo"
              sx={{
                color: palette.text,
                borderColor: palette.secondaryBtnBorder,
                bgcolor: palette.secondaryBtnBg,
                px: 3.5,
                py: 1.35,
                borderRadius: 2.5,
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  borderColor: "#7b74ff",
                  bgcolor: isDark ? "rgba(30, 41, 59, 0.85)" : "#f1f5f9",
                },
              }}
            >
              Explore the Demo
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Section 2: See PulseTask AI in Action + Live Demo Launch */}
      <Box id="demo" sx={{ py: { xs: 8, md: 11 }, borderBottom: `1px solid ${palette.border}` }}>
        <Container maxWidth="lg">
          <Grid container spacing={5} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h3" fontWeight={800} sx={{ fontSize: { xs: "2rem", md: "2.6rem" }, mb: 2 }}>
                See PulseTask AI in action
              </Typography>
              <Typography sx={{ color: palette.muted, mb: 3.5, maxWidth: 460, lineHeight: 1.7 }}>
                Launch our interactive Student or Faculty workspace with live
                database records, or submit your campus details to register interest
                for your department.
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={2.5}>
                <Button
                  variant="contained"
                  startIcon={<BoltRoundedIcon />}
                  disabled={Boolean(demoLoading)}
                  onClick={() => handleQuickDemo("student")}
                  sx={{
                    bgcolor: "#2563eb",
                    color: "#fff",
                    textTransform: "none",
                    fontWeight: 700,
                    px: 2.5,
                    py: 1.2,
                    borderRadius: 2.5,
                    "&:hover": { bgcolor: "#1d4ed8" },
                  }}
                >
                  {demoLoading === "student" ? "Opening..." : "Live Student Demo"}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<BoltRoundedIcon />}
                  disabled={Boolean(demoLoading)}
                  onClick={() => handleQuickDemo("faculty")}
                  sx={{
                    bgcolor: "#0d9488",
                    color: "#fff",
                    textTransform: "none",
                    fontWeight: 700,
                    px: 2.5,
                    py: 1.2,
                    borderRadius: 2.5,
                    "&:hover": { bgcolor: "#0f766e" },
                  }}
                >
                  {demoLoading === "faculty" ? "Opening..." : "Live Faculty Demo"}
                </Button>
              </Stack>

              <Typography variant="caption" sx={{ color: palette.faint, display: "block" }}>
                Demo accounts operate inside strictly isolated Student and Faculty role permissions.
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Paper
                component="form"
                onSubmit={handleDemoRequest}
                sx={{
                  p: { xs: 3, sm: 4 },
                  bgcolor: palette.formSurface,
                  border: `1px solid ${palette.border}`,
                  borderRadius: 4,
                  color: palette.text,
                }}
              >
                {formStatus.text && (
                  <Alert severity={formStatus.type || "info"} sx={{ mb: 2 }}>
                    {formStatus.text}
                  </Alert>
                )}

                <Stack spacing={2.25}>
                  <Box>
                    <Typography variant="caption" sx={{ color: palette.subtext, fontWeight: 600, display: "block", mb: 0.75 }}>
                      Full name
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Enter your full name"
                      required
                      value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          bgcolor: palette.inputBg,
                          color: palette.text,
                          "& fieldset": { borderColor: palette.border },
                        },
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption" sx={{ color: palette.subtext, fontWeight: 600, display: "block", mb: 0.75 }}>
                      Campus email
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      type="email"
                      placeholder="Enter your campus email"
                      required
                      value={form.campus_email}
                      onChange={(e) => setForm({ ...form, campus_email: e.target.value })}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          bgcolor: palette.inputBg,
                          color: palette.text,
                          "& fieldset": { borderColor: palette.border },
                        },
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption" sx={{ color: palette.subtext, fontWeight: 600, display: "block", mb: 0.75 }}>
                      Institution
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Enter your university or college"
                      value={form.institution}
                      onChange={(e) => setForm({ ...form, institution: e.target.value })}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          bgcolor: palette.inputBg,
                          color: palette.text,
                          "& fieldset": { borderColor: palette.border },
                        },
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption" sx={{ color: palette.subtext, fontWeight: 600, display: "block", mb: 0.75 }}>
                      I am a
                    </Typography>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      SelectProps={{ displayEmpty: true }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          bgcolor: palette.inputBg,
                          color: palette.text,
                          "& fieldset": { borderColor: palette.border },
                        },
                      }}
                    >
                      <MenuItem value="" disabled>
                        Select your role
                      </MenuItem>
                      <MenuItem value="student">Student</MenuItem>
                      <MenuItem value="faculty">Faculty / Instructor</MenuItem>
                      <MenuItem value="admin">Department Coordinator</MenuItem>
                    </TextField>
                  </Box>

                  <Button
                    type="submit"
                    fullWidth
                    size="large"
                    disabled={submitting}
                    sx={{
                      mt: 1,
                      py: 1.35,
                      bgcolor: "#7b74ff",
                      color: "#fff",
                      fontWeight: 700,
                      textTransform: "none",
                      borderRadius: 2.5,
                      "&:hover": { bgcolor: "#6860f5" },
                    }}
                  >
                    {submitting ? "Sending..." : "Request a Demo"}
                  </Button>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Section 3: Everything your semester needs */}
      <Box id="features" sx={{ py: { xs: 8, md: 11 }, borderBottom: `1px solid ${palette.border}` }}>
        <Container maxWidth="lg">
          <Box textAlign="center" mb={6}>
            <Typography variant="h3" fontWeight={800} sx={{ fontSize: { xs: "1.9rem", md: "2.75rem" } }}>
              Everything your semester needs
            </Typography>
            <Typography sx={{ color: palette.muted, mt: 1.25 }}>
              One platform for tasks, attendance, insights and AI help.
            </Typography>
          </Box>

          <Grid container spacing={2.5} mb={2.5}>
            {BENTO_TOP.map((card) => (
              <Grid key={card.title} size={{ xs: 12, md: 6 }}>
                <Paper
                  sx={{
                    p: 3.5,
                    height: "100%",
                    borderRadius: 4,
                    bgcolor: card.highlight ? palette.surfaceHighlight : palette.surface,
                    border: card.highlight
                      ? "1px solid rgba(123, 116, 255, 0.55)"
                      : `1px solid ${palette.border}`,
                    boxShadow: card.highlight
                      ? "0 0 36px rgba(99, 102, 241, 0.14)"
                      : "none",
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: "rgba(99, 102, 241, 0.14)",
                      display: "grid",
                      placeItems: "center",
                      mb: 2.5,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={700} color={palette.text} mb={1}>
                    {card.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: palette.muted, lineHeight: 1.65 }}>
                    {card.desc}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2.5}>
            {BENTO_BOTTOM.map((card) => (
              <Grid key={card.title} size={{ xs: 12, md: 4 }}>
                <Paper
                  sx={{
                    p: 3.5,
                    height: "100%",
                    borderRadius: 4,
                    bgcolor: palette.surface,
                    border: `1px solid ${palette.border}`,
                  }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: 2.5,
                      bgcolor: "rgba(99, 102, 241, 0.12)",
                      display: "grid",
                      placeItems: "center",
                      mb: 2.25,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Typography variant="subtitle1" fontWeight={700} color={palette.text} mb={1}>
                    {card.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: palette.muted, lineHeight: 1.65 }}>
                    {card.desc}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FAQ Accordion */}
      <Box sx={{ py: { xs: 7, md: 9 }, borderBottom: `1px solid ${palette.border}` }}>
        <Container maxWidth="md">
          <Typography variant="h4" fontWeight={800} textAlign="center" mb={4}>
            Frequently asked questions
          </Typography>
          <Stack spacing={1.5}>
            {FAQS.map((item) => (
              <Accordion
                key={item.q}
                sx={{
                  bgcolor: palette.surface,
                  color: palette.text,
                  border: `1px solid ${palette.border}`,
                  borderRadius: "12px !important",
                  "&:before": { display: "none" },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: palette.muted }} />}>
                  <Typography fontWeight={600}>{item.q}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" sx={{ color: palette.muted, lineHeight: 1.65 }}>
                    {item.a}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* Bottom CTA */}
      <Box sx={{ py: { xs: 9, md: 12 }, textAlign: "center" }}>
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={800} sx={{ fontSize: { xs: "2rem", md: "3rem" } }}>
            Bring clarity to every course
          </Typography>
          <Typography sx={{ color: palette.muted, mt: 1.5, mb: 4 }}>
            Join the students and faculty already running smarter semesters with PulseTask AI.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate("/signup")}
            sx={{
              bgcolor: palette.primaryCtaBg,
              color: palette.primaryCtaText,
              px: 4,
              py: 1.4,
              borderRadius: 2.5,
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: palette.primaryCtaHover },
            }}
          >
            Get Started Free
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 3.5, borderTop: `1px solid ${palette.border}` }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="body2" sx={{ color: palette.faint }}>
              PulseTask AI · Student Task & Attendance Management System
            </Typography>
            <Typography variant="body2" sx={{ color: palette.faint }}>
              Full-Stack React + PostgreSQL PWA
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
