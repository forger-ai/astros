import { get, post } from "./client";
import type {
  GeocodeResponse,
  ProfileInput,
  ProfileOut,
} from "./types";

export const fetchProfile = () => get<ProfileOut | null>("/api/profile");

export const upsertProfile = (input: ProfileInput) =>
  post<ProfileOut>("/api/profile", input);

export const geocodePlace = (query: string) =>
  post<GeocodeResponse>("/api/profile/geocode", { query });
