import { get } from "./client";
import type { ChartOut } from "./types";

export const fetchChart = () => get<ChartOut>("/api/chart");
