import React, { useState } from "react";
import {
  Box,
  Drawer,
  Typography,
  Stack,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  TextField,
  InputAdornment,
  IconButton,
  Avatar,
  Button,
  Chip,
  Paper,
} from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/authSlice";

const DRAWER_WIDTH = 248;

export default function WorkspaceShell({
  title,
  subtitle,
  searchValue = "",
  onSearchChange,
  onOpenChat,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { role, user } = useSelector((state) => state.auth);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isFaculty = role === "faculty";
  const accent = isFaculty ? "#0d9488" : "#2563eb";
  const softBg = isFaculty ? "#f0fdfa" : "#eff6ff";
  const softBorder = isFaculty ? "#ccfbf1" : "#dbeafe";

  const navItems = isFaculty
    ? [
        { label: "Dashboard", path: "/faculty", icon: <DashboardOutlinedIcon fontSize="small" /> },
        { label: "Manage Tasks", path: "/faculty/tasks", icon: <AssignmentOutlinedIcon fontSize="small" /> },
        { label: "Attendance", path: "/faculty/attendance", icon: <EventAvailableOutlinedIcon fontSize="small" /> },
        { label: "Submissions", path: "/faculty/submissions", icon: <UploadFileOutlinedIcon fontSize="small" /> },
        { label: "Analytics", path: "/faculty/analytics", icon: <InsightsOutlinedIcon fontSize="small" /> },
        { label: "Profile", path: "/faculty/profile", icon: <PersonOutlineOutlinedIcon fontSize="small" /> },
      ]
    : [
        { label: "Dashboard", path: "/student", icon: <DashboardOutlinedIcon fontSize="small" /> },
        { label: "My Tasks", path: "/student/tasks", icon: <AssignmentOutlinedIcon fontSize="small" /> },
        { label: "Attendance", path: "/student/attendance", icon: <EventAvailableOutlinedIcon fontSize="small" /> },
        { label: "Submissions", path: "/student/submissions", icon: <UploadFileOutlinedIcon fontSize="small" /> },
        { label: "Profile", path: "/student/profile", icon: <PersonOutlineOutlinedIcon fontSize="small" /> },
      ];

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const displayName = user?.name || "User";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";
  const code = isFaculty ? user?.faculty_code || "FACULTY" : user?.id_number || "STUDENT";

  const sidebarContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#ffffff",
        p: 2,
      }}
    >
      {/* Brand */}
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        sx={{ cursor: "pointer", mb: 2 }}
        onClick={() => navigate(isFaculty ? "/faculty" : "/student")}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 2,
            bgcolor: accent,
            color: "#fff",
            display: "grid",
            placeItems: "center",
          }}
        >
          <CheckCircleRoundedIcon fontSize="small" />
        </Box>
        <Box>
          <Typography fontWeight={800} fontSize="0.95rem" color="#0f172a" lineHeight={1.1}>
            PulseTask AI
          </Typography>
          <Typography fontSize="0.62rem" fontWeight={700} color="#64748b" letterSpacing="0.06em">
            TASK & ATTENDANCE
          </Typography>
        </Box>
      </Stack>

      {/* Locked Role Workspace Pill */}
      <Box
        sx={{
          px: 1.5,
          py: 0.85,
          mb: 2.5,
          borderRadius: 2,
          bgcolor: "#f8fafc",
          border: "1px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: accent }} />
        <Typography fontSize="0.78rem" fontWeight={600} color="#334155">
          {isFaculty ? "Faculty Workspace" : "Student Workspace"}
        </Typography>
      </Box>

      {/* Menu */}
      <Typography
        fontSize="0.68rem"
        fontWeight={700}
        color="#94a3b8"
        letterSpacing="0.06em"
        sx={{ px: 1, mb: 0.75 }}
      >
        MENU
      </Typography>

      <List dense disablePadding sx={{ flex: 1 }}>
        {navItems.map((item) => {
          const active =
            location.pathname === item.path ||
            (item.path === "/faculty/tasks" &&
              location.pathname.startsWith("/faculty/task"));
          return (
            <ListItemButton
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                bgcolor: active ? softBg : "transparent",
                color: active ? accent : "#475569",
                "&:hover": { bgcolor: active ? softBg : "#f8fafc" },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: active ? accent : "#64748b" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: "0.86rem",
                  fontWeight: active ? 700 : 500,
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Sidebar AI Assistant Promo Card */}
      <Paper
        elevation={0}
        sx={{
          p: 1.75,
          mb: 2,
          bgcolor: softBg,
          border: `1px solid ${softBorder}`,
          borderRadius: 2.5,
        }}
      >
        <Stack direction="row" spacing={0.75} alignItems="center" mb={0.5}>
          <AutoAwesomeOutlinedIcon sx={{ fontSize: 16, color: accent }} />
          <Typography fontSize="0.8rem" fontWeight={700} color="#0f172a">
            AI Assistant
          </Typography>
        </Stack>
        <Typography fontSize="0.72rem" color="#475569" lineHeight={1.45} mb={1}>
          {isFaculty
            ? "Spot weak attendance and late submissions early."
            : "Get study order suggestions based on your pending tasks."}
        </Typography>
        <Button
          size="small"
          onClick={() =>
            isFaculty ? navigate("/faculty/analytics") : onOpenChat?.()
          }
          sx={{
            p: 0,
            minWidth: 0,
            fontSize: "0.75rem",
            fontWeight: 700,
            color: accent,
          }}
        >
          {isFaculty ? "View AI analytics →" : "Ask PulseTask →"}
        </Button>
      </Paper>

      {/* User Footer */}
      <Box
        sx={{
          pt: 1.5,
          borderTop: "1px solid #e2e8f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: accent,
              fontSize: "0.78rem",
              fontWeight: 700,
            }}
          >
            {initials}
          </Avatar>
          <Box>
            <Typography fontSize="0.82rem" fontWeight={700} color="#0f172a" lineHeight={1.2}>
              {displayName}
            </Typography>
            <Typography fontSize="0.7rem" color="#64748b">
              {code}
            </Typography>
          </Box>
        </Stack>
        <IconButton size="small" onClick={handleLogout} title="Sign out">
          <LogoutRoundedIcon fontSize="small" sx={{ color: "#64748b" }} />
        </IconButton>
      </Box>
    </Box>
  );

  const todayFormatted = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f8fafc" }}>
      <Box
        component="nav"
        sx={{
          width: { md: DRAWER_WIDTH },
          flexShrink: { md: 0 },
          display: { xs: "none", md: "block" },
          borderRight: "1px solid #e2e8f0",
          bgcolor: "#ffffff",
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        {sidebarContent}
      </Box>

      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: "block", md: "none" } }}
        PaperProps={{ sx: { width: DRAWER_WIDTH } }}
      >
        {sidebarContent}
      </Drawer>

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Box
          component="header"
          sx={{
            bgcolor: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            px: { xs: 2, md: 3.5 },
            py: 1.5,
            position: "sticky",
            top: 0,
            zIndex: 30,
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <IconButton sx={{ display: { md: "none" } }} onClick={() => setMobileOpen(true)}>
                <MenuRoundedIcon />
              </IconButton>
              <Box>
                <Typography fontSize="1.05rem" fontWeight={700} color="#0f172a" lineHeight={1.2}>
                  {title}
                </Typography>
                <Typography fontSize="0.75rem" color="#64748b">
                  {subtitle || `${todayFormatted} · ${user?.semester || "Semester 5"}`}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.25} alignItems="center">
              {onSearchChange && (
                <TextField
                  size="small"
                  placeholder="Search..."
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  sx={{
                    width: { xs: 140, sm: 220 },
                    display: { xs: "none", sm: "block" },
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "#f8fafc",
                      fontSize: "0.82rem",
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon sx={{ fontSize: 17, color: "#94a3b8" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              )}

              <Chip
                label={isFaculty ? "Faculty" : "Student"}
                size="small"
                sx={{ bgcolor: softBg, color: accent, fontWeight: 700 }}
              />

              <Button
                size="small"
                variant="outlined"
                onClick={onOpenChat}
                startIcon={<AutoAwesomeOutlinedIcon />}
                sx={{ borderColor: "#cbd5e1", color: "#0f172a" }}
              >
                AI Copilot
              </Button>
            </Stack>
          </Stack>
        </Box>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3.5 }, maxWidth: 1320, width: "100%", mx: "auto" }}>
          {children}
        </Box>

        <Box
          component="footer"
          sx={{
            px: { xs: 2, md: 3.5 },
            py: 2,
            borderTop: "1px solid #e2e8f0",
            bgcolor: "#ffffff",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography fontSize="0.74rem" color="#64748b">
              PulseTask AI · Student Task & Attendance Management System
            </Typography>
            <Typography fontSize="0.74rem" color="#94a3b8">
              PostgreSQL + React PWA
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
