import React, { useState } from "react";
import { login, demoLogin } from "../api/api";
import { useNavigate } from "react-router-dom";
import { Alert, Container, Box, Typography, Button, Stack } from "@mui/material";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import AuthForm from "../components/AuthForm";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../store/authSlice";

export default function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const completeAuth = (data) => {
    if (!data?.token || !data?.role) {
      setError("Unexpected response from authentication server. Please verify the API backend.");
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
    navigate(data.role === "faculty" ? "/faculty" : "/student");
  };

  const handleLogin = async (form) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await login(form);
      completeAuth(data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Login failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await demoLogin(role);
      completeAuth(data);
    } catch (err) {
      setError(err.response?.data?.error || "Demo login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#080c15",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        display: "flex",
        alignItems: "center",
        py: 5,
      }}
    >
      <Container maxWidth="sm">
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
          <Button
            startIcon={<ArrowBackRounded />}
            onClick={() => navigate("/")}
            sx={{ color: "#cbd5e1", textTransform: "none" }}
          >
            Back to Home
          </Button>
          <Typography variant="subtitle2" fontWeight={700} color="#fff">
            PulseTask AI
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <AuthForm
          onSubmit={handleLogin}
          onDemoLogin={handleDemoLogin}
          isLogin
          loading={loading}
        />
      </Container>
    </Box>
  );
}
