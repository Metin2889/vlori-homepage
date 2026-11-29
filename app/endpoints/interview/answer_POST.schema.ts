import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { InterviewView } from "./state_GET.schema";

export const schema = z.object({
  interviewId: z.number().int(),
  index: z.number().int().min(0),
  answer: z
    .string()
    .trim()
    .min(1, "Bitte geben Sie eine Antwort ein.")
    .max(4000, "Die Antwort ist zu lang (max. 4.000 Zeichen)."),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { interview: InterviewView };

export const postInterviewAnswer = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/interview/answer`, "POST", schema.parse(body), init);
