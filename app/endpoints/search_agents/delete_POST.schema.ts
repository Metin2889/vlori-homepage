import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ id: z.number().int() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };

export const postSearchAgentDelete = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/search_agents/delete`, "POST", schema.parse(body), init);