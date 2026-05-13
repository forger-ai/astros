import { get, post } from "./client";
import type {
  GeocodeResponse,
  ProfileInput,
  ProfileOut,
} from "./types";

export const fetchProfile = () => get<ProfileOut | null>("/api/profile");

export const upsertProfile = (input: ProfileInput) =>
  post<ProfileOut>("/api/profile", input);

export const searchPlaces = (query: string, signal?: AbortSignal) =>
  get<GeocodeResponse[]>(
    `/api/profile/place-search?q=${encodeURIComponent(query)}`,
    signal,
  );
