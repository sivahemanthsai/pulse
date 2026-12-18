import React, { useState } from "react";
import {
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  ToggleButtonGroup,
  ToggleButton,
  InputAdornment,
  IconButton,
  Divider,
  Stack,
  Chip,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import SchoolRounded from "@mui/icons-material/SchoolRounded";
import BadgeRounded from "@mui/icons-material/BadgeRounded";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import BoltRounded from "@mui/icons-material/BoltRounded";
import { Link } from "react-router-dom";

const darkInputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#090d16",
    color: "#ffffff",
    "& fieldset": { borderColor: "rgba(255,255,255,0.14)" },
    "&:hover fieldset": { borderColor: "rgba(255,255,255,0.28)" },
  },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#a5b4fc" },
};

export default function AuthForm({ onSubmit, onDemoLogin, isLogin, loading }) {
  const [form, setForm] = useState({
    name: "",
    id_number: "",
    email: "",
    password: "",
    role: "student",
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Paper
      sx={{
        p: { xs: 3, sm: 4 },
        borderRadius: 4,
        bgcolor: "#111827",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#ffffff",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
        <Typography variant="h5" fontWeight={800} color="#ffffff">
          {isLogin ? "Sign in to PulseTask" : "Create free account"}
        </Typography>
        <Chip
          icon={<AutoAwesomeRounded sx={{ fontSize: 14, color: "#a5b4fc" }} />}
          label="PulseTask AI"
          size="small"
          sx={{
            bgcolor: "rgba(123,116,255,0.15)",
            color: "#c7d2fe",
            border: "1px solid rgba(123,116,255,0.3)",
          }}
        />
      </Stack>
      <Typography variant="body2" sx={{ color: "#94a3b8" }} mb={3}>
        {isLogin
          ? "Access your Student or Faculty workspace."
          : "Register as a student or faculty member to get started."}
      </Typography>

      <ToggleButtonGroup
        exclusive
        fullWidth
        value={form.role}
        onChange={(_, val) => val && setForm({ ...form, role: val })}
        sx={{
          mb: 2.5,
          bgcolor: "#090d16",
          p: 0.4,
          borderRadius: 2,
          "& .MuiToggleButton-root": {
            color: "#94a3b8",
            border: "none",
            borderRadius: "6px !important",
            textTransform: "none",
            fontWeight: 600,
            "&.Mui-selected": {
              bgcolor: "#7b74ff",
              color: "#ffffff",
              "&:hover": { bgcolor: "#6860f5" },
            },
          },
        }}
      >
        <ToggleButton value="student">
          <SchoolRounded fontSize="small" sx={{ mr: 1 }} />
          Student
        </ToggleButton>
        <ToggleButton value="faculty">
          <BadgeRounded fontSize="small" sx={{ mr: 1 }} />
          Faculty
        </ToggleButton>
      </ToggleButtonGroup>

      <Box component="form" onSubmit={handleSubmit}>
        {!isLogin && form.role === "student" && (
          <TextField
            fullWidth
            margin="dense"
            label="Student ID Number (e.g. CS21-055)"
            name="id_number"
            value={form.id_number}
            onChange={handleChange}
            required
            sx={darkInputSx}
          />
        )}

        {!isLogin && (
          <TextField
            fullWidth
            margin="dense"
            label="Full Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            sx={darkInputSx}
          />
        )}

        <TextField
          fullWidth
          margin="dense"
          label="Campus Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
          sx={darkInputSx}
        />

        <TextField
          fullWidth
          margin="dense"
          label="Password"
          name="password"
          type={showPassword ? "text" : "password"}
          value={form.password}
          onChange={handleChange}
          required
          sx={darkInputSx}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowPassword((prev) => !prev)}
                  edge="end"
                  sx={{ color: "#94a3b8" }}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={loading}
          sx={{
            mt: 2.5,
            py: 1.25,
            bgcolor: "#7b74ff",
            color: "#ffffff",
            fontWeight: 700,
            "&:hover": { bgcolor: "#6860f5" },
          }}
        >
          {loading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
        </Button>
      </Box>

      {isLogin && onDemoLogin && (
        <>
          <Divider sx={{ my: 2.5, borderColor: "rgba(255,255,255,0.1)" }}>
            <Typography variant="caption" sx={{ color: "#64748b" }}>
              ONE-CLICK LIVE DEMO
            </Typography>
          </Divider>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<BoltRounded />}
              disabled={loading}
              onClick={() => onDemoLogin("student")}
              sx={{
                borderColor: "#2563eb",
                color: "#93c5fd",
                "&:hover": { bgcolor: "rgba(37,99,235,0.12)" },
              }}
            >
              Demo Student
            </Button>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<BoltRounded />}
              disabled={loading}
              onClick={() => onDemoLogin("faculty")}
              sx={{
                borderColor: "#0d9488",
                color: "#5eead4",
                "&:hover": { bgcolor: "rgba(13,148,136,0.12)" },
              }}
            >
              Demo Faculty
            </Button>
          </Stack>
        </>
      )}

      <Typography variant="body2" sx={{ color: "#94a3b8", mt: 2.5 }} align="center">
        {isLogin ? (
          <>
            New to PulseTask?{" "}
            <Link to="/signup" style={{ color: "#a5b4fc", fontWeight: 700 }}>
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already registered?{" "}
            <Link to="/login" style={{ color: "#a5b4fc", fontWeight: 700 }}>
              Sign in
            </Link>
          </>
        )}
      </Typography>
    </Paper>
  );
}
