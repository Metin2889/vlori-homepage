import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({});
export type AdminReport = {
  id: number;
  targetType: string;
  targetId: number;
  targetLabel: string;
  targetLink: string | null;
  reason: string;
  details: string;
  status: "offen" | "erledigt" | "abgelehnt";
  resolutionNote: string;
  createdAt: Date;
  reporterName: string;
};
export type OutputType = {
  stats: { users: number; consultants: number; companies: number; openProjects: number; openReports: number; pendingVerifications: number };
  reports: AdminReport[];
  consultants: { userId: number; name: string; email: string; headline: string; certifications: string[]; verified: boolean; createdAt: Date | null }[];
  companies: { id: number; name: string; kind: string; city: string; website: string; ownerEmail: string; verified: boolean; createdAt: Date }[];
};

export const getAdminOverview = (init?: RequestInit) => apiFetch<OutputType>(`/_api/admin/overview`, "GET", undefined, init);