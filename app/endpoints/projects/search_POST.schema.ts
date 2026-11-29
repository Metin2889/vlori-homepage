import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  q: z.string().transform((s) => s.slice(0, 200)).optional(),
  modules: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  industries: z.array(z.string()).optional(),
  regions: z.array(z.string()).optional(),
  minRemote: z.number().min(0).max(100).optional(),
  maxDuration: z.number().optional(),
  startBefore: z.date().optional(),
  contractTypes: z.array(z.enum(["freelance", "festanstellung", "arbeitnehmerueberlassung"])).optional(),
  seniority: z.array(z.enum(["junior", "professional", "senior", "expert"])).optional(),
  sort: z.enum(["relevanz", "neueste", "match", "tagessatz"]).optional(),
  savedOnly: z.boolean().optional(),
  limit: z.number().min(1).max(100).optional(),
});

export type InputType = z.infer<typeof schema>;

export type ProjectSummary = {
  id: number;
  title: string;
  companyId: number;
  companyName: string;
  companyVerified: boolean;
  companyKind: string;
  modules: string[];
  technologies: string[];
  industry: string;
  city: string;
  region: string;
  remotePercent: number;
  durationMonths: number;
  startDate: Date | null;
  contractType: string;
  seniority: string;
  dayRateMin: number | null;
  dayRateMax: number | null;
  featured: boolean;
  status: string;
  createdAt: Date;
  applicationsCount: number;
  matchScore: number | null;
  saved: boolean;
};

export type OutputType = {
  projects: ProjectSummary[];
  total: number;
  personalized: boolean;
};

export const postProjectsSearch = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/projects/search`, "POST", schema.parse(body), init);