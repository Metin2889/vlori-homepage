import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

const career = z.object({ from: z.string().max(20), to: z.string().max(20), role: z.string().max(160), company: z.string().max(160), description: z.string().max(2000) });
const reference = z.object({
  title: z.string().max(200),
  client: z.string().max(160),
  industry: z.string().max(80),
  modules: z.array(z.string().max(40)).max(15),
  period: z.string().max(40),
  approach: z.string().max(40).optional(),
  description: z.string().max(3000),
});

export const consultantSchema = z.object({
  headline: z.string().trim().max(160),
  bio: z.string().max(4000),
  city: z.string().max(80),
  region: z.string().max(80),
  remotePercent: z.number().int().min(0).max(100),
  travelWillingness: z.number().int().min(0).max(100),
  dayRate: z.number().int().min(0).max(5000).nullable(),
  availableFrom: z.date().nullable(),
  yearsExperience: z.number().int().min(0).max(50),
  seniority: z.enum(["junior", "professional", "senior", "expert"]),
  modules: z.array(z.string().max(40)).max(30),
  technologies: z.array(z.string().max(60)).max(40),
  industries: z.array(z.string().max(80)).max(20),
  languages: z.array(z.string().max(40)).max(12),
  certifications: z.array(z.string().max(160)).max(30),
  contractTypes: z.array(z.string().max(40)).max(5),
  projectApproaches: z.array(z.string().max(40)).max(10),
  softSkills: z.array(z.string().max(60)).max(20),
  s4Experience: z.boolean(),
  leadership: z.boolean(),
  international: z.boolean(),
  career: z.array(career).max(30),
  projectReferences: z.array(reference).max(30),
});

export const companySchema = z.object({
  name: z.string().trim().min(2).max(140),
  kind: z.string().max(80),
  industry: z.string().max(80),
  companySize: z.string().max(40),
  city: z.string().max(80),
  website: z.string().max(200),
  description: z.string().max(4000),
});

export const schema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("consultant"), displayName: z.string().trim().min(2).max(100), profile: consultantSchema }),
  z.object({ kind: z.literal("company"), displayName: z.string().trim().min(2).max(100), company: companySchema }),
]);
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };

export const postProfileUpdate = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/profile/update`, "POST", schema.parse(body), init);