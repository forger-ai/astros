import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import { SERIF_FAMILY } from "../theme";

type Stage = {
  index: string;
  label: string;
  title: string;
  body: string;
};

const DAILY_STAGES: Stage[] = [
  {
    index: "1/5",
    label: "EL CIELO DE HOY",
    title: "Un vistazo a lo que se mueve",
    body: "Astr-OS calcula los transitos del dia y elige dos o tres relevantes para tu carta natal. No es un horoscopo generico: son los planetas tocando placements especificos de tu mapa.",
  },
  {
    index: "2/5",
    label: "LA SINTONIA",
    title: "Como leer el dia para vos",
    body: "Un parrafo corto en segunda persona que conecta el cielo de hoy con tu carta. Tono de coach holistico moderno: no te dice que va a pasar, te invita a notar que se esta moviendo.",
  },
  {
    index: "3/5",
    label: "LA PREGUNTA",
    title: "Una invitacion a escuchar",
    body: "Una pregunta abierta para que escribas una o dos oraciones. Es el paso mas importante del ritual: te escuchas. Solo tu computador lo lee.",
  },
  {
    index: "4/5",
    label: "EL ESPEJO",
    title: "Un eco con memoria",
    body: "Si escribiste, Astr-OS toma esa entrada y la cruza con lo que escribiste en dias anteriores y con tu carta natal. Devuelve un reflejo corto que activa la memoria. Aca vive el momento donde la app se vuelve cada vez mas tuya.",
  },
  {
    index: "5/5",
    label: "EL CIERRE",
    title: "Una palabra para llevarte",
    body: "Una intencion corta para el dia, en una o dos palabras. La leves al pasillo, al cafe, a la primera reunion.",
  },
];

type Props = {
  onBack: () => void;
};

export function HowItWorksScreen({ onBack }: Props) {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 4, sm: 6 } }}>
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
            <Typography variant="h4" sx={{ mt: 0.5 }}>
              Como funciona
            </Typography>
          </Box>
          <Button variant="text" size="small" onClick={onBack}>
            ← Volver
          </Button>
        </Stack>

        <Typography variant="body1" color="text.secondary">
          Astr-OS es un ritual diario de astrologia practica que vive 100% en
          tu equipo. Astrologia como herramienta de autoconocimiento, no como
          prediccion: no te dice que va a pasar, te invita a notar que se esta
          moviendo.
        </Typography>

        <Box>
          <Typography
            variant="overline"
            color="primary.dark"
            sx={{ letterSpacing: "0.2em" }}
          >
            El ritual del dia
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Cinco escenas, de arriba hacia abajo. Podes hacer las cinco en uno
            o dos minutos, o solo leer.
          </Typography>
        </Box>

        <Stack spacing={1.5}>
          {DAILY_STAGES.map((stage) => (
            <Card key={stage.index}>
              <CardContent
                sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chip
                    size="small"
                    label={stage.index}
                    sx={{ fontFamily: "monospace" }}
                  />
                  <Typography
                    variant="overline"
                    color="primary.dark"
                    sx={{ letterSpacing: "0.2em", fontWeight: 600 }}
                  >
                    {stage.label}
                  </Typography>
                </Stack>
                <Typography
                  sx={{
                    fontFamily: SERIF_FAMILY,
                    fontSize: "1.1rem",
                    lineHeight: 1.5,
                  }}
                >
                  {stage.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stage.body}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>

        <Box mt={1}>
          <Typography
            variant="overline"
            color="primary.dark"
            sx={{ letterSpacing: "0.2em" }}
          >
            Mas alla del dia
          </Typography>
        </Box>

        <Card>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Mi carta
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Tu carta natal completa: planetas, casas y aspectos. Cada
              elemento es interactivo — pasa el mouse sobre cualquier glifo
              para ver una pista corta. Es lo que la app usa para personalizar
              la lectura del dia.
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Tu diario y la memoria
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Lo que escribis cada dia queda guardado en tu equipo. Con cada
              entrada nueva, el espejo se vuelve mas afinado: la app empieza a
              notar patrones recurrentes en lo que decis y los conecta con
              placements de tu carta.
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ backgroundColor: "#f4ede2" }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Privacidad y como se calcula
            </Typography>
            <Stack spacing={1} mt={1}>
              <Typography variant="body2" color="text.secondary">
                · Las posiciones astronomicas se calculan offline con Swiss
                Ephemeris. No se contactan APIs externas.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                · El lugar de nacimiento usa OpenStreetMap, solo durante el
                setup, para resolverse en coordenadas y zona horaria.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                · La narrativa (sintonia, pregunta, cierre, espejo) la escribe
                Codex a traves de Forger Desktop. La app no tiene su propia
                API key.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                · Tu carta, tu diario y las reflexiones viven en una base
                SQLite local. No salen de tu computador, ni siquiera para la
                IA.
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          Astrologia como espejo, no como oraculo. Si la herramienta no esta
          funcionando como esperabas, decimelo y la afinamos juntxs.
        </Typography>
      </Stack>
    </Container>
  );
}
