// Shared types mirroring the Astr-OS FastAPI responses.

export type ProfileOut = {
  id: string;
  name: string;
  birth_date: string; // YYYY-MM-DD
  birth_time: string; // HH:MM
  birth_place_label: string;
  latitude: number;
  longitude: number;
  timezone: string;
  has_chart: boolean;
};

export type GeocodeResponse = {
  label: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type ProfileInput = {
  name: string;
  birth_date: string;
  birth_time: string;
  birth_place_label: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type Planet = {
  longitude: number;
  sign: string;
  sign_longitude: number;
  speed_longitude: number;
  retrograde: boolean;
  house?: number;
};

export type Aspect = {
  a: string;
  b: string;
  kind: string;
  angle: number;
  orb: number;
};

export type ChartOut = {
  profile_id: string;
  planets: Record<string, Planet>;
  houses: {
    cusps: number[];
    ascendant: { longitude: number; sign: string };
    midheaven: { longitude: number; sign: string };
    system: string;
  };
  aspects: Aspect[];
  computed_at: string;
};

export type TransitHit = {
  transit_planet: string;
  transit_sign: string;
  transit_retrograde: boolean;
  natal_point: string;
  kind: string;
  angle: number;
  orb: number;
  priority: number;
};

export type TransitsData = {
  computed_at: string;
  moon: { sign: string; longitude: number; retrograde: boolean };
  sun: { sign: string; longitude: number };
  highlights: TransitHit[];
  all_count: number;
};

export type PromptContext = {
  natalSummary: string;
  todayTransits: string;
  recentThemes: string;
};

export type TodayResponse = {
  date: string;
  transits: TransitsData;
  sintonia: string;
  pregunta: string;
  cierre: string;
  source: "pending" | "codex" | "stub";
  has_journal: boolean;
  prompt_context: PromptContext;
};

export type DailyNarrativeInput = {
  date: string;
  sintonia: string;
  pregunta: string;
  cierre: string;
  source: "codex" | "stub";
};

export type ReflectionPromptContext = {
  todayEntry: string;
  recentEntries: string;
  natalContext: string;
};

export type JournalOut = {
  id: string;
  date: string;
  text: string;
  reflection: string | null;
  reflection_source: string | null;
  reflection_prompt_context: ReflectionPromptContext;
};

export type ReflectionInput = {
  journal_entry_id: string;
  text: string;
  source: "codex" | "stub";
};

export type ReflectionOut = {
  id: string;
  journal_entry_id: string;
  text: string;
  source: string;
};

export type PastReading = {
  date: string;
  sintonia: string;
  pregunta: string;
  cierre: string;
  source: string;
  journal_text: string | null;
  reflection_text: string | null;
};
