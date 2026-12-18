import React, { useState } from "react";
import { signup } from "../api/api";
import { useNavigate } from "react-router-dom";
import { Alert, Container, Box, Button, Stack, Typography } from "@mui/material";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../store/authSlice";
import AuthForm from "../components/AuthForm";

export default function Signup() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async (form) => {
    setLoading(true);
    setError("");
    if (String(form.password || "").length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }
    try {
      const { data } = await signup(form);
      if (data?.token && data?.role) {
        dispatch(
          loginSuccess({
            token: data.token,
            role: data.role,
            id: data.id,
            user: data.user,
          })
        );
        navigate(data.role === "faculty" ? "/faculty" : "/student", { replace: true });
      } else if (typeof data === "string") {
        setError("Unexpected response from authentication server. Please verify the API backend.");
      } else {
        navigate("/login", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.error || err.response?.data?.message || "Signup failed"
      );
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
        <AuthForm onSubmit={handleSignup} loading={loading} />
      </Container>
    </Box>
  );
}
