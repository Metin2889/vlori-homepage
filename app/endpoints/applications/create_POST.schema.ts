import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  projectId: z.number().int(),
  message: z.string().trim().max(3000).default(""),
});
export type InputType = z.input<typeof schema>;
export type OutputType = { applicationId: number; matchScore: number };

export const postApplicationCreate = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/applications/create`, "POST", schema.parse(body), init);