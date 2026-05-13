import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import { ApiError } from "../api/client";
import { fetchToday, saveTodayNarrative } from "../api/daily";
import { fetchJournal, upsertJournal } from "../api/journal";
import { saveReflection } from "../api/reflection";
import type {
  JournalOut,
  ProfileOut,
  TodayResponse,
} from "../api/types";
import {
  ForgerUnavailable,
  isForgerAvailable,
  parseDailyReading,
  parseDailyReflection,
  runStringTemplate,
} from "../forger/bridge";
import { buildStubReading, buildStubReflection } from "../forger/stub";
import { formatLongDate } from "../lib/dates";
import { CierreScene } from "./scenes/CierreScene";
import { EspejoScene } from "./scenes/EspejoScene";
import { PreguntaScene } from "./scenes/PreguntaScene";
import { SintoniaScene } from "./scenes/SintoniaScene";
import { SkyScene } from "./scenes/SkyScene";

type Props = {
  profile: ProfileOut;
  onEditProfile: () => void;
  onViewChart: () => void;
  onViewHowItWorks: () => void;
};

export function DailyScreen({
  profile,
  onEditProfile,
  onViewChart,
  onViewHowItWorks,
}: Props) {
  const [today, setToday] = useState<TodayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [readingLoading, setReadingLoading] = useState(false);
  const [journal, setJournal] = useState<JournalOut | null>(null);
  const [savingJournal, setSavingJournal] = useState(false);
  const [reflectionLoading, setReflectionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchToday();
        if (cancelled) return;
        setToday(data);
        const existingJournal = await fetchJournal(data.date);
        if (cancelled) return;
        setJournal(existingJournal);
        setLoading(false);
        if (data.source === "pending") {
          // Fire-and-forget; updates happen via setToday.
          void generateReading(data);
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : String(err));
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generateReading(data: TodayResponse) {
    setReadingLoading(true);
    let narrative: { sintonia: string; pregunta: string; cierre: string };
    let source: "codex" | "stub";
    try {
      if (!isForgerAvailable()) throw new ForgerUnavailable();
      const raw = await runStringTemplate("daily_reading", {
        natalSummary: data.prompt_context.natalSummary,
        todayTransits: data.prompt_context.todayTransits,
        recentThemes: data.prompt_context.recentThemes,
      });
      narrative = parseDailyReading(raw);
      source = "codex";
    } catch (err) {
      if (!(err instanceof ForgerUnavailable)) {
        // Codex failed for some other reason — record it but still degrade to stub.
        setError(
          `Codex no pudo escribir la lectura: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
      narrative = buildStubReading(data);
      source = "stub";
    }
    try {
      const updated = await saveTodayNarrative({
        date: data.date,
        sintonia: narrative.sintonia,
        pregunta: narrative.pregunta,
        cierre: narrative.cierre,
        source,
      });
      setToday(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setReadingLoading(false);
    }
  }

  async function handleJournalSave(text: string) {
    if (!today) return;
    setSavingJournal(true);
    try {
      const saved = await upsertJournal({ date: today.date, text });
      setJournal(saved);
      await generateReflection(saved);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setSavingJournal(false);
    }
  }

  async function generateReflection(saved: JournalOut) {
    setReflectionLoading(true);
    let reflejo: string;
    let source: "codex" | "stub";
    try {
      if (!isForgerAvailable()) throw new ForgerUnavailable();
      const raw = await runStringTemplate("daily_reflection", {
        todayEntry: saved.reflection_prompt_context.todayEntry,
        recentEntries: saved.reflection_prompt_context.recentEntries,
        natalContext: saved.reflection_prompt_context.natalContext,
      });
      reflejo = parseDailyReflection(raw).reflejo;
      source = "codex";
    } catch (err) {
      if (!(err instanceof ForgerUnavailable)) {
        setError(
          `Codex no pudo escribir el espejo: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
      reflejo = buildStubReflection(saved.text).reflejo;
      source = "stub";
    }
    try {
      await saveReflection({
        journal_entry_id: saved.id,
        text: reflejo,
        source,
      });
      const refreshed = await fetchJournal(saved.date);
      setJournal(refreshed);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err));
    } finally {
      setReflectionLoading(false);
    }
  }

  if (loading) {
    return (
      <Container
        maxWidth="sm"
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Stack alignItems="center" spacing={1.5}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">
            Preparando la lectura del dia...
          </Typography>
        </Stack>
      </Container>
    );
  }

  if (!today) {
    return (
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Alert severity="warning">
          No pudimos cargar tu lectura del dia.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 6 } }}>
      <Stack spacing={3}>
        <Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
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
                Buen dia, {profile.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatLongDate(today.date)}
              </Typography>
            </Box>
            <Stack
              direction="row"
              spacing={0.5}
              flexWrap="wrap"
              useFlexGap
              justifyContent="flex-end"
            >
              <Button size="small" variant="text" onClick={onViewChart}>
                Mi carta
              </Button>
              <Button size="small" variant="text" onClick={onViewHowItWorks}>
                Como funciona
              </Button>
              <Button size="small" variant="text" onClick={onEditProfile}>
                Editar perfil
              </Button>
            </Stack>
          </Stack>
        </Box>

        <SkyScene transits={today.transits} />
        <SintoniaScene
          text={today.sintonia}
          loading={readingLoading && !today.sintonia}
          source={today.source}
        />
        <PreguntaScene
          question={today.pregunta}
          questionLoading={readingLoading && !today.pregunta}
          initialText={journal?.text ?? ""}
          saving={savingJournal}
          onSave={handleJournalSave}
        />
        <EspejoScene
          text={journal?.reflection ?? null}
          loading={reflectionLoading}
          source={journal?.reflection_source ?? null}
        />
        <CierreScene word={today.cierre} />
      </Stack>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="warning" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </Container>
  );
}
