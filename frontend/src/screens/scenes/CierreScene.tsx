import { Box, Typography } from "@mui/material";
import { SceneCard } from "../../components/SceneCard";
import { SERIF_FAMILY } from "../../theme";

export function CierreScene({ word }: { word: string }) {
  return (
    <SceneCard index={5} total={5} label="El cierre" accent="muted">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          py: 3,
          gap: 1,
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Tu palabra de hoy
        </Typography>
        <Typography
          sx={{
            fontFamily: SERIF_FAMILY,
            fontSize: { xs: "2.4rem", sm: "3rem" },
            color: "primary.dark",
            letterSpacing: "0.02em",
          }}
        >
          {word || "—"}
        </Typography>
      </Box>
    </SceneCard>
  );
}
