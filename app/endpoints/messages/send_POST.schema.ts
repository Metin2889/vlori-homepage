import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  recipientId: z.number().int(),
  body: z.string().trim().min(1, "Nachricht darf nicht leer sein").max(5000),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { id: number };

export const postMessage = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/messages/send`, "POST", schema.parse(body), init);