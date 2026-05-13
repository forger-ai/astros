/**
 * Local fallback narrative when Forger Desktop / Codex are not available.
 *
 * The astronomy is real; the prose here is intentionally generic so the user
 * still gets a coherent loop while developing outside Forger Desktop.
 */

import type { TodayResponse } from "../api/types";

const MOON_PROMPTS: Record<string, string> = {
  aries: "Que parte tuya esta pidiendo iniciar algo hoy, aunque sea pequeno?",
  tauro: "Que necesita tu cuerpo hoy para sentirse a gusto?",
  geminis: "Con quien te interesa conversar hoy, y por que?",
  cancer: "Que parte de tu vida intima te esta pidiendo mas cuidado esta semana?",
  leo: "Donde sentis ganas de ser visto hoy, sin pedir permiso?",
  virgo: "Que detalle pequeno podria ordenar algo grande hoy?",
  libra: "Que vinculo te esta pidiendo atencion en equilibrio hoy?",
  escorpio: "Que verdad estas evitando mirar de frente?",
  sagitario: "Que pregunta grande esta latente en vos hoy?",
  capricornio: "Cual seria el primer paso concreto hacia algo importante para vos?",
  acuario: "Que idea propia te gustaria probar en serio?",
  piscis: "Que parte de vos esta pidiendo soltar hoy?",
};

const MOON_CIERRES: Record<string, string> = {
  aries: "iniciar",
  tauro: "habitar",
  geminis: "conversar",
  cancer: "cuidar",
  leo: "brillar",
  virgo: "ordenar",
  libra: "equilibrar",
  escorpio: "mirar",
  sagitario: "ampliar",
  capricornio: "sostener",
  acuario: "imaginar",
  piscis: "soltar",
};

export type ReadingNarrative = {
  sintonia: string;
  pregunta: string;
  cierre: string;
};

export function buildStubReading(today: TodayResponse): ReadingNarrative {
  const moonSign = today.transits?.moon?.sign ?? "cancer";
  const top = today.transits?.highlights?.[0];

  let sintonia: string;
  if (top) {
    sintonia = `Hoy la luna pasa por ${moonSign}, y se destaca un ${top.kind} entre ${top.transit_planet} en ${top.transit_sign} y tu ${top.natal_point} natal. Es un dia para notar que se mueve, sin forzar respuestas.`;
  } else {
    sintonia = `Hoy la luna pasa por ${moonSign}. No hay aspectos exactos contra tu carta, asi que es un dia mas tranquilo: una buena oportunidad para escuchar lo de adentro sin urgencias.`;
  }

  return {
    sintonia,
    pregunta: MOON_PROMPTS[moonSign] ?? MOON_PROMPTS.cancer,
    cierre: MOON_CIERRES[moonSign] ?? "presente",
  };
}

export function buildStubReflection(entryText: string): { reflejo: string } {
  const trimmed = entryText.trim();
  const opener =
    trimmed.length > 80 ? trimmed.slice(0, 80).trimEnd() + "..." : trimmed;
  return {
    reflejo: `Tomo esto que escribiste hoy: "${opener}". Quedate con la imagen mas concreta que te aparecio. Cuando vuelvas manana, podemos mirar si se repite.`,
  };
}
