import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ ids: z.array(z.number().int()).optional() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };

export const postNotificationsRead = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/notifications/read`, "POST", schema.parse(body), init);