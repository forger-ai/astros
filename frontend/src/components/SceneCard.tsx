import { Box, Paper, Typography } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  index: number;
  total?: number;
  label: string;
  children: ReactNode;
  accent?: "default" | "muted" | "highlight";
};

const ACCENT_BG: Record<NonNullable<Props["accent"]>, string> = {
  default: "#ffffff",
  muted: "#f4ede2",
  highlight: "#f1ecfa",
};

export function SceneCard({
  index,
  total,
  label,
  children,
  accent = "default",
}: Props) {
  return (
    <Paper
      sx={{
        p: { xs: 3, sm: 4 },
        backgroundColor: ACCENT_BG[accent],
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Typography
          variant="overline"
          sx={{
            letterSpacing: "0.2em",
            color: "text.secondary",
            fontWeight: 600,
          }}
        >
          {label}
        </Typography>
        {total ? (
          <Typography
            variant="overline"
            sx={{ color: "text.secondary", opacity: 0.6 }}
          >
            {index}/{total}
          </Typography>
        ) : null}
      </Box>
      {children}
    </Paper>
  );
}
