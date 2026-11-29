import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import type { EditableConsultant } from "../profile/me_GET.schema";

export const schema = z
  .object({
    text: z.string().max(40000).optional(),
    pdfBase64: z.string().max(4_000_000, "Die PDF-Datei ist zu groß (max. ca. 3 MB).").optional(),
  })
  .refine((v) => (v.text && v.text.trim().length > 40) || v.pdfBase64, "Bitte Lebenslauf-Text einfügen oder eine PDF hochladen.");
export type InputType = z.infer<typeof schema>;

export type OutputType = { profile: Partial<EditableConsultant>; summary: string };

export const postAiCvParse = (body: InputType, init?: RequestInit) =>
  apiFetch<OutputType>(`/_api/ai/cv_parse`, "POST", schema.parse(body), init);