import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z.object({
  // ~3 MB of audio after base64 — about 3 minutes of compressed speech.
  audioBase64: z.string().min(100).max(4_000_000, "Die Aufnahme ist zu lang. Bitte höchstens ca. 3 Minuten sprechen."),
  mimeType: z.enum(["audio/webm", "audio/mp4", "audio/ogg", "audio/mpeg", "audio/wav"]),
});
export type InputType = z.infer<typeof schema>;
export type OutputType = { text: string };

export const postInterviewTranscribe = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/interview/transcribe`, "POST", schema.parse(body), init);
