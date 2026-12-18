import React, { useState, useRef, useEffect } from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  TextField,
  Stack,
  Chip,
  Paper,
  Fab,
  Tooltip,
  CircularProgress,
  Collapse,
  MenuItem,
  Button,
  alpha,
  useTheme,
} from "@mui/material";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import SendRounded from "@mui/icons-material/SendRounded";
import SmartToyRounded from "@mui/icons-material/SmartToyRounded";
import PersonRounded from "@mui/icons-material/PersonRounded";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import { useSelector } from "react-redux";
import { sendAiChat } from "../api/api";

function renderFormattedText(text) {
  return String(text || "")
    .split("\n")
    .map((line, idx) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <Typography
          key={idx}
          variant="body2"
          sx={{
            mb: line.trim() === "" ? 0.75 : 0.35,
            lineHeight: 1.55,
          }}
        >
          {parts.map((part, pIdx) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={pIdx}>{part.slice(2, -2)}</strong>
            ) : (
              part
            )
          )}
        </Typography>
      );
    });
}

export default function AIChatbot({ open, onOpen, onClose }) {
  const theme = useTheme();
  const { token, role, userId, user } = useSelector((state) => state.auth);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState("pulsetask-smart-ai");
  const [messages, setMessages] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [aiProviderChoice, setAiProviderChoice] = useState(
    () => localStorage.getItem("pulsetask_ai_provider") || "gemini"
  );
  const [aiApiKey, setAiApiKey] = useState(
    () => localStorage.getItem("pulsetask_ai_key") || ""
  );
  const endRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    setMessages([
      {
        sender: "ai",
        text:
          role === "faculty"
            ? `Hi **${user?.name || "Professor"}**! Ask me about any student, subject, pending grading queue, at-risk attendance, or connect a free Gemini/Groq key via the gear icon for full open-ended AI.`
            : `Hi **${user?.name || "there"}**! Ask me about your grades, any subject, how to reach a target attendance %, a study plan for pending tasks, or connect a free Gemini/Groq key via the gear icon.`,
      },
    ]);
  }, [token, role, user?.name]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!token) return null;

  const quickPrompts =
    role === "faculty"
      ? [
          "Who is at risk of low attendance?",
          "Show pending submissions to grade",
          "Summarize class & subject analytics",
          "Draft a reminder announcement",
        ]
      : [
          "How many tasks to reach 85% attendance?",
          "Show my grades & feedback",
          "Create a priority plan for pending tasks",
        ];

  const handleSaveKey = () => {
    localStorage.setItem("pulsetask_ai_provider", aiProviderChoice);
    localStorage.setItem("pulsetask_ai_key", aiApiKey.trim());
    setShowSettings(false);
  };

  const handleClearKey = () => {
    setAiApiKey("");
    localStorage.removeItem("pulsetask_ai_key");
    setShowSettings(false);
  };

  const handleSend = async (customText) => {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const currentHistory = messages.slice(-8);
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text }]);
    setLoading(true);

    try {
      const { data } = await sendAiChat({
        message: text,
        history: currentHistory,
        role,
        userId,
        userName: user?.name,
      });
      if (data.provider) setProvider(data.provider);
      setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text:
            err.response?.data?.error ||
            "I couldn't reach the server right now. Check your connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <Tooltip title="Ask PulseTask AI Copilot">
          <Fab
            color="primary"
            onClick={onOpen}
            className="pulse-fab"
            sx={{
              position: "fixed",
              bottom: 24,
              right: 24,
              zIndex: 1200,
              background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
            }}
          >
            <AutoAwesomeRounded />
          </Fab>
        </Tooltip>
      )}

      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 420 },
            display: "flex",
            flexDirection: "column",
            borderLeft: `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center">
            <SmartToyRounded />
            <Box>
              <Typography variant="subtitle1" fontWeight={800} lineHeight={1.1}>
                PulseTask AI Copilot
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                Engine: {aiApiKey ? `${aiProviderChoice} (custom key)` : provider}
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Connect free Gemini / Groq API key (optional)">
              <IconButton
                onClick={() => setShowSettings((p) => !p)}
                size="small"
                sx={{ color: "#fff" }}
              >
                <SettingsOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose} size="small" sx={{ color: "#fff" }}>
              <CloseRounded />
            </IconButton>
          </Stack>
        </Box>

        {/* Optional Free Cloud AI Key Panel */}
        <Collapse in={showSettings}>
          <Box sx={{ p: 2, bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
            <Typography fontSize="0.78rem" fontWeight={700} mb={0.5}>
              Optional Free Cloud AI Key
            </Typography>
            <Typography fontSize="0.7rem" color="text.secondary" mb={1.25}>
              Get a free key at aistudio.google.com (Gemini) or console.groq.com (Groq) for full open-ended LLM answers across Copilot, Task Generator & Analytics.
            </Typography>
            <Stack spacing={1}>
              <TextField
                select
                size="small"
                label="Provider"
                value={aiProviderChoice}
                onChange={(e) => setAiProviderChoice(e.target.value)}
                fullWidth
              >
                <MenuItem value="gemini">Google Gemini (Free Tier)</MenuItem>
                <MenuItem value="groq">Groq Llama 3.1 (Free Tier)</MenuItem>
                <MenuItem value="openrouter">OpenRouter (Free Models)</MenuItem>
              </TextField>
              <TextField
                size="small"
                type="password"
                label="API Key"
                placeholder="Paste your free API key..."
                value={aiApiKey}
                onChange={(e) => setAiApiKey(e.target.value)}
                fullWidth
              />
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="contained" onClick={handleSaveKey}>
                  Save Key
                </Button>
                <Button size="small" variant="outlined" onClick={handleClearKey}>
                  Use Built-In AI
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Collapse>

        {/* Quick Prompts */}
        <Box sx={{ p: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography
            variant="caption"
            color="text.secondary"
            fontWeight={700}
            sx={{ display: "block", mb: 1 }}
          >
            SUGGESTED PROMPTS
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={0.75}>
            {quickPrompts.map((qp) => (
              <Chip
                key={qp}
                label={qp}
                size="small"
                clickable
                onClick={() => handleSend(qp)}
                variant="outlined"
                color="primary"
              />
            ))}
          </Stack>
        </Box>

        {/* Messages */}
        <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
          <Stack spacing={1.5}>
            {messages.map((m, idx) => {
              const isUser = m.sender === "user";
              return (
                <Stack
                  key={idx}
                  direction="row"
                  spacing={1}
                  justifyContent={isUser ? "flex-end" : "flex-start"}
                  alignItems="flex-start"
                >
                  {!isUser && (
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        bgcolor: alpha(theme.palette.primary.main, 0.16),
                        color: "primary.main",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <SmartToyRounded sx={{ fontSize: 16 }} />
                    </Box>
                  )}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.5,
                      maxWidth: "82%",
                      borderRadius: 2.5,
                      bgcolor: isUser
                        ? "primary.main"
                        : alpha(theme.palette.text.primary, 0.04),
                      color: isUser ? "#fff" : "text.primary",
                    }}
                  >
                    {isUser ? (
                      <Typography variant="body2">{m.text}</Typography>
                    ) : (
                      renderFormattedText(m.text)
                    )}
                  </Paper>
                  {isUser && (
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        bgcolor: alpha(theme.palette.secondary.main, 0.2),
                        color: "secondary.main",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <PersonRounded sx={{ fontSize: 16 }} />
                    </Box>
                  )}
                </Stack>
              );
            })}
            {loading && (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={18} />
                <Typography variant="caption" color="text.secondary">
                  Analyzing live database context...
                </Typography>
              </Stack>
            )}
            <div ref={endRef} />
          </Stack>
        </Box>

        {/* Input */}
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          sx={{
            p: 1.5,
            borderTop: `1px solid ${theme.palette.divider}`,
            display: "flex",
            gap: 1,
          }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Ask anything about tasks, students, or attendance..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <IconButton type="submit" color="primary" disabled={!input.trim() || loading}>
            <SendRounded />
          </IconButton>
        </Box>
      </Drawer>
    </>
  );
}
