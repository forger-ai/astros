import { Box, Chip, Stack, Typography } from "@mui/material";
import type { TransitsData } from "../../api/types";
import { SceneCard } from "../../components/SceneCard";

const PLANET_LABELS: Record<string, string> = {
  sun: "Sol",
  moon: "Luna",
  mercury: "Mercurio",
  venus: "Venus",
  mars: "Marte",
  jupiter: "Jupiter",
  saturn: "Saturno",
  uranus: "Urano",
  neptune: "Neptuno",
  pluto: "Pluton",
  north_node: "Nodo Norte",
  ascendente: "Ascendente",
  medio_cielo: "Medio Cielo",
};

function planetLabel(name: string): string {
  return PLANET_LABELS[name] ?? name;
}

export function SkyScene({ transits }: { transits: TransitsData }) {
  const moon = transits.moon;
  const top = transits.highlights.slice(0, 2);

  return (
    <SceneCard index={1} total={5} label="El cielo de hoy">
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Chip
          label={`Luna en ${moon.sign}${moon.retrograde ? " (R)" : ""}`}
          color="primary"
          variant="filled"
        />
        {top.map((h, i) => (
          <Chip
            key={i}
            label={`${planetLabel(h.transit_planet)} ${h.kind} ${planetLabel(h.natal_point)}`}
            variant="outlined"
            sx={{ borderColor: "primary.light", color: "primary.dark" }}
          />
        ))}
      </Stack>
      {transits.all_count === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No hay aspectos exactos hoy. Un dia mas tranquilo.
        </Typography>
      ) : null}
      <Box>
        <Typography variant="caption" color="text.secondary">
          Posiciones calculadas en tu equipo, sin servidores externos.
        </Typography>
      </Box>
    </SceneCard>
  );
}
