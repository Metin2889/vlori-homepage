import superjson from "superjson";
import { schema, OutputType } from "./cv_parse_POST.schema";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { aiJson, aiErrorResponse } from "../../helpers/aiJson";
import { sapCatalog } from "../../helpers/sapCatalog";

const pick = (arr: unknown, allowed: string[]) =>
  Array.isArray(arr)
    ? Array.from(new Set(arr.map(String).map((s) => allowed.find((a) => a.toLowerCase() === s.toLowerCase())).filter(Boolean) as string[]))
    : [];
const strArr = (a: unknown, n = 12) => (Array.isArray(a) ? a.map(String).filter(Boolean).slice(0, n) : []);

export async function handle(request: Request) {
  try {
    await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const instructions = `Du analysierst Lebensläufe von SAP-Beratern und erstellst daraus ein strukturiertes Expertenprofil auf Deutsch.
Erlaubte Modul-Codes: ${sapCatalog.moduleCodes.join(", ")}. Erlaubte Technologien: ${sapCatalog.technologies.join(", ")}.
Erlaubte Branchen: ${sapCatalog.industries.join(", ")}. Erlaubte Regionen: ${sapCatalog.regions.join(", ")}. Erlaubte Sprachen: ${sapCatalog.languages.join(", ")}.
JSON-Felder: headline (max 90 Zeichen, z. B. "SAP S/4HANA FI/CO Senior Consultant"), bio (3-4 Sätze in Ich-Form), city, region, yearsExperience (Zahl),
seniority (junior|professional|senior|expert), modules, technologies, industries, languages, certifications (Originalbezeichnungen),
projectApproaches (Teilmenge von Greenfield, Brownfield, Bluefield), softSkills (max 6), s4Experience, leadership, international (boolean),
career: [{from:"MM/JJJJ", to:"MM/JJJJ oder heute", role, company, description}], projectReferences: [{title, client (anonymisiert, z. B. "Automobilzulieferer, 12.000 MA"), industry, modules, period, approach, description}],
summary (1 Satz, was erkannt wurde). Erfinde nichts, was nicht im Lebenslauf steht; lasse unbekannte Felder leer.`;

    const content: any[] = [];
    if (input.pdfBase64) content.push({ type: "input_file", filename: "lebenslauf.pdf", file_data: `data:application/pdf;base64,${input.pdfBase64}` });
    if (input.text) content.push({ type: "input_text", text: input.text });
    else content.push({ type: "input_text", text: "Analysiere den angehängten Lebenslauf." });

    const raw = await aiJson<Record<string, any>>(instructions, [{ type: "message", role: "user", content }]);

    const seniority = ["junior", "professional", "senior", "expert"].includes(raw.seniority) ? raw.seniority : undefined;
    const profile: OutputType["profile"] = {
      headline: raw.headline ? String(raw.headline).slice(0, 160) : undefined,
      bio: raw.bio ? String(raw.bio) : undefined,
      city: raw.city ? String(raw.city) : undefined,
      region: pick([raw.region], sapCatalog.regions)[0],
      yearsExperience: Number.isFinite(Number(raw.yearsExperience)) ? Math.round(Number(raw.yearsExperience)) : undefined,
      seniority,
      modules: pick(raw.modules, sapCatalog.moduleCodes),
      technologies: pick(raw.technologies, sapCatalog.technologies),
      industries: pick(raw.industries, sapCatalog.industries),
      languages: pick(raw.languages, sapCatalog.languages),
      certifications: strArr(raw.certifications),
      projectApproaches: pick(raw.projectApproaches, ["Greenfield", "Brownfield", "Bluefield"]),
      softSkills: strArr(raw.softSkills, 6),
      s4Experience: typeof raw.s4Experience === "boolean" ? raw.s4Experience : undefined,
      leadership: typeof raw.leadership === "boolean" ? raw.leadership : undefined,
      international: typeof raw.international === "boolean" ? raw.international : undefined,
      career: Array.isArray(raw.career)
        ? raw.career.slice(0, 15).map((c: any) => ({
            from: String(c.from ?? ""), to: String(c.to ?? ""), role: String(c.role ?? ""),
            company: String(c.company ?? ""), description: String(c.description ?? ""),
          }))
        : undefined,
      projectReferences: Array.isArray(raw.projectReferences)
        ? raw.projectReferences.slice(0, 15).map((r: any) => ({
            title: String(r.title ?? ""), client: String(r.client ?? ""), industry: String(r.industry ?? ""),
            modules: pick(r.modules, sapCatalog.moduleCodes), period: String(r.period ?? ""),
            approach: r.approach ? String(r.approach) : undefined, description: String(r.description ?? ""),
          }))
        : undefined,
    };
    Object.keys(profile).forEach((k) => (profile as any)[k] === undefined && delete (profile as any)[k]);
    return apiResponse.ok({ profile, summary: String(raw.summary ?? "Profil erkannt.") } satisfies OutputType);
  } catch (e) {
    return aiErrorResponse(e) ?? apiResponse.fromError(e);
  }
}