import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  prompt: z.string().trim().min(15, "Bitte beschreiben Sie das Projekt in mindestens einem Satz.").max(4000),
});
export type InputType = z.infer<typeof schema>;

export type ProjectDraft = {
  title: string;
  description: string;
  tasks: string[];
  modules: string[];
  technologies: string[];
  industry: string;
  city: string;
  region: string;
  remotePercent: number;
  durationMonths: number;
  startDate: string | null;
  contractType: "freelance" | "festanstellung" | "arbeitnehmerueberlassung";
  seniority: "junior" | "professional" | "senior" | "expert";
  minYears: number;
  dayRateMin: number | null;
  dayRateMax: number | null;
  languages: string[];
  certifications: string[];
  projectApproach: string | null;
  requiresS4: boolean;
  requiresLeadership: boolean;
  requiresInternational: boolean;
  rateRationale: string;
};

export type OutputType = {
  draft: ProjectDraft;
  candidates: { userId: number; name: string; headline: string; verified: boolean; matchScore: number; dayRate: number | null }[];
};

export const postAiProjectDraft = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/ai/project_draft`, "POST", schema.parse(body), init);