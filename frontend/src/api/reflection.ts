import { post } from "./client";
import type { ReflectionInput, ReflectionOut } from "./types";

export const saveReflection = (input: ReflectionInput) =>
  post<ReflectionOut>("/api/reflection", input);
