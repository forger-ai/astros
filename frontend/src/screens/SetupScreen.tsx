import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ApiError } from "../api/client";
import { geocodePlace, upsertProfile } from "../api/profile";
import type { GeocodeResponse, ProfileOut } from "../api/types";

type Props = {
  existing?: ProfileOut | null;
  onSaved: (profile: ProfileOut) => void;
  onCancel?: () => void;
};

export function SetupScreen({ existing, onSaved, onCancel }: Props) {
  const [name, setName] = useState(existing?.name ?? "");
  const [birthDate, setBirthDate] = useState(existing?.birth_date ?? "");
  const [birthTime, setBirthTime] = useState(existing?.birth_time ?? "");
  const [placeQuery, setPlaceQuery] = useState(
    existing?.birth_place_label ?? "",
  );
  const [geocoded, setGeocoded] = useState<GeocodeResponse | null>(
    existing
      ? {
          label: existing.birth_place_label,
          latitude: existing.latitude,
          longitude: existing.longitude,
          timezone: existing.timezone,
        }
      : null,
  );
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const onGeocode = async () => {
    const query = placeQuery.trim();
    if (!query) return;
    setGeocodeError(null);
    setGeocoding(true);
    try {
      const hit = await geocodePlace(query);
      setGeocoded(hit);
    } catch (err) {
      setGeocodeError(err instanceof ApiError ? err.message : String(err));
      setGeocoded(null);
    } finally {
      setGeocoding(false);
    }
  };

  const canSave =
    name.trim().length > 0 &&
    birthDate.length === 10 &&
    /^\d{2}:\d{2}/.test(birthTime) &&
    geocoded !== null;

  const onSave = async () => {
    if (!canSave || !geocoded) return;
    setSaving(true);
    setSaveError(null);
    try {
      const saved = await upsertProfile({
        name: name.trim(),
        birth_date: birthDate,
        birth_time: birthTime.slice(0, 5),
        birth_place_label: geocoded.label,
        latitude: geocoded.latitude,
        longitude: geocoded.longitude,
        timezone: geocoded.timezone,
      });
      onSaved(saved);
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 6 } }}>
      <Stack spacing={3}>
        <Box>
          <Typography
            variant="overline"
            color="primary.dark"
            sx={{ letterSpacing: "0.3em" }}
          >
            Astr-OS
          </Typography>
          <Typography variant="h4" sx={{ mt: 1 }}>
            {existing ? "Editar tu perfil" : "Vamos a conocerte"}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Astr-OS necesita una sola cosa antes de empezar: tu carta natal.
            Para calcularla, cuentanos cuando y donde naciste. Todo se queda en
            tu equipo.
          </Typography>
        </Box>

        <Card>
          <CardContent
            sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}
          >
            <TextField
              label="Tu nombre"
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              inputProps={{ maxLength: 120 }}
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Fecha de nacimiento"
                type="date"
                fullWidth
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Hora (24h)"
                type="time"
                fullWidth
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ step: 60 }}
                helperText="Si no la tenes exacta, una aproximacion funciona."
              />
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <TextField
                label="Lugar de nacimiento"
                placeholder="Ciudad, pais"
                fullWidth
                value={placeQuery}
                onChange={(e) => {
                  setPlaceQuery(e.target.value);
                  setGeocoded(null);
                }}
                inputProps={{ maxLength: 200 }}
              />
              <Button
                variant="outlined"
                onClick={onGeocode}
                disabled={geocoding || !placeQuery.trim()}
                sx={{
                  minWidth: 140,
                  alignSelf: { xs: "stretch", sm: "stretch" },
                }}
              >
                {geocoding ? "Buscando..." : "Buscar lugar"}
              </Button>
            </Stack>

            {geocodeError ? (
              <Alert severity="warning">
                No pudimos encontrar el lugar: {geocodeError}
              </Alert>
            ) : null}

            {geocoded ? (
              <Box
                sx={{
                  p: 2,
                  backgroundColor: "background.default",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Lugar resuelto:
                </Typography>
                <Typography variant="body1">{geocoded.label}</Typography>
                <Stack direction="row" spacing={1} mt={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    size="small"
                    label={`${geocoded.latitude.toFixed(3)}, ${geocoded.longitude.toFixed(3)}`}
                  />
                  <Chip size="small" label={geocoded.timezone} variant="outlined" />
                </Stack>
              </Box>
            ) : null}

            {saveError ? <Alert severity="error">{saveError}</Alert> : null}

            <Stack direction="row" spacing={1.5} mt={1}>
              <Button
                variant="contained"
                size="large"
                disabled={!canSave || saving}
                onClick={onSave}
              >
                {saving ? "Calculando tu carta..." : "Calcular mi carta"}
              </Button>
              {onCancel ? (
                <Button variant="text" onClick={onCancel} disabled={saving}>
                  Cancelar
                </Button>
              ) : null}
            </Stack>
          </CardContent>
        </Card>

        <Typography variant="caption" color="text.secondary">
          Buscar lugar usa OpenStreetMap solo durante el setup. Tu carta y tu
          diario se calculan y guardan localmente.
        </Typography>
      </Stack>
    </Container>
  );
}
