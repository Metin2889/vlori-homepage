import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  postId: z.number().int(),
  body: z.string().trim().min(2, "Kommentar ist zu kurz").max(4000),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { id: number };

export const postComment = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/posts/comment`, "POST", schema.parse(body), init);