import { z } from "zod";
import { apiFetch } from "../helpers/apiFetch";
import type { ProjectSummary } from "./projects/search_POST.schema";
import type { ConsultantSummary } from "./consultants/search_POST.schema";

export const schema = z.object({});

export type OutputType = {
  stats: { openProjects: number; consultants: number; companies: number; posts: number; avgDayRate: number | null };
  moduleCounts: Record<string, number>;
  experts: ConsultantSummary[];
  events: { id: number; title: string; type: string; startsAt: Date; city: string; isOnline: boolean; module: string | null }[];
  posts: { id: number; title: string; type: string; module: string | null; authorName: string; createdAt: Date; likes: number }[];
};

export const getHome = (init?: RequestInit) => apiFetch<OutputType>(`/_api/home`, "GET", undefined, init);
export type { ProjectSummary };