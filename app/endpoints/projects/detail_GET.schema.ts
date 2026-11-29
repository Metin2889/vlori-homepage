import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { MatchResult } from "../../helpers/matchEngine";
import type { ProjectSummary } from "./search_POST.schema";

export const schema = z.object({ id: z.coerce.number().int() });
export type InputType = z.infer<typeof schema>;

export type ProjectDetail = {
  id: number;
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
  startDate: Date | null;
  contractType: string;
  seniority: string;
  minYears: number;
  dayRateMin: number | null;
  dayRateMax: number | null;
  languages: string[];
  certifications: string[];
  projectApproach: string | null;
  requiresS4: boolean;
  requiresLeadership: boolean;
  requiresInternational: boolean;
  status: string;
  featured: boolean;
  views: number;
  createdAt: Date;
};

export type Applicant = {
  applicationId: number;
  userId: number;
  name: string;
  headline: string;
  city: string;
  verified: boolean;
  status: string;
  matchScore: number;
  message: string;
  createdAt: Date;
};

export type Suggestion = {
  userId: number;
  name: string;
  headline: string;
  city: string;
  verified: boolean;
  dayRate: number | null;
  availableFrom: Date | null;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
};

export type OutputType = {
  project: ProjectDetail;
  company: {
    id: number;
    name: string;
    kind: string;
    industry: string;
    city: string;
    companySize: string;
    description: string;
    verified: boolean;
    ownerUserId: number;
    openProjects: number;
  };
  match: MatchResult | null;
  profileIncomplete: boolean;
  saved: boolean;
  application: { status: string; createdAt: Date; matchScore: number } | null;
  isOwner: boolean;
  applicants: Applicant[];
  suggestions: Suggestion[];
  similar: ProjectSummary[];
};

export const getProjectDetail = (params: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/projects/detail?id=${schema.parse(params).id}`, "GET", undefined, init);