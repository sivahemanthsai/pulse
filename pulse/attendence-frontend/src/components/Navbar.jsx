import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Tooltip,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  alpha,
  useTheme,
} from "@mui/material";
import DarkModeRounded from "@mui/icons-material/DarkModeRounded";
import LightModeRounded from "@mui/icons-material/LightModeRounded";
import AddTaskRounded from "@mui/icons-material/AddTaskRounded";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import InstallMobileRounded from "@mui/icons-material/InstallMobileRounded";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import WifiOffRounded from "@mui/icons-material/WifiOffRounded";
import CloudDoneRounded from "@mui/icons-material/CloudDoneRounded";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import { getHealth } from "../api/api";

export default function Navbar({ mode, toggleMode, onOpenChat }) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const theme = useTheme();
  const { token, role, user } = useSelector((state) => state.auth);

  const [anchorEl, setAnchorEl] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [dataMode, setDataMode] = useState("");

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    getHealth()
      .then((res) => setDataMode(res.data?.dataMode || "demo"))
      .catch(() => {});

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleLogout = () => {
    setAnchorEl(null);
    dispatch(logout());
    navigate("/login");
  };

  const displayName = user?.name || (role === "faculty" ? "Faculty" : "Student");

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backdropFilter: "blur(14px)",
        backgroundColor: alpha(theme.palette.background.paper, 0.78),
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: theme.palette.text.primary,
        mb: 3,
      }}
    >
      <Toolbar sx={{ maxWidth: 1320, width: "100%", mx: "auto", gap: 1 }}>
        {/* Brand */}
        <Box
          onClick={() =>
            navigate(token ? (role === "faculty" ? "/faculty" : "/student") : "/login")
          }
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            cursor: "pointer",
            mr: "auto",
          }}
        >
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2.5,
              background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
              display: "grid",
              placeItems: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: "1rem",
              boxShadow: "0 6px 16px -4px rgba(79,70,229,0.55)",
            }}
          >
            P
          </Box>
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={800}
              sx={{ lineHeight: 1.1, letterSpacing: "-0.02em" }}
            >
              PulseTask{" "}
              <Box component="span" sx={{ color: "primary.main" }}>
                AI
              </Box>
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: { xs: "none", sm: "block" }, fontSize: "0.68rem" }}
            >
              Smart Task-Driven Attendance PWA
            </Typography>
          </Box>
        </Box>

        {/* Status Chips */}
        {!isOnline && (
          <Chip
            icon={<WifiOffRounded fontSize="small" />}
            label="Offline"
            size="small"
            color="warning"
            variant="outlined"
          />
        )}

        {dataMode && (
          <Tooltip
            title={
              dataMode === "mysql"
                ? "Connected to Live MySQL Database"
                : "Running in Interactive Demo Store (Zero-config Cloud Mode)"
            }
          >
            <Chip
              icon={<CloudDoneRounded sx={{ fontSize: 15 }} />}
              label={dataMode === "mysql" ? "MySQL Live" : "Interactive Demo"}
              size="small"
              color={dataMode === "mysql" ? "success" : "info"}
              variant="outlined"
              sx={{ display: { xs: "none", md: "inline-flex" } }}
            />
          </Tooltip>
        )}

        {installPrompt && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<InstallMobileRounded />}
            onClick={handleInstall}
            sx={{ display: { xs: "none", sm: "inline-flex" } }}
          >
            Install App
          </Button>
        )}

        {/* Navigation Links */}
        {token && role === "faculty" && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Button
              size="small"
              variant={location.pathname === "/faculty" ? "soft" : "text"}
              color={location.pathname === "/faculty" ? "primary" : "inherit"}
              startIcon={<DashboardRounded />}
              onClick={() => navigate("/faculty")}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              Dashboard
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddTaskRounded />}
              onClick={() => navigate("/faculty/task/create")}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              New Task
            </Button>
          </Box>
        )}

        {token && role === "student" && (
          <Button
            size="small"
            color={location.pathname === "/student" ? "primary" : "inherit"}
            startIcon={<DashboardRounded />}
            onClick={() => navigate("/student")}
            sx={{ display: { xs: "none", sm: "inline-flex" } }}
          >
            Dashboard
          </Button>
        )}

        {token && onOpenChat && (
          <Tooltip title="Open PulseTask AI Assistant">
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              startIcon={<AutoAwesomeRounded />}
              onClick={onOpenChat}
            >
              AI Copilot
            </Button>
          </Tooltip>
        )}

        <Tooltip title={`Switch to ${mode === "dark" ? "Light" : "Dark"} Mode`}>
          <IconButton onClick={toggleMode} size="small" color="inherit">
            {mode === "dark" ? <LightModeRounded /> : <DarkModeRounded />}
          </IconButton>
        </Tooltip>

        {token ? (
          <>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #4f46e5, #06b6d4)",
                }}
              >
                {displayName.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { minWidth: 210, mt: 1 } }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  {displayName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {role === "faculty" ? "Faculty Account" : user?.id_number || "Student"}
                </Typography>
              </Box>
              <Divider />
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  navigate(role === "faculty" ? "/faculty" : "/student");
                }}
              >
                <DashboardRounded fontSize="small" sx={{ mr: 1.5 }} />
                Dashboard
              </MenuItem>
              {role === "faculty" && (
                <MenuItem
                  onClick={() => {
                    setAnchorEl(null);
                    navigate("/faculty/task/create");
                  }}
                >
                  <AddTaskRounded fontSize="small" sx={{ mr: 1.5 }} />
                  Create Task
                </MenuItem>
              )}
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                <LogoutRounded fontSize="small" sx={{ mr: 1.5 }} />
                Sign Out
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button size="small" color="inherit" onClick={() => navigate("/login")}>
              Login
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
