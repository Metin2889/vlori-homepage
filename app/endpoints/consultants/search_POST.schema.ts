import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  q: z.string().transform((s) => s.slice(0, 200)).optional(),
  modules: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  industries: z.array(z.string()).optional(),
  regions: z.array(z.string()).optional(),
  seniority: z.array(z.enum(["junior", "professional", "senior", "expert"])).optional(),
  maxRate: z.number().optional(),
  minRemote: z.number().optional(),
  availableBefore: z.date().optional(),
  verifiedOnly: z.boolean().optional(),
  projectId: z.number().int().optional(),
  sort: z.enum(["match", "bewertung", "tagessatz", "verfuegbarkeit"]).optional(),
  limit: z.number().min(1).max(100).optional(),
});
export type InputType = z.infer<typeof schema>;

export type ConsultantSummary = {
  userId: number;
  name: string;
  headline: string;
  city: string;
  region: string;
  modules: string[];
  technologies: string[];
  industries: string[];
  seniority: string;
  yearsExperience: number;
  dayRate: number | null;
  availableFrom: Date | null;
  remotePercent: number;
  verified: boolean;
  rating: number | null;
  reviewCount: number;
  s4Experience: boolean;
  matchScore: number | null;
  missingSkills: string[];
};

export type OutputType = {
  consultants: ConsultantSummary[];
  total: number;
  matchProject: { id: number; title: string } | null;
  myProjects: { id: number; title: string }[];
};

export const postConsultantsSearch = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/consultants/search`, "POST", schema.parse(body), init);