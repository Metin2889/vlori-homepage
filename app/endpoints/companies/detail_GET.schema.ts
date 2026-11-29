import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { ProjectSummary } from "../projects/search_POST.schema";

export const schema = z.object({ id: z.coerce.number().int() });
export type InputType = z.infer<typeof schema>;
export type OutputType = {
  company: {
    id: number;
    name: string;
    kind: string;
    industry: string;
    companySize: string;
    city: string;
    website: string;
    description: string;
    verified: boolean;
    ownerUserId: number;
    contactName: string;
    createdAt: Date;
  };
  projects: ProjectSummary[];
  stats: { openProjects: number; totalProjects: number; placements: number };
  isOwner: boolean;
};

export const getCompanyDetail = (params: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/companies/detail?id=${schema.parse(params).id}`, "GET", undefined, init);