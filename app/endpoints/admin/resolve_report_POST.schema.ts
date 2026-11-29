import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  reportId: z.number().int(),
  status: z.enum(["erledigt", "abgelehnt", "offen"]),
  note: z.string().max(1000).default(""),
  removeContent: z.boolean().default(false),
});
export type InputType = z.input<typeof schema>;
export type OutputType = { ok: true; removed: boolean };

export const postResolveReport = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/admin/resolve_report`, "POST", schema.parse(body), init);