import superjson from "superjson";
import { flootAi, FlootAiOutOfCreditsError } from "@floot/ai";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { interviewCore } from "../../helpers/interviewCore";
import { schema, type OutputType } from "./transcribe_POST.schema";

// Speech-to-text for interview answers. The audio is only passed through for
// transcription and never stored — only the text the candidate submits is kept.
export async function handle(request: Request) {
  try {
    await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const r: any = await flootAi.transcribe({
      model: "gemini-3.5-transcribe",
      input: [{ type: "audio", data: input.audioBase64, mime_type: input.mimeType }],
      generation_config: {
        transcription_config: {
          mode: "smart",
          language_codes: ["de-DE"],
          custom_vocabulary: interviewCore.sapVocabulary,
        },
      },
    } as any);
    const text = String(r.output_text ?? "").trim();
    return apiResponse.ok({ text } satisfies OutputType);
  } catch (e) {
    if (e instanceof FlootAiOutOfCreditsError) return apiResponse.error("Die Spracherkennung ist vorübergehend nicht verfügbar.", 503);
    return apiResponse.fromError(e);
  }
}
