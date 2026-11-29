import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ projectId: z.number().int(), userId: z.number().int(), favorite: z.boolean() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { favorite: boolean };

export const postCandidateFavorite = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/candidates/favorite`, "POST", schema.parse(body), init);