import { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ApiError } from "../api/client";
import { searchPlaces, upsertProfile } from "../api/profile";
import type { GeocodeResponse, ProfileOut } from "../api/types";

type Props = {
  existing?: ProfileOut | null;
  onSaved: (profile: ProfileOut) => void;
  onCancel?: () => void;
};

const MIN_SEARCH_CHARS = 3;
const SEARCH_DEBOUNCE_MS = 350;

export function SetupScreen({ existing, onSaved, onCancel }: Props) {
  const [name, setName] = useState(existing?.name ?? "");
  const [birthDate, setBirthDate] = useState(existing?.birth_date ?? "");
  const [birthTime, setBirthTime] = useState(existing?.birth_time ?? "");

  const initialPlace: GeocodeResponse | null = existing
    ? {
        label: existing.birth_place_label,
        latitude: existing.latitude,
        longitude: existing.longitude,
        timezone: existing.timezone,
      }
    : null;
  const [geocoded, setGeocoded] = useState<GeocodeResponse | null>(initialPlace);
  const [placeInput, setPlaceInput] = useState(initialPlace?.label ?? "");
  const [placeOptions, setPlaceOptions] = useState<GeocodeResponse[]>(
    initialPlace ? [initialPlace] : [],
  );
  const [placeLoading, setPlaceLoading] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const query = placeInput.trim();
    // If input matches the currently selected option, no new search is needed.
    if (geocoded && placeInput === geocoded.label) {
      setPlaceLoading(false);
      return;
    }
    if (query.length < MIN_SEARCH_CHARS) {
      setPlaceOptions(geocoded ? [geocoded] : []);
      setPlaceLoading(false);
      setPlaceError(null);
      return;
    }
    const controller = new AbortController();
    setPlaceLoading(true);
    const handle = window.setTimeout(async () => {
      try {
        const results = await searchPlaces(query, controller.signal);
        if (controller.signal.aborted) return;
        setPlaceOptions(results);
        setPlaceError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setPlaceError(err instanceof ApiError ? err.message : String(err));
        setPlaceOptions([]);
      } finally {
        if (!controller.signal.aborted) setPlaceLoading(false);
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      controller.abort();
      window.clearTimeout(handle);
    };
  }, [placeInput, geocoded]);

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

            <Autocomplete<GeocodeResponse, false, false, false>
              options={placeOptions}
              value={geocoded}
              inputValue={placeInput}
              onInputChange={(_, value) => setPlaceInput(value)}
              onChange={(_, value) => setGeocoded(value)}
              getOptionLabel={(option) => option.label}
              isOptionEqualToValue={(a, b) =>
                a.latitude === b.latitude && a.longitude === b.longitude
              }
              filterOptions={(opts) => opts}
              loading={placeLoading}
              loadingText="Buscando lugares..."
              noOptionsText={
                placeInput.trim().length < MIN_SEARCH_CHARS
                  ? `Escribi al menos ${MIN_SEARCH_CHARS} letras`
                  : placeLoading
                    ? "Buscando..."
                    : "Sin resultados"
              }
              clearOnEscape
              autoHighlight
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Lugar de nacimiento"
                  placeholder="Ciudad, pais"
                  error={!!placeError}
                  helperText={
                    placeError
                      ? `No pudimos buscar: ${placeError}`
                      : geocoded
                        ? `${geocoded.timezone} · ${geocoded.latitude.toFixed(3)}, ${geocoded.longitude.toFixed(3)}`
                        : "Escribi tres letras y elegi tu ciudad de la lista."
                  }
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {placeLoading ? (
                          <CircularProgress
                            color="inherit"
                            size={16}
                            sx={{ mr: 0.5 }}
                          />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <li
                  {...props}
                  key={`${option.latitude}|${option.longitude}|${option.label}`}
                >
                  <Stack spacing={0.25}>
                    <Typography variant="body2">{option.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.timezone} · {option.latitude.toFixed(3)},{" "}
                      {option.longitude.toFixed(3)}
                    </Typography>
                  </Stack>
                </li>
              )}
            />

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
          La busqueda de lugares usa OpenStreetMap solo durante el setup. Tu
          carta y tu diario se calculan y guardan localmente.
        </Typography>
      </Stack>
    </Container>
  );
}
