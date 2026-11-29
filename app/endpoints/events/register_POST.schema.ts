import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ eventId: z.number().int(), register: z.boolean() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { registered: boolean };

export const postEventRegister = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/events/register`, "POST", schema.parse(body), init);