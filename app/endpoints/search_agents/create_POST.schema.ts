import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  name: z.string().trim().min(2, "Bitte einen Namen angeben").max(120),
  filters: z.record(z.any()),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { id: number };

export const postSearchAgentCreate = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/search_agents/create`, "POST", schema.parse(body), init);