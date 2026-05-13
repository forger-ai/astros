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
 * The Codex prompt templates in Astr-OS ask for a pure JSON response, but
 * models sometimes wrap the JSON in a ```json fence. This helper strips that
 * before parsing.
 */
export function parseCodexJson<T>(raw: string): T {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  const body = fenced ? fenced[1] : trimmed;
  return JSON.parse(body) as T;
}
