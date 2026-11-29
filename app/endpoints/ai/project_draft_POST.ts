import superjson from "superjson";
import { sql } from "kysely";
import { db } from "../../helpers/db";
import { schema, OutputType, ProjectDraft } from "./project_draft_POST.schema";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { aiJson, aiErrorResponse } from "../../helpers/aiJson";
import { sapCatalog } from "../../helpers/sapCatalog";
import { matchEngine } from "../../helpers/matchEngine";
import { matchData } from "../../helpers/matchData";

const clamp = (n: unknown, lo: number, hi: number, d: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d;
};
const pick = (arr: unknown, allowed: string[]) =>
  Array.isArray(arr)
    ? Array.from(new Set(arr.map(String).map((s) => allowed.find((a) => a.toLowerCase() === s.toLowerCase()) ?? null).filter(Boolean) as string[]))
    : [];

export async function handle(request: Request) {
  try {
    await getServerUserSession(request);
    const { prompt } = schema.parse(superjson.parse(await request.text()));
    const today = new Date().toISOString().slice(0, 10);

    const raw = await aiJson<Record<string, any>>(
      `Du bist ein erfahrener SAP-Projekt-Recruiter im DACH-Raum. Erzeuge aus einer kurzen Beschreibung eine vollständige, professionelle deutsche Projektausschreibung.
Heute ist ${today}. Erlaubte Modul-Codes: ${sapCatalog.moduleCodes.join(", ")}.
Erlaubte Technologien: ${sapCatalog.technologies.join(", ")}.
Erlaubte Branchen: ${sapCatalog.industries.join(", ")}.
Erlaubte Regionen: ${sapCatalog.regions.join(", ")}.
Erlaubte Sprachen: ${sapCatalog.languages.join(", ")}.
JSON-Felder: title (prägnant, max 80 Zeichen), description (3-5 Sätze, sachlich), tasks (4-6 Aufgaben), modules, technologies, industry, city, region,
remotePercent (0-100), durationMonths, startDate (YYYY-MM-DD oder null), contractType (freelance|festanstellung|arbeitnehmerueberlassung),
seniority (junior|professional|senior|expert), minYears, dayRateMin, dayRateMax (marktgerechte Tagessätze in EUR für Freelancer im DACH-Raum 2026, bei Festanstellung null),
languages, certifications (realistische SAP-Zertifizierungen, optional), projectApproach ("Greenfield"|"Brownfield"|"Bluefield"|null),
requiresS4, requiresLeadership, requiresInternational (boolean), rateRationale (1 Satz Begründung für den Tagessatz).`,
      prompt
    );

    const draft: ProjectDraft = {
      title: String(raw.title ?? "SAP-Projekt").slice(0, 120),
      description: String(raw.description ?? ""),
      tasks: Array.isArray(raw.tasks) ? raw.tasks.map(String).slice(0, 8) : [],
      modules: pick(raw.modules, sapCatalog.moduleCodes),
      technologies: pick(raw.technologies, sapCatalog.technologies),
      industry: pick([raw.industry], sapCatalog.industries)[0] ?? "",
      city: String(raw.city ?? ""),
      region: pick([raw.region], sapCatalog.regions)[0] ?? "",
      remotePercent: clamp(raw.remotePercent, 0, 100, 50),
      durationMonths: clamp(raw.durationMonths, 1, 60, 6),
      startDate: typeof raw.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.startDate) ? raw.startDate : null,
      contractType: ["freelance", "festanstellung", "arbeitnehmerueberlassung"].includes(raw.contractType) ? raw.contractType : "freelance",
      seniority: ["junior", "professional", "senior", "expert"].includes(raw.seniority) ? raw.seniority : "senior",
      minYears: clamp(raw.minYears, 0, 30, 3),
      dayRateMin: raw.dayRateMin ? clamp(raw.dayRateMin, 200, 3000, 800) : null,
      dayRateMax: raw.dayRateMax ? clamp(raw.dayRateMax, 200, 3000, 1000) : null,
      languages: pick(raw.languages, sapCatalog.languages).length ? pick(raw.languages, sapCatalog.languages) : ["Deutsch"],
      certifications: Array.isArray(raw.certifications) ? raw.certifications.map(String).slice(0, 4) : [],
      projectApproach: ["Greenfield", "Brownfield", "Bluefield"].includes(raw.projectApproach) ? raw.projectApproach : null,
      requiresS4: !!raw.requiresS4,
      requiresLeadership: !!raw.requiresLeadership,
      requiresInternational: !!raw.requiresInternational,
      rateRationale: String(raw.rateRationale ?? ""),
    };

    const pm = matchData.projectFromRow({ ...draft, startDate: draft.startDate ? new Date(draft.startDate) : null });
    const profiles = await db
      .selectFrom("consultantProfiles as cp")
      .innerJoin("users as u", "u.id", "cp.userId")
      .selectAll("cp")
      .select("u.displayName")
      .where(sql<boolean>`cardinality(cp.modules) > 0`)
      .execute();
    const candidates = profiles
      .map((r) => ({
        userId: r.userId,
        name: r.displayName,
        headline: r.headline,
        verified: r.verified,
        dayRate: r.dayRate,
        matchScore: matchEngine(pm, matchData.profileFromRow(r)).score,
      }))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);

    return apiResponse.ok({ draft, candidates } satisfies OutputType);
  } catch (e) {
    return aiErrorResponse(e) ?? apiResponse.fromError(e);
  }
}