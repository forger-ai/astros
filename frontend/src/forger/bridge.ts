/**
 * Thin wrapper over the Forger Desktop bridge.
 *
 * Forger Desktop injects `window.forgerApp` into installed apps. It exposes a
 * `startCodexTask` method that runs a prompt template (declared in this app's
 * `manifest.json`) through Codex, and a way to subscribe to task updates.
 *
 * Astr-OS uses two prompt templates:
 *  - `daily_reading`     — sintonia + pregunta + cierre
 *  - `daily_reflection`  — espejo
 *
 * If `window.forgerApp` is not present (e.g. running outside Forger Desktop in
 * a plain browser), `runStringTemplate` throws `ForgerUnavailable` so callers
 * can fall back to the local stub narrative.
 */

export type CodexTaskStatus =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "canceled";

export type CodexTask = {
  runId: string;
  status: CodexTaskStatus;
  resultText?: string;
  error?: string;
  progressLog?: unknown[];
};

type CodexArg =
  | { type: "string"; value: string }
  | { type: "file"; name: string; mimeType?: string; dataBase64: string };

type CodexArgs = Record<string, CodexArg>;

declare global {
  interface Window {
    forgerApp?: {
      startCodexTask(opts: {
        templateId: string;
        arguments: CodexArgs;
      }): Promise<CodexTask>;
      getCodexTask(runId: string): Promise<CodexTask>;
      onCodexTaskUpdated(
        cb: (event: { task: CodexTask }) => void,
      ): () => void;
    };
  }
}

export class ForgerUnavailable extends Error {
  constructor() {
    super("Forger Desktop bridge is not connected");
    this.name = "ForgerUnavailable";
  }
}

export function isForgerAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.forgerApp !== "undefined";
}

function isTerminal(t: CodexTask): boolean {
  return (
    t.status === "completed" || t.status === "failed" || t.status === "canceled"
  );
}

async function waitForTask(initial: CodexTask): Promise<CodexTask> {
  if (isTerminal(initial)) return initial;
  const api = window.forgerApp!;
  const refreshed = await api.getCodexTask(initial.runId);
  if (isTerminal(refreshed)) return refreshed;
  return new Promise((resolve) => {
    const unsubscribe = api.onCodexTaskUpdated((event) => {
      if (event.task.runId !== initial.runId) return;
      if (isTerminal(event.task)) {
        unsubscribe();
        resolve(event.task);
      }
    });
  });
}

export async function runStringTemplate(
  templateId: string,
  args: Record<string, string>,
): Promise<string> {
  if (!isForgerAvailable()) throw new ForgerUnavailable();
  const api = window.forgerApp!;
  const wrapped: CodexArgs = {};
  for (const [k, v] of Object.entries(args)) {
    wrapped[k] = { type: "string", value: v };
  }
  const started = await api.startCodexTask({
    templateId,
    arguments: wrapped,
  });
  const final = await waitForTask(started);
  if (final.status !== "completed") {
    throw new Error(final.error ?? "Codex task did not complete");
  }
  return final.resultText ?? "";
}

/**
 * Forgiving JSON parser for Codex responses. Tries direct JSON, then a
 * fenced ```json``` block, then the largest {...} substring. Throws a
 * SyntaxError with a short preview if none of those parse.
 *
 * Kept for templates that genuinely need structured output; the daily
 * loop uses `parseDailyReading` and `parseDailyReflection` below.
 */
export function parseCodexJson<T>(raw: string): T {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    /* fall through */
  }
  const fenced = trimmed.match(/^```(?:[\w-]*)?\s*([\s\S]*?)\s*```/);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]) as T;
    } catch {
      /* fall through */
    }
  }
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(trimmed.slice(first, last + 1)) as T;
    } catch {
      /* fall through */
    }
  }
  throw new SyntaxError(
    `Codex no devolvio JSON valido. Recorte: ${trimmed.slice(0, 140)}`,
  );
}

export type DailyReadingNarrative = {
  sintonia: string;
  pregunta: string;
  cierre: string;
};

/**
 * Parser for the `daily_reading` prompt output.
 *
 * Expected shape, one section per line:
 *
 *     SINTONIA: ...
 *     PREGUNTA: ...
 *     CIERRE: ...
 *
 * Tolerant of surrounding prose (e.g. greeting) and minor formatting
 * deviations: extra blank lines, trailing punctuation on labels, etc.
 */
export function parseDailyReading(raw: string): DailyReadingNarrative {
  const text = stripCodeFences(raw).trim();
  const grab = (label: string, others: string[]): string => {
    const others_or = others.join("|");
    const pattern = new RegExp(
      String.raw`(?:^|\n)\s*${label}\s*[:\-]?\s*([\s\S]*?)(?=\n\s*(?:${others_or})\s*[:\-]|$)`,
      "i",
    );
    const match = text.match(pattern);
    return (match?.[1] ?? "").trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, "");
  };

  const sintonia = grab("SINTONIA", ["PREGUNTA", "CIERRE"]);
  const pregunta = grab("PREGUNTA", ["SINTONIA", "CIERRE"]);
  const cierre = grab("CIERRE", ["SINTONIA", "PREGUNTA"]);

  if (!sintonia || !pregunta || !cierre) {
    throw new Error(
      `Codex no devolvio las tres secciones esperadas. Recorte: ${text.slice(0, 160)}`,
    );
  }
  return { sintonia, pregunta, cierre };
}

/**
 * Parser for the `daily_reflection` prompt output, which is just plain
 * prose. Strips an outer code fence if present and trims whitespace.
 */
export function parseDailyReflection(raw: string): { reflejo: string } {
  const text = stripCodeFences(raw).trim();
  if (!text) throw new Error("Codex devolvio una respuesta vacia");
  return { reflejo: text };
}

function stripCodeFences(raw: string): string {
  const m = raw.trim().match(/^```(?:[\w-]*)?\s*([\s\S]*?)\s*```$/);
  return m ? m[1] : raw;
}
