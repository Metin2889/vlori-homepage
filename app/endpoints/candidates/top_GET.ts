import { sql } from "kysely";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";
import { schema, OutputType, Candidate } from "./top_GET.schema";

// Top 10 candidates for one of the company's projects (defaults to the newest open one).
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.accountType !== "company") throw new ApiError("Das Kandidaten-Cockpit ist für Unternehmenskonten.", 403);
    const { projectId } = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const companyId = await matchData.loadCompanyIdForUser(user.id);
    if (!companyId) return apiResponse.ok({ projects: [], project: null, pool: 0, candidates: [] } satisfies OutputType);

    const projects = await db
      .selectFrom("projects")
      .select(["id", "title", "status", "modules"])
      .where("companyId", "=", companyId)
      .orderBy(sql`case when status = 'offen' then 0 else 1 end`)
      .orderBy("createdAt", "desc")
      .execute();
    const chosenId = projectId ?? projects[0]?.id;
    if (!chosenId) return apiResponse.ok({ projects: [], project: null, pool: 0, candidates: [] } satisfies OutputType);

    const p = await db
      .selectFrom("projects")
      .selectAll()
      .where("id", "=", chosenId)
      .where("companyId", "=", companyId)
      .executeTakeFirst();
    if (!p) throw new ApiError("Projekt nicht gefunden", 404);

    const [pool, apps, favs] = await Promise.all([
      db
        .selectFrom("consultantProfiles as cp")
        .innerJoin("users as u", "u.id", "cp.userId")
        .selectAll("cp")
        .select("u.displayName")
        .where(sql<boolean>`cardinality(cp.modules) > 0`)
        .execute(),
      db.selectFrom("applications").select(["userId", "status"]).where("projectId", "=", p.id).execute(),
      db.selectFrom("candidateFavorites").select("userId").where("projectId", "=", p.id).execute(),
    ]);
    const appMap = new Map(apps.map((a) => [a.userId, a.status]));
    const favSet = new Set(favs.map((f) => f.userId));
    const pm = matchData.projectFromRow(p);

    const candidates: Candidate[] = pool
      .map((c) => ({ c, m: matchEngine(pm, matchData.profileFromRow(c)) }))
      .sort((a, b) => b.m.score - a.m.score)
      .slice(0, 10)
      .map(({ c, m }, i) => ({
        rank: i + 1,
        userId: c.userId,
        name: c.displayName,
        headline: c.headline,
        city: c.city,
        verified: c.verified,
        seniority: c.seniority,
        yearsExperience: c.yearsExperience,
        dayRate: c.dayRate,
        availableFrom: c.availableFrom,
        remotePercent: c.remotePercent,
        modules: c.modules,
        rating: c.rating,
        applied: appMap.has(c.userId),
        applicationStatus: appMap.get(c.userId) ?? null,
        favorite: favSet.has(c.userId),
        match: m,
      }));

    return apiResponse.ok({
      projects,
      project: { id: p.id, title: p.title, modules: p.modules, dayRateMax: p.dayRateMax, startDate: p.startDate },
      pool: pool.length,
      candidates,
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}