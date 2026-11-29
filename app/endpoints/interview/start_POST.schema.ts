import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { InterviewView } from "./state_GET.schema";

export const schema = z.object({});
export type InputType = z.infer<typeof schema>;
export type OutputType = { interview: InterviewView };

export const postInterviewStart = (body: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/interview/start`, "POST", schema.parse(body), init);
