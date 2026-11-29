import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { CareerItem, ReferenceItem } from "../consultants/detail_GET.schema";

export const schema = z.object({});

export type EditableConsultant = {
  headline: string;
  bio: string;
  city: string;
  region: string;
  remotePercent: number;
  travelWillingness: number;
  dayRate: number | null;
  availableFrom: Date | null;
  yearsExperience: number;
  seniority: "junior" | "professional" | "senior" | "expert";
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
  career: CareerItem[];
  projectReferences: ReferenceItem[];
};

export type EditableCompany = {
  name: string;
  kind: string;
  industry: string;
  companySize: string;
  city: string;
  website: string;
  description: string;
};

export type OutputType =
  | { kind: "consultant"; displayName: string; verified: boolean; profile: EditableConsultant }
  | { kind: "company"; displayName: string; verified: boolean; companyId: number; company: EditableCompany };

export const getProfileMe = (init?: RequestInit) => apiFetch<OutputType>(`/_api/profile/me`, "GET", undefined, init);