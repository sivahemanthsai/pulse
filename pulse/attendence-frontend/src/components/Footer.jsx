import React from "react";
import { Box, Typography, Stack, Chip } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 6,
        borderTop: "1px solid",
        borderColor: "divider",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems="center"
        spacing={1.5}
        sx={{ maxWidth: 1320, mx: "auto" }}
      >
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} <strong>PulseTask AI</strong> — Task-Driven
          Attendance & Academic Analytics PWA
        </Typography>
        <Stack direction="row" spacing={1}>
          <Chip label="PWA Ready" size="small" variant="outlined" />
          <Chip label="AI Analytics" size="small" variant="outlined" color="secondary" />
        </Stack>
      </Stack>
    </Box>
  );
}
