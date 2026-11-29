import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  targetType: z.enum(["projekt", "profil", "unternehmen", "beitrag", "kommentar", "nachricht"]),
  targetId: z.number().int(),
  reason: z.string().min(2).max(200),
  details: z.string().max(2000).default(""),
});
export type InputType = z.input<typeof schema>;
export type OutputType = { ok: true };

export const postReportCreate = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/reports/create`, "POST", schema.parse(body), init);