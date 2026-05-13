import { get, post } from "./client";
import type { JournalOut } from "./types";

export const fetchJournal = (date: string) =>
  get<JournalOut | null>(`/api/journal?date=${encodeURIComponent(date)}`);

export const upsertJournal = (input: { date: string; text: string }) =>
  post<JournalOut>("/api/journal", input);
