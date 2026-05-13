import { Box, Button, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { SceneCard } from "../../components/SceneCard";
import { SERIF_FAMILY } from "../../theme";

type Props = {
  question: string;
  questionLoading: boolean;
  initialText?: string;
  saving: boolean;
  onSave: (text: string) => Promise<void> | void;
};

export function PreguntaScene({
  question,
  questionLoading,
  initialText = "",
  saving,
  onSave,
}: Props) {
  const [text, setText] = useState(initialText);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  return (
    <SceneCard index={3} total={5} label="La pregunta">
      {questionLoading ? (
        <Typography variant="body2" color="text.secondary">
          Generando la pregunta del dia...
        </Typography>
      ) : (
        <Typography
          sx={{
            fontFamily: SERIF_FAMILY,
            fontStyle: "italic",
            fontSize: { xs: "1.2rem", sm: "1.35rem" },
            lineHeight: 1.5,
            color: "text.primary",
          }}
        >
          {question || "—"}
        </Typography>
      )}
      <Box>
        <TextField
          multiline
          minRows={4}
          maxRows={10}
          fullWidth
          placeholder="Escribi una o dos oraciones. No tiene que ser perfecto."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={saving}
          inputProps={{ maxLength: 4000 }}
          sx={{
            "& .MuiInputBase-root": {
              backgroundColor: "rgba(255, 255, 255, 0.85)",
            },
          }}
        />
      </Box>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Button
          variant="contained"
          color="primary"
          disabled={saving || text.trim().length === 0}
          onClick={() => onSave(text)}
        >
          {saving ? "Guardando..." : "Guardar y ver el espejo"}
        </Button>
        <Typography variant="caption" color="text.secondary">
          Tu diario vive en tu equipo. Nadie mas lo lee.
        </Typography>
      </Stack>
    </SceneCard>
  );
}
