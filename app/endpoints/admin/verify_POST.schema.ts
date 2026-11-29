import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  kind: z.enum(["profil", "unternehmen"]),
  id: z.number().int(),
  verified: z.boolean(),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };

export const postAdminVerify = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/admin/verify`, "POST", schema.parse(body), init);