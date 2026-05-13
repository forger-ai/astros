import { get, post } from "./client";
import type {
  DailyNarrativeInput,
  PastReading,
  TodayResponse,
} from "./types";

export const fetchToday = () => get<TodayResponse>("/api/daily/today");

export const saveTodayNarrative = (body: DailyNarrativeInput) =>
  post<TodayResponse>("/api/daily/today", body);

export const fetchHistory = (limit = 30) =>
  get<PastReading[]>(`/api/daily/history?limit=${encodeURIComponent(limit)}`);
