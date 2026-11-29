import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  title: z.string().trim().min(5, "Titel ist zu kurz").max(140),
  description: z.string().trim().min(30, "Bitte beschreiben Sie das Projekt ausführlicher (mind. 30 Zeichen).").max(8000),
  tasks: z.array(z.string().trim().min(1).max(300)).max(12),
  modules: z.array(z.string().max(40)).min(1, "Bitte mindestens ein SAP-Modul wählen").max(15),
  technologies: z.array(z.string().max(60)).max(20),
  industry: z.string().max(80),
  city: z.string().trim().max(80),
  region: z.string().max(80),
  remotePercent: z.number().int().min(0).max(100),
  durationMonths: z.number().int().min(1).max(60),
  startDate: z.date().nullable(),
  contractType: z.enum(["freelance", "festanstellung", "arbeitnehmerueberlassung"]),
  seniority: z.enum(["junior", "professional", "senior", "expert"]),
  minYears: z.number().int().min(0).max(40),
  dayRateMin: z.number().int().min(0).max(5000).nullable(),
  dayRateMax: z.number().int().min(0).max(5000).nullable(),
  languages: z.array(z.string().max(40)).max(10),
  certifications: z.array(z.string().max(160)).max(15),
  projectApproach: z.string().max(40).nullable(),
  requiresS4: z.boolean(),
  requiresLeadership: z.boolean(),
  requiresInternational: z.boolean(),
}).refine((v) => v.dayRateMin == null || v.dayRateMax == null || v.dayRateMin <= v.dayRateMax, {
  message: "Der minimale Tagessatz darf nicht über dem maximalen liegen.",
  path: ["dayRateMin"],
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { id: number; notified: number };

export const postProjectCreate = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/projects/create`, "POST", schema.parse(body), init);