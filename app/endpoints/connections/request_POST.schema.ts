import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  userId: z.number().int(),
  action: z.enum(["anfragen", "annehmen", "entfernen"]),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { status: "keine" | "ausstehend" | "verbunden" };

export const postConnection = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/connections/request`, "POST", schema.parse(body), init);