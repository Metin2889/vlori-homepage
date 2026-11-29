import { z } from "zod";
import { apiFetch } from "../helpers/apiFetch";
import type { MatchResult } from "../helpers/matchEngine";

export const schema = z.object({});

export type MatchCenterItem = {
  rank: number;
  projectId: number;
  title: string;
  companyId: number;
  companyName: string;
  companyVerified: boolean;
  modules: string[];
  city: string;
  remotePercent: number;
  durationMonths: number;
  startDate: Date | null;
  dayRateMin: number | null;
  dayRateMax: number | null;
  contractType: string;
  saved: boolean;
  match: MatchResult;
  strengths: string[];
};

export type OutputType = {
  profileReady: boolean;
  completeness: number;
  consideredProjects: number;
  items: MatchCenterItem[];
  improvements: { text: string; projects: number }[];
};

export const getMatchCenter = (init?: RequestInit) => apiFetch<OutputType>(`/_api/match_center`, "GET", undefined, init);