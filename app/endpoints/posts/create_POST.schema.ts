import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  type: z.enum(["diskussion", "frage", "best_practice", "erfahrungsbericht", "blog", "kooperation"]),
  title: z.string().trim().min(8, "Titel bitte mit mindestens 8 Zeichen").max(160),
  body: z.string().trim().min(20, "Bitte mindestens 20 Zeichen schreiben").max(10000),
  module: z.string().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(6).default([]),
});
export type InputType = z.input<typeof schema>;
export type OutputType = { id: number };

export const postPostCreate = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/posts/create`, "POST", schema.parse(body), init);