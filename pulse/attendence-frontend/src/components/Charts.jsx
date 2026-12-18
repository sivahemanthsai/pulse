import React from "react";
import { Box, Typography, Stack, Tooltip } from "@mui/material";

export function RadialGauge({
  value = 0,
  size = 112,
  strokeWidth = 10,
  label = "OVERALL",
  sublabel = "",
  colorOverride = null,
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    colorOverride ||
    (clamped >= 80 ? "#2563eb" : clamped >= 75 ? "#f59e0b" : "#ef4444");

  return (
    <Box
      sx={{
        position: "relative",
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <Box sx={{ position: "absolute", textAlign: "center", px: 0.5 }}>
        <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.05, color: "#0f172a" }}>
          {clamped}%
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            fontSize: "0.62rem",
            fontWeight: 700,
            color: "#64748b",
            letterSpacing: "0.04em",
          }}
        >
          {label}
        </Typography>
        {sublabel && (
          <Typography variant="caption" sx={{ fontSize: "0.62rem", color: "#64748b" }}>
            {sublabel}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export function MonthlyTrendChart({ data = [], strokeColor = "#2563eb" }) {
  if (!data.length) return null;
  const w = 460;
  const h = 150;
  const padX = 28;
  const padY = 20;
  const minVal = 55;
  const maxVal = 100;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? w / 2
        : padX + (idx / (data.length - 1)) * (w - padX * 2);
    const y =
      h - padY - ((Math.max(minVal, Math.min(maxVal, d.pct)) - minVal) / (maxVal - minVal)) * (h - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath = `M ${points[0].x},${h - padY} L ${points
    .map((p) => `${p.x},${p.y}`)
    .join(" L ")} L ${points[points.length - 1].x},${h - padY} Z`;

  return (
    <Box sx={{ width: "100%", overflowX: "auto" }}>
      <svg viewBox={`0 0 ${w} ${h + 24}`} style={{ width: "100%", height: "auto" }}>
        <defs>
          <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.18" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[60, 75, 90].map((tick) => {
          const ty =
            h - padY - ((tick - minVal) / (maxVal - minVal)) * (h - padY * 2);
          return (
            <g key={tick}>
              <line
                x1={padX}
                x2={w - padX}
                y1={ty}
                y2={ty}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
              />
              <text x={2} y={ty + 4} fontSize="10" fill="#94a3b8">
                {tick}%
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#trendArea)" />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />

        {points.map((p) => (
          <g key={p.month}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="2.2"
            />
            <text
              x={p.x}
              y={p.y - 9}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#0f172a"
            >
              {p.pct}%
            </text>
            <text
              x={p.x}
              y={h + 12}
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              {p.month}
            </text>
          </g>
        ))}
      </svg>
    </Box>
  );
}

export function SubjectStackedChart({ data = [] }) {
  if (!data.length) return null;
  return (
    <Box>
      <Stack direction="row" spacing={2} alignItems="flex-end" sx={{ height: 185, pt: 2 }}>
        {data.map((item) => {
          const total = Math.max(item.onTime + item.late + item.missing, 1);
          const onTimeH = Math.round((item.onTime / total) * 130);
          const lateH = Math.round((item.late / total) * 130);
          const missH = Math.max(8, 130 - onTimeH - lateH);

          return (
            <Tooltip
              key={item.id || item.name}
              arrow
              title={`${item.name}: ${item.onTime} On time · ${item.late} Late · ${item.missing} Not submitted`}
            >
              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    width: 34,
                    height: 132,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    borderRadius: 1.5,
                    overflow: "hidden",
                    bgcolor: "#f1f5f9",
                  }}
                >
                  <Box sx={{ height: lateH, bgcolor: "#f59e0b" }} />
                  <Box sx={{ height: missH, bgcolor: "#fb7185" }} />
                  <Box sx={{ height: onTimeH, bgcolor: "#10b981" }} />
                </Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  noWrap
                  sx={{ mt: 1, maxWidth: 68, fontSize: "0.7rem" }}
                >
                  {item.name.split(" ")[0]}
                </Typography>
              </Box>
            </Tooltip>
          );
        })}
      </Stack>

      <Stack direction="row" spacing={2.5} justifyContent="center" mt={1.5}>
        {[
          { label: "Late", color: "#f59e0b" },
          { label: "Not submitted", color: "#fb7185" },
          { label: "On time", color: "#10b981" },
        ].map((l) => (
          <Stack key={l.label} direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: l.color }} />
            <Typography variant="caption" color="text.secondary">
              {l.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
