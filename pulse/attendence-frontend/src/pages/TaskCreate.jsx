import React, { useEffect, useState } from "react";
import {
  Grid2 as Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  Alert,
  Box,
} from "@mui/material";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import { useNavigate } from "react-router-dom";
import { createTask, generateAiTaskDraft, getSubjects } from "../api/api";
import WorkspaceShell from "../components/WorkspaceShell";

export default function TaskCreate({ onOpenChat }) {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Database Systems");
  const [className, setClassName] = useState("B.Sc CS - Sem 5");
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10)
  );
  const [dueTime, setDueTime] = useState("23:59");
  const [maxScore, setMaxScore] = useState(20);
  const [priority, setPriority] = useState("Normal");
  const [rubric, setRubric] = useState("");
  const [aiTopic, setAiTopic] = useState("");
  const [aiProviderUsed, setAiProviderUsed] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getSubjects()
      .then((res) => {
        const list = res.data || [];
        setSubjects(list);
        if (list.length) {
          setSubjectId(list[0].id);
          setCategory(list[0].name);
          setClassName(list[0].class_name || "B.Sc CS - Sem 5");
        }
      })
      .catch(() => {});
  }, []);

  const handleSubjectChange = (id) => {
    setSubjectId(id);
    const found = subjects.find((s) => Number(s.id) === Number(id));
    if (found) {
      setCategory(found.name);
      if (found.class_name) setClassName(found.class_name);
    }
  };

  const handleAiGenerate = async () => {
    const promptTopic = (aiTopic || title || "").trim();
    if (!promptTopic) {
      setError("Enter a topic in the AI task generator box (or a Task Title) first.");
      return;
    }
    setAiLoading(true);
    setError("");
    try {
      const { data } = await generateAiTaskDraft({
        topic: promptTopic,
        category,
        priority,
      });
      setTitle(data.title);
      setDescription(data.description);
      setRubric(data.rubric);
      if (data.max_score) setMaxScore(data.max_score);
      if (data.suggestedDueDays) {
        setDueDate(
          new Date(Date.now() + data.suggestedDueDays * 86400000).toISOString().slice(0, 10)
        );
      }
      setAiProviderUsed(data.provider || "pulsetask-smart-ai");
    } catch {
      setError("AI draft generation failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const submitWithStatus = async (status) => {
    if (!title.trim() || !dueDate) {
      setError("Task title and due date are required.");
      return;
    }
    try {
      const isoDue = new Date(`${dueDate}T${dueTime || "23:59"}:00`).toISOString();
      await createTask({
        title: title.trim(),
        description: description.trim(),
        subject_id: subjectId || null,
        category,
        class_name: className,
        priority,
        status,
        rubric: rubric.trim(),
        max_score: Number(maxScore) || 20,
        due_date: isoDue,
      });
      navigate("/faculty/tasks");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save task.");
    }
  };

  return (
    <WorkspaceShell
      title="Create Task"
      subtitle="Publish a new assignment to a class"
      onOpenChat={onOpenChat}
    >
      <Button
        startIcon={<ArrowBackRoundedIcon />}
        onClick={() => navigate("/faculty/tasks")}
        sx={{ mb: 2, color: "#475569" }}
      >
        Back to Manage Tasks
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
              <Box>
                <Typography fontSize="1rem" fontWeight={700}>
                  Task details
                </Typography>
                <Typography fontSize="0.76rem" color="text.secondary">
                  Fields marked with * are required
                </Typography>
              </Box>
              <Typography fontSize="0.74rem" color="text.secondary">
                New task
              </Typography>
            </Stack>

            <Stack spacing={2}>
              <TextField
                label="Task title *"
                size="small"
                fullWidth
                placeholder="e.g. DBMS Normalization Case Study"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <TextField
                label="Description *"
                size="small"
                fullWidth
                multiline
                rows={4}
                placeholder="Explain what students need to do, the format and any submission rules..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    label="Subject"
                    size="small"
                    fullWidth
                    value={subjectId}
                    onChange={(e) => handleSubjectChange(e.target.value)}
                  >
                    {subjects.map((s) => (
                      <MenuItem key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Assigned class"
                    size="small"
                    fullWidth
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Due date *"
                    type="date"
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Due time"
                    type="time"
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Total marks"
                    type="number"
                    size="small"
                    fullWidth
                    value={maxScore}
                    onChange={(e) => setMaxScore(e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography fontSize="0.72rem" color="text.secondary" mb={0.5}>
                    Priority
                  </Typography>
                  <ToggleButtonGroup
                    exclusive
                    fullWidth
                    size="small"
                    value={priority}
                    onChange={(_, v) => v && setPriority(v)}
                  >
                    <ToggleButton value="Normal">Normal</ToggleButton>
                    <ToggleButton value="High">High</ToggleButton>
                    <ToggleButton value="Low">Low</ToggleButton>
                  </ToggleButtonGroup>
                </Grid>
              </Grid>

              <TextField
                label="Grading rubric (optional)"
                size="small"
                fullWidth
                multiline
                rows={2}
                value={rubric}
                onChange={(e) => setRubric(e.target.value)}
              />

              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems="center"
                pt={1.5}
                borderTop="1px solid #f1f5f9"
                spacing={1.5}
              >
                <Typography fontSize="0.74rem" color="text.secondary">
                  Students in {className} will be able to view and submit immediately once published.
                </Typography>
                <Stack direction="row" spacing={1.25}>
                  <Button variant="outlined" onClick={() => submitWithStatus("Draft")}>
                    Save as draft
                  </Button>
                  <Button variant="contained" onClick={() => submitWithStatus("Active")}>
                    Publish task
                  </Button>
                </Stack>
              </Stack>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Paper sx={{ p: 2.75 }}>
              <Stack direction="row" spacing={1} alignItems="center" mb={0.75}>
                <AutoAwesomeOutlinedIcon sx={{ color: "#0d9488" }} fontSize="small" />
                <Typography fontSize="1rem" fontWeight={700}>
                  AI task generator
                </Typography>
              </Stack>
              <Typography fontSize="0.76rem" color="text.secondary" mb={1.75}>
                Describe the topic and AI will draft a title, description and rubric.
              </Typography>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={3}
                placeholder="e.g. normalization exercises based on a hospital database"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                sx={{ mb: 1.5 }}
              />
              <Button
                fullWidth
                variant="contained"
                onClick={handleAiGenerate}
                disabled={aiLoading}
                startIcon={<AutoAwesomeOutlinedIcon />}
              >
                {aiLoading ? "Generating..." : "Generate draft"}
              </Button>
              {aiProviderUsed && (
                <Typography fontSize="0.72rem" color="#0d9488" mt={1} fontWeight={600}>
                  Draft generated via {aiProviderUsed}
                </Typography>
              )}
            </Paper>

            <Paper sx={{ p: 2.75 }}>
              <Typography fontSize="0.95rem" fontWeight={700} mb={1.5}>
                Before you publish
              </Typography>
              <Stack spacing={1}>
                {[
                  "Check the due date does not clash with internal exams.",
                  "Mention the expected file format and deliverables clearly.",
                  "Include a grading rubric so AI Pre-Submit Coach can score drafts accurately.",
                ].map((tip) => (
                  <Stack key={tip} direction="row" spacing={1} alignItems="flex-start">
                    <CheckCircleOutlineRoundedIcon
                      sx={{ fontSize: 16, color: "#10b981", mt: 0.25 }}
                    />
                    <Typography fontSize="0.76rem" color="text.secondary">
                      {tip}
                    </Typography>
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
