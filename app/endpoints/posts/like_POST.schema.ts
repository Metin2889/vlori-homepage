import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ postId: z.number().int(), liked: z.boolean() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { liked: boolean; likes: number };

export const postLike = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/posts/like`, "POST", schema.parse(body), init);