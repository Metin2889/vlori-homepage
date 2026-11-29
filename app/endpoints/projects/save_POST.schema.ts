import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ projectId: z.number().int(), saved: z.boolean() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { saved: boolean };

export const postProjectSave = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/projects/save`, "POST", schema.parse(body), init);