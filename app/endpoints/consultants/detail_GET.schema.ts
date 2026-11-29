import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { MatchResult } from "../../helpers/matchEngine";

export const schema = z.object({
  id: z.coerce.number().int(),
  projectId: z.coerce.number().int().optional(),
});
export type InputType = z.infer<typeof schema>;

export type CareerItem = { from: string; to: string; role: string; company: string; description: string };
export type ReferenceItem = {
  title: string;
  client: string;
  industry: string;
  modules: string[];
  period: string;
  approach?: string;
  description: string;
};

export type ConsultantProfile = {
  userId: number;
  name: string;
  memberSince: Date | null;
  headline: string;
  bio: string;
  city: string;
  region: string;
  remotePercent: number;
  travelWillingness: number;
  dayRate: number | null;
  availableFrom: Date | null;
  yearsExperience: number;
  seniority: string;
  modules: string[];
  technologies: string[];
  industries: string[];
  languages: string[];
  certifications: string[];
  contractTypes: string[];
  projectApproaches: string[];
  softSkills: string[];
  s4Experience: boolean;
  leadership: boolean;
  international: boolean;
  rating: number | null;
  reviewCount: number;
  placements: number;
  verified: boolean;
  interviewScore: number | null;
  interviewAt: Date | null;
  career: CareerItem[];
  references: ReferenceItem[];
};

export type OutputType = {
  profile: ConsultantProfile;
  isSelf: boolean;
  connection: "keine" | "ausstehend" | "verbunden" | "eingehend";
  connectionsCount: number;
  match: MatchResult | null;
  matchProject: { id: number; title: string } | null;
  myProjects: { id: number; title: string }[];
  posts: { id: number; title: string; type: string; createdAt: Date }[];
};

export const getConsultantDetail = (params: InputType, init?: RequestInit) => {
  const p = schema.parse(params);
  return apiFetch<OutputType>(
    `/_api/consultants/detail?id=${p.id}${p.projectId ? `&projectId=${p.projectId}` : ""}`,
    "GET",
    undefined,
    init
  );
};