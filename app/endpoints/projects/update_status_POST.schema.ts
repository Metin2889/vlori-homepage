import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  projectId: z.number().int(),
  status: z.enum(["offen", "besetzt", "pausiert"]),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };

export const postProjectStatus = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/projects/update_status`, "POST", schema.parse(body), init);