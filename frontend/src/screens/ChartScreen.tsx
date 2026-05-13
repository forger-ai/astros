import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ApiError } from "../api/client";
import { fetchChart } from "../api/chart";
import type { ChartOut, ProfileOut } from "../api/types";
import { ChartWheel } from "../components/ChartWheel";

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
};

const ASPECT_COLOR: Record<
  string,
  "default" | "primary" | "error" | "success" | "info" | "warning"
> = {
  conjuncion: "default",
  oposicion: "error",
  cuadratura: "error",
  trigono: "success",
  sextil: "info",
};

type Props = {
  profile: ProfileOut;
  onBack: () => void;
};

export function ChartScreen({ profile, onBack }: Props) {
  const [chart, setChart] = useState<ChartOut | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchChart()
      .then((c) => {
        if (cancelled) return;
        setChart(c);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : String(err));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, sm: 6 } }}>
      <Stack spacing={3}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          flexWrap="wrap"
          useFlexGap
          spacing={1.5}
        >
          <Box>
            <Typography
              variant="overline"
              color="primary.dark"
              sx={{ letterSpacing: "0.3em" }}
            >
              Astr-OS
            </Typography>
            <Typography variant="h5" sx={{ mt: 0.5 }}>
              Tu carta natal
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {profile.name} · {profile.birth_date} {profile.birth_time} ·{" "}
              {profile.birth_place_label}
            </Typography>
          </Box>
          <Button variant="text" size="small" onClick={onBack}>
            ← Volver al diario
          </Button>
        </Stack>

        {loading ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : null}

        {error ? <Alert severity="error">{error}</Alert> : null}

        {chart ? (
          <>
            <Card>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <ChartWheel chart={chart} />
                <Stack
                  direction="row"
                  spacing={1}
                  mt={2}
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Chip
                    label={`Ascendente en ${chart.houses.ascendant.sign}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  <Chip
                    label={`Medio Cielo en ${chart.houses.midheaven.sign}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  <Chip
                    label={`Sistema ${chart.houses.system}`}
                    size="small"
                    variant="outlined"
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Placements
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Planeta</TableCell>
                      <TableCell>Signo</TableCell>
                      <TableCell align="right">Grados</TableCell>
                      <TableCell align="right">Casa</TableCell>
                      <TableCell align="right">Retro</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(chart.planets).map(([name, p]) => (
                      <TableRow key={name}>
                        <TableCell>{PLANET_LABELS[name] ?? name}</TableCell>
                        <TableCell sx={{ textTransform: "capitalize" }}>
                          {p.sign}
                        </TableCell>
                        <TableCell align="right">
                          {p.sign_longitude.toFixed(2)}°
                        </TableCell>
                        <TableCell align="right">{p.house ?? "-"}</TableCell>
                        <TableCell align="right">
                          {p.retrograde ? "R" : ""}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Aspectos ({chart.aspects.length})
                </Typography>
                {chart.aspects.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    Sin aspectos exactos dentro del orbe.
                  </Typography>
                ) : (
                  <Stack spacing={1.25} divider={<Divider flexItem />}>
                    {chart.aspects.map((aspect, i) => (
                      <Stack
                        key={i}
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <Chip
                          label={aspect.kind}
                          size="small"
                          color={ASPECT_COLOR[aspect.kind] ?? "default"}
                          variant="outlined"
                          sx={{ minWidth: 92, textTransform: "capitalize" }}
                        />
                        <Typography variant="body2">
                          <strong>
                            {PLANET_LABELS[aspect.a] ?? aspect.a}
                          </strong>{" "}
                          <span style={{ color: "rgba(42,36,25,0.5)" }}>
                            con
                          </span>{" "}
                          <strong>
                            {PLANET_LABELS[aspect.b] ?? aspect.b}
                          </strong>
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ ml: "auto" }}
                        >
                          orbe {aspect.orb.toFixed(2)}°
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: "center" }}
            >
              Posiciones calculadas en tu equipo con Swiss Ephemeris en modo
              Moshier. Casas en sistema {chart.houses.system}.
            </Typography>
          </>
        ) : null}
      </Stack>
    </Container>
  );
}
