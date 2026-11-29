import { db } from "../helpers/db";
import { apiResponse, ApiError } from "../helpers/apiResponse";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { matchData } from "../helpers/matchData";
import { matchEngine } from "../helpers/matchEngine";
import { profileCompleteness } from "../helpers/profileCompleteness";
import type { OutputType, MatchCenterItem } from "./match_center_GET.schema";

// Top 10 projects for the logged-in consultant, with full explanation.
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.accountType !== "consultant") throw new ApiError("Das Match Center ist für Beraterkonten.", 403);

    const row = await db.selectFrom("consultantProfiles").selectAll().where("userId", "=", user.id).executeTakeFirst();
    const completeness = row ? profileCompleteness(row).percent : 0;
    if (!row || row.modules.length === 0) {
      return apiResponse.ok({ profileReady: false, completeness, consideredProjects: 0, items: [], improvements: [] } satisfies OutputType);
    }
    const profile = matchData.profileFromRow(row);

    const [applied, saved, projects] = await Promise.all([
      db.selectFrom("applications").select("projectId").where("userId", "=", user.id).execute(),
      db.selectFrom("savedProjects").select("projectId").where("userId", "=", user.id).execute(),
      db
        .selectFrom("projects as p")
        .innerJoin("companies as c", "c.id", "p.companyId")
        .selectAll("p")
        .select(["c.name as companyName", "c.verified as companyVerified"])
        .where("p.status", "=", "offen")
        .execute(),
    ]);
    const appliedIds = new Set(applied.map((a) => a.projectId));
    const savedIds = new Set(saved.map((s) => s.projectId));
    const candidates = projects.filter((p) => !appliedIds.has(p.id));

    const scored = candidates
      .map((p) => ({ p, m: matchEngine(matchData.projectFromRow(p), profile) }))
      .sort((a, b) => b.m.score - a.m.score)
      .slice(0, 10);

    const items: MatchCenterItem[] = scored.map(({ p, m }, i) => ({
      rank: i + 1,
      projectId: p.id,
      title: p.title,
      companyId: p.companyId,
      companyName: p.companyName,
      companyVerified: p.companyVerified,
      modules: p.modules,
      city: p.city,
      remotePercent: p.remotePercent,
      durationMonths: p.durationMonths,
      startDate: p.startDate,
      dayRateMin: p.dayRateMin,
      dayRateMax: p.dayRateMax,
      contractType: p.contractType,
      saved: savedIds.has(p.id),
      match: m,
      strengths: m.criteria
        .filter((c) => c.state === "erfüllt")
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 3)
        .map((c) => c.label),
    }));

    // Which single profile improvement helps across the most top projects?
    const counts = new Map<string, number>();
    scored.forEach(({ m }) => m.improvements.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    const improvements = Array.from(counts.entries())
      .map(([text, n]) => ({ text, projects: n }))
      .sort((a, b) => b.projects - a.projects)
      .slice(0, 5);

    return apiResponse.ok({ profileReady: true, completeness, consideredProjects: candidates.length, items, improvements } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}