import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { MatchResult } from "../../helpers/matchEngine";

export const schema = z.object({ projectId: z.coerce.number().int().optional() });
export type InputType = z.infer<typeof schema>;

export type Candidate = {
  rank: number;
  userId: number;
  name: string;
  headline: string;
  city: string;
  verified: boolean;
  seniority: string;
  yearsExperience: number;
  dayRate: number | null;
  availableFrom: Date | null;
  remotePercent: number;
  modules: string[];
  rating: number | null;
  applied: boolean;
  applicationStatus: string | null;
  favorite: boolean;
  match: MatchResult;
};

export type OutputType = {
  projects: { id: number; title: string; status: string; modules: string[] }[];
  project: { id: number; title: string; modules: string[]; dayRateMax: number | null; startDate: Date | null } | null;
  pool: number;
  candidates: Candidate[];
};

export const getTopCandidates = (params: InputType, init?: RequestInit) => {
  const p = schema.parse(params);
  return apiFetch<OutputType>(`/_api/candidates/top${p.projectId ? `?projectId=${p.projectId}` : ""}`, "GET", undefined, init);
};