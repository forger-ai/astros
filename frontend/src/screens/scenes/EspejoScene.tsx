import { Box, Chip, CircularProgress, Typography } from "@mui/material";
import { SceneCard } from "../../components/SceneCard";
import { SERIF_FAMILY } from "../../theme";

type Props = {
  text: string | null;
  loading: boolean;
  source: string | null;
};

export function EspejoScene({ text, loading, source }: Props) {
  return (
    <SceneCard index={4} total={5} label="El espejo" accent="muted">
      {loading ? (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <CircularProgress size={18} />
          <Typography variant="body2" color="text.secondary">
            Astr-OS esta leyendo lo que escribiste...
          </Typography>
        </Box>
      ) : text ? (
        <Typography
          sx={{
            fontFamily: SERIF_FAMILY,
            fontSize: { xs: "1.15rem", sm: "1.3rem" },
            lineHeight: 1.55,
            color: "text.primary",
            whiteSpace: "pre-wrap",
          }}
        >
          {text}
        </Typography>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Cuando escribas tu reflexion, va a aparecer aca un espejo corto.
        </Typography>
      )}
      {text && source === "stub" ? (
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
