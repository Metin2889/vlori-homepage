import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  applicationId: z.number().int(),
  status: z.enum(["eingereicht", "gesichtet", "interview", "zusage", "absage"]),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };

export const postApplicationStatus = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/applications/update_status`, "POST", schema.parse(body), init);