import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Stack,
  Box,
  LinearProgress,
  Tooltip,
  IconButton,
} from "@mui/material";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import ScheduleRounded from "@mui/icons-material/ScheduleRounded";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import VisibilityRounded from "@mui/icons-material/VisibilityRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";

function getDeadlineBadge(dueDate, submitted) {
  if (submitted) {
    return { label: "Attendance Marked", color: "success", icon: <CheckCircleRounded fontSize="small" /> };
  }
  const diffHours = Math.round((new Date(dueDate) - new Date()) / 36e5);
  if (diffHours < 0) {
    return {
      label: `Overdue (${Math.abs(diffHours)}h)`,
      color: "error",
      icon: <WarningAmberRounded fontSize="small" />,
    };
  }
  if (diffHours <= 48) {
    return {
      label: `Due in ${diffHours}h`,
      color: "warning",
      icon: <ScheduleRounded fontSize="small" />,
    };
  }
  return {
    label: `Due in ${Math.ceil(diffHours / 24)}d`,
    color: "info",
    icon: <ScheduleRounded fontSize="small" />,
  };
}

export default function TaskCard({
  task,
  isFaculty,
  onView,
  onOpenDetail,
  onExport,
  onDelete,
}) {
  const {
    id,
    title,
    description,
    category = "Assignment",
    priority = "Medium",
    due_date,
    submitted,
    ai_score,
    present_count = 0,
    total_students = 0,
  } = task;

  const badge = getDeadlineBadge(due_date, submitted);
  const attendancePct = total_students
    ? Math.round((present_count / total_students) * 100)
    : 0;

  const priorityColor =
    priority === "High" ? "error" : priority === "Medium" ? "warning" : "default";

  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.5 }}>
        {/* Top Metadata Chips */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={0.75}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <Chip label={category} size="small" color="primary" variant="outlined" />
            <Chip label={priority} size="small" color={priorityColor} variant="outlined" />
          </Stack>
          <Chip
            icon={badge.icon}
            label={isFaculty ? `${present_count}/${total_students} Present` : badge.label}
            size="small"
            color={isFaculty ? (attendancePct >= 75 ? "success" : "warning") : badge.color}
          />
        </Stack>

        {/* Title & Description */}
        <Box>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ cursor: "pointer", "&:hover": { color: "primary.main" } }}
            onClick={() => (onOpenDetail ? onOpenDetail(id) : onView?.())}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 0.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {description || "No description provided."}
          </Typography>
        </Box>

        {/* Progress / AI Score */}
        {isFaculty ? (
          <Box sx={{ mt: "auto" }}>
            <Stack direction="row" justifyContent="space-between" mb={0.5}>
              <Typography variant="caption" color="text.secondary">
                Task Attendance Rate
              </Typography>
              <Typography variant="caption" fontWeight={700}>
                {attendancePct}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={attendancePct}
              color={attendancePct >= 75 ? "success" : "primary"}
              sx={{ height: 7, borderRadius: 4 }}
            />
          </Box>
        ) : (
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: "auto" }}>
            <Typography variant="caption" color="text.secondary">
              Due: {new Date(due_date).toLocaleString()}
            </Typography>
            {submitted && ai_score != null && (
              <Chip
                icon={<AutoAwesomeRounded sx={{ fontSize: 14 }} />}
                label={`AI Score: ${ai_score}/100`}
                size="small"
                color="secondary"
                variant="outlined"
              />
            )}
          </Stack>
        )}

        {/* Action Footer */}
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" pt={0.5}>
          {isFaculty ? (
            <>
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<VisibilityRounded />}
                  onClick={onView}
                >
                  Inspect
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadRounded />}
                  onClick={onExport}
                >
                  Excel
                </Button>
              </Stack>
              <Tooltip title="Delete Task">
                <IconButton size="small" color="error" onClick={onDelete}>
                  <DeleteOutlineRounded fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          ) : (
            <Button
              fullWidth
              size="small"
              variant={submitted ? "outlined" : "contained"}
              endIcon={<ArrowForwardRounded />}
              onClick={() => (onOpenDetail ? onOpenDetail(id) : onView?.())}
            >
              {submitted ? "View Submission & Feedback" : "Open & Submit Task"}
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
