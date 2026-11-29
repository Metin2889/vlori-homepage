import { z } from "zod";
import { apiFetch } from "../helpers/apiFetch";
import type { ProjectSummary } from "./projects/search_POST.schema";

export const schema = z.object({});

export type DashApplication = {
  id: number;
  projectId: number;
  projectTitle: string;
  companyName: string;
  status: string;
  matchScore: number;
  createdAt: Date;
};

export type DashApplicant = {
  applicationId: number;
  userId: number;
  name: string;
  headline: string;
  verified: boolean;
  projectId: number;
  projectTitle: string;
  status: string;
  matchScore: number;
  createdAt: Date;
};

export type DashNotification = { id: number; title: string; body: string; link: string | null; isRead: boolean; createdAt: Date };
export type DashAgent = { id: number; name: string; filters: Record<string, unknown>; emailEnabled: boolean; createdAt: Date; hits: number };

export type ConsultantDashboard = {
  kind: "consultant";
  name: string;
  completeness: { percent: number; missing: string[] };
  verified: boolean;
  stats: { applications: number; interviews: number; saved: number; connections: number };
  recommended: ProjectSummary[];
  applications: DashApplication[];
  saved: ProjectSummary[];
  agents: DashAgent[];
  notifications: DashNotification[];
};

export type CompanyDashboard = {
  kind: "company";
  name: string;
  company: { id: number; name: string; verified: boolean; kind: string } | null;
  stats: { openProjects: number; applicants: number; interviews: number; views: number };
  projects: (ProjectSummary & { views: number; newApplicants: number })[];
  applicants: DashApplicant[];
  talents: { userId: number; name: string; headline: string; verified: boolean; matchScore: number; projectTitle: string; projectId: number }[];
  notifications: DashNotification[];
};

export type OutputType = ConsultantDashboard | CompanyDashboard;

export const getDashboard = (init?: RequestInit) => apiFetch<OutputType>(`/_api/dashboard`, "GET", undefined, init);
