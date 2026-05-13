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
  Tooltip,
  Typography,
} from "@mui/material";
import { ApiError } from "../api/client";
import { fetchChart } from "../api/chart";
import type { ChartOut, ProfileOut } from "../api/types";
import { ChartWheel } from "../components/ChartWheel";
import {
  ASPECT_MEANINGS,
  HOUSE_MEANINGS,
  PLANET_MEANINGS,
  SIGN_MEANINGS,
} from "../lib/astroGlossary";
import { SERIF_FAMILY } from "../theme";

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

  const sun = chart?.planets.sun;
  const moon = chart?.planets.moon;
  const asc = chart?.houses.ascendant;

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
              Astr-OS · Tu carta natal
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.5 }}>
              {profile.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {profile.birth_date} · {profile.birth_time} ·{" "}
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
            {sun && moon && asc ? (
              <Card sx={{ backgroundColor: "#f1ecfa" }}>
                <CardContent sx={{ py: 2.5 }}>
                  <Typography
                    variant="overline"
                    color="primary.dark"
                    sx={{ letterSpacing: "0.2em" }}
                  >
                    Tu firma
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: SERIF_FAMILY,
                      fontSize: { xs: "1.35rem", sm: "1.55rem" },
                      lineHeight: 1.4,
                      mt: 0.5,
                    }}
                  >
                    Sol en <strong>{sun.sign}</strong>, Luna en{" "}
                    <strong>{moon.sign}</strong>, Ascendente en{" "}
                    <strong>{asc.sign}</strong>.
                  </Typography>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary">
                  Pasa el mouse sobre cada elemento de la rueda — planetas,
                  signos, casas y ejes — para ver una pista breve. Los signos
                  estan en el anillo exterior, las casas son las 12 zonas
                  numeradas, los planetas estan donde estaban en el cielo
                  cuando naciste, y las lineas internas son los aspectos.
                </Typography>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <ChartWheel chart={chart} />
                <Stack
                  direction="row"
                  spacing={1}
                  mt={2}
                  flexWrap="wrap"
                  useFlexGap
                  justifyContent="center"
                >
                  <Tooltip
                    title={`Ascendente: ${SIGN_MEANINGS[chart.houses.ascendant.sign] ?? ""}`}
                    arrow
                  >
                    <Chip
                      label={`Ascendente en ${chart.houses.ascendant.sign}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Tooltip>
                  <Tooltip
                    title={`Medio Cielo: ${SIGN_MEANINGS[chart.houses.midheaven.sign] ?? ""}`}
                    arrow
                  >
                    <Chip
                      label={`Medio Cielo en ${chart.houses.midheaven.sign}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Tooltip>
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
                    {Object.entries(chart.planets).map(([name, p]) => {
                      const meaning = PLANET_MEANINGS[name];
                      return (
                        <Tooltip
                          key={name}
                          title={
                            meaning
                              ? `${meaning.name} — ${meaning.oneLiner}`
                              : ""
                          }
                          arrow
                          placement="left"
                          enterDelay={300}
                        >
                          <TableRow sx={{ cursor: meaning ? "help" : "default" }}>
                            <TableCell>
                              {PLANET_LABELS[name] ?? name}
                            </TableCell>
                            <TableCell sx={{ textTransform: "capitalize" }}>
                              {p.sign}
                            </TableCell>
                            <TableCell align="right">
                              {p.sign_longitude.toFixed(2)}°
                            </TableCell>
                            <TableCell align="right">
                              {p.house ? (
                                <Tooltip
                                  title={`Casa ${p.house} — ${HOUSE_MEANINGS[p.house] ?? ""}`}
                                  arrow
                                >
                                  <span style={{ cursor: "help" }}>
                                    {p.house}
                                  </span>
                                </Tooltip>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell align="right">
                              {p.retrograde ? "R" : ""}
                            </TableCell>
                          </TableRow>
                        </Tooltip>
                      );
                    })}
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
                    {chart.aspects.map((aspect, i) => {
                      const meaning = ASPECT_MEANINGS[aspect.kind];
                      return (
                        <Tooltip
                          key={i}
                          title={meaning?.long ?? ""}
                          arrow
                          placement="left"
                          enterDelay={200}
                        >
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                            sx={{ cursor: meaning ? "help" : "default" }}
                          >
                            <Chip
                              label={aspect.kind}
                              size="small"
                              color={ASPECT_COLOR[aspect.kind] ?? "default"}
                              variant="outlined"
                              sx={{
                                minWidth: 92,
                                textTransform: "capitalize",
                              }}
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
                        </Tooltip>
                      );
                    })}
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
