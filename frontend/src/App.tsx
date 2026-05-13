import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { ApiError } from "./api/client";
import { fetchProfile } from "./api/profile";
import type { ProfileOut } from "./api/types";
import { ChartScreen } from "./screens/ChartScreen";
import { DailyScreen } from "./screens/DailyScreen";
import { HowItWorksScreen } from "./screens/HowItWorksScreen";
import { SetupScreen } from "./screens/SetupScreen";

type Status = "loading" | "setup" | "ready" | "edit" | "error";
type View = "daily" | "chart" | "howitworks";

export default function App() {
  const [status, setStatus] = useState<Status>("loading");
  const [view, setView] = useState<View>("daily");
  const [profile, setProfile] = useState<ProfileOut | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProfile()
      .then((p) => {
        if (cancelled) return;
        if (!p) {
          setStatus("setup");
        } else {
          setProfile(p);
          setStatus("ready");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setErrMsg(err instanceof ApiError ? err.message : String(err));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "loading") {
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
            Astr-OS arrancando...
          </Typography>
        </Stack>
      </Container>
    );
  }

  if (status === "error") {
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
        <Box>
          <Alert severity="error">
            No pudimos contactar el motor local de Astr-OS.
            {errMsg ? ` (${errMsg})` : null}
          </Alert>
          <Typography variant="body2" sx={{ mt: 2 }} color="text.secondary">
            Verifica que el backend este corriendo y refresca esta pantalla.
          </Typography>
        </Box>
      </Container>
    );
  }

  if (status === "setup") {
    return (
      <SetupScreen
        onSaved={(p) => {
          setProfile(p);
          setStatus("ready");
        }}
      />
    );
  }

  if (status === "edit" && profile) {
    return (
      <SetupScreen
        existing={profile}
        onSaved={(p) => {
          setProfile(p);
          setStatus("ready");
        }}
        onCancel={() => setStatus("ready")}
      />
    );
  }

  if (status === "ready" && profile) {
    if (view === "chart") {
      return (
        <ChartScreen profile={profile} onBack={() => setView("daily")} />
      );
    }
    if (view === "howitworks") {
      return <HowItWorksScreen onBack={() => setView("daily")} />;
    }
    return (
      <DailyScreen
        profile={profile}
        onEditProfile={() => setStatus("edit")}
        onViewChart={() => setView("chart")}
        onViewHowItWorks={() => setView("howitworks")}
      />
    );
  }

  return null;
}
