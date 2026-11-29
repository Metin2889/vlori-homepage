import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  type: z.string().optional(),
  types: z.string().optional(), // comma-separated
  module: z.string().optional(),
  q: z.string().optional(),
  sort: z.enum(["neueste", "beliebt"]).optional(),
});
export type InputType = z.infer<typeof schema>;

export type PostSummary = {
  id: number;
  type: string;
  title: string;
  excerpt: string;
  module: string | null;
  tags: string[];
  likes: number;
  comments: number;
  createdAt: Date;
  author: { id: number; name: string; headline: string; verified: boolean };
};

export type OutputType = { posts: PostSummary[]; moduleCounts: Record<string, number> };

export const getPosts = (params: InputType, init?: RequestInit) => {
  const qs = new URLSearchParams();
  Object.entries(schema.parse(params)).forEach(([k, v]) => v && qs.set(k, String(v)));
  return apiFetch<OutputType>(`/_api/posts/list?${qs.toString()}`, "GET", undefined, init);
};