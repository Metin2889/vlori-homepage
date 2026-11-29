import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({ id: z.coerce.number().int() });
export type InputType = z.infer<typeof schema>;
export type OutputType = {
  post: {
    id: number;
    type: string;
    title: string;
    body: string;
    module: string | null;
    tags: string[];
    likes: number;
    createdAt: Date;
    author: { id: number; name: string; subtitle: string; link: string; verified: boolean };
  };
  liked: boolean;
  comments: { id: number; body: string; createdAt: Date; author: { id: number; name: string; subtitle: string; link: string } }[];
};

export const getPostDetail = (params: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/posts/detail?id=${schema.parse(params).id}`, "GET", undefined, init);