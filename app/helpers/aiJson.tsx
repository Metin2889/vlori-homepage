// Backend-only: one-shot structured extraction with Floot AI (gpt-6-luna, fast).
import { flootAi, FlootAiOutOfCreditsError } from "@floot/ai";
import superjson from "superjson";

export class AiUnavailableError extends Error {}

export async function aiJson<T>(instructions: string, input: string | any[]): Promise<T> {
  try {
    const r: any = await flootAi.chat({
      model: "gpt-6-luna",
      instructions: instructions + "\nAntworte ausschließlich mit einem gültigen JSON-Objekt, ohne Markdown und ohne Erklärung.",
      input,
      reasoning: { effort: "low" },
    } as any);
    const text: string = (r.output ?? [])
      .filter((o: any) => o.type === "message")
      .flatMap((o: any) => o.content ?? [])
      .filter((c: any) => c.type === "output_text")
      .map((c: any) => c.text)
      .join("\n");
    const clean = text.replace(/```json|```/g, "").trim();
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}");
    if (start < 0 || end < 0) throw new Error("Die KI hat kein verwertbares Ergebnis geliefert. Bitte erneut versuchen.");
    return JSON.parse(clean.slice(start, end + 1)) as T;
  } catch (e) {
    if (e instanceof FlootAiOutOfCreditsError) throw new AiUnavailableError("KI-Funktionen sind vorübergehend nicht verfügbar.");
    throw e;
  }
}

export function aiErrorResponse(e: unknown): Response | null {
  if (e instanceof AiUnavailableError) {
    return new Response(superjson.stringify({ error: e.message, code: "OUT_OF_CREDITS" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}