import { Box, Chip, CircularProgress, Typography } from "@mui/material";
import { SceneCard } from "../../components/SceneCard";
import { SERIF_FAMILY } from "../../theme";

type Props = {
  text: string;
  loading: boolean;
  source: "pending" | "codex" | "stub";
};

export function SintoniaScene({ text, loading, source }: Props) {
  return (
    <SceneCard index={2} total={5} label="La sintonia" accent="highlight">
      {loading ? (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={18} />
          <Typography variant="body2" color="text.secondary">
            Astr-OS esta escribiendo la lectura del dia...
          </Typography>
        </Box>
      ) : (
        <Typography
          sx={{
            fontFamily: SERIF_FAMILY,
            fontSize: { xs: "1.25rem", sm: "1.4rem" },
            lineHeight: 1.55,
            color: "text.primary",
          }}
        >
          {text}
        </Typography>
      )}
      {source === "stub" ? (
        <Chip
          size="small"
          label="modo sin Codex"
          variant="outlined"
          sx={{ alignSelf: "flex-start", borderStyle: "dashed" }}
        />
      ) : null}
    </SceneCard>
  );
}
