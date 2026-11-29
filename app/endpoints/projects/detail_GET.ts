import { sql } from "kysely";
import { db } from "../../helpers/db";
import { schema, OutputType, Applicant, Suggestion } from "./detail_GET.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";
import type { ProjectSummary } from "./search_POST.schema";

export async function handle(request: Request) {
  try {
    const { id } = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const user = await getOptionalUser(request);

    const p = await db.selectFrom("projects").selectAll().where("id", "=", id).executeTakeFirst();
    if (!p) throw new ApiError("Projekt nicht gefunden", 404);

    const company = await db
      .selectFrom("companies as c")
      .selectAll("c")
      .select(sql<number>`(select count(*)::int from projects x where x.company_id = c.id and x.status = 'offen')`.as("openProjects"))
      .where("c.id", "=", p.companyId)
      .executeTakeFirstOrThrow();

    await db.updateTable("projects").set({ views: sql`views + 1` }).where("id", "=", id).execute();

    const matchProject = matchData.projectFromRow(p);
    const isOwner = !!user && user.id === company.ownerUserId;

    let match = null;
    let profileIncomplete = false;
    let saved = false;
    let application: OutputType["application"] = null;
    if (user?.accountType === "consultant") {
      const profile = await matchData.loadProfile(user.id);
      if (profile && profile.modules.length) match = matchEngine(matchProject, profile);
      else profileIncomplete = true;
      const [s, a] = await Promise.all([
        db.selectFrom("savedProjects").select("projectId").where("userId", "=", user.id).where("projectId", "=", id).executeTakeFirst(),
        db.selectFrom("applications").select(["status", "createdAt", "matchScore"]).where("userId", "=", user.id).where("projectId", "=", id).executeTakeFirst(),
      ]);
      saved = !!s;
      application = a ?? null;
    }

    let applicants: Applicant[] = [];
    let suggestions: Suggestion[] = [];
    if (isOwner) {
      const apps = await db
        .selectFrom("applications as a")
        .innerJoin("users as u", "u.id", "a.userId")
        .leftJoin("consultantProfiles as cp", "cp.userId", "a.userId")
        .select([
          "a.id as applicationId",
          "a.userId",
          "u.displayName as name",
          "cp.headline",
          "cp.city",
          "cp.verified",
          "a.status",
          "a.matchScore",
          "a.message",
          "a.createdAt",
        ])
        .where("a.projectId", "=", id)
        .orderBy("a.matchScore", "desc")
        .execute();
      applicants = apps.map((a) => ({ ...a, headline: a.headline ?? "", city: a.city ?? "", verified: !!a.verified }));

      const applied = new Set(apps.map((a) => a.userId));
      const pool = await db
        .selectFrom("consultantProfiles as cp")
        .innerJoin("users as u", "u.id", "cp.userId")
        .selectAll("cp")
        .select("u.displayName")
        .where(sql<boolean>`cardinality(cp.modules) > 0`)
        .limit(500)
        .execute();
      suggestions = pool
        .filter((c) => !applied.has(c.userId))
        .map((c) => {
          const m = matchEngine(matchProject, matchData.profileFromRow(c));
          return {
            userId: c.userId,
            name: c.displayName,
            headline: c.headline,
            city: c.city,
            verified: c.verified,
            dayRate: c.dayRate,
            availableFrom: c.availableFrom,
            matchScore: m.score,
            matchedSkills: m.matchedSkills,
            missingSkills: m.missingSkills,
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 6);
    }

    const similarRows = p.modules.length
      ? await db
          .selectFrom("projects as p")
          .innerJoin("companies as c", "c.id", "p.companyId")
          .selectAll("p")
          .select(["c.name as companyName", "c.verified as companyVerified", "c.kind as companyKind"])
          .where("p.id", "!=", id)
          .where("p.status", "=", "offen")
          .where(sql<boolean>`p.modules && ARRAY[${sql.join(p.modules)}]::text[]`)
          .orderBy("p.createdAt", "desc")
          .limit(3)
          .execute()
      : [];
    const similar: ProjectSummary[] = similarRows.map((r) => ({
      id: r.id,
      title: r.title,
      companyId: r.companyId,
      companyName: r.companyName,
      companyVerified: r.companyVerified,
      companyKind: r.companyKind,
      modules: r.modules,
      technologies: r.technologies,
      industry: r.industry,
      city: r.city,
      region: r.region,
      remotePercent: r.remotePercent,
      durationMonths: r.durationMonths,
      startDate: r.startDate,
      contractType: r.contractType,
      seniority: r.seniority,
      dayRateMin: r.dayRateMin,
      dayRateMax: r.dayRateMax,
      featured: r.featured,
      status: r.status,
      createdAt: r.createdAt,
      applicationsCount: 0,
      matchScore: null,
      saved: false,
    }));

    return apiResponse.ok({
      project: { ...p, views: p.views + 1 },
      company: {
        id: company.id,
        name: company.name,
        kind: company.kind,
        industry: company.industry,
        city: company.city,
        companySize: company.companySize,
        description: company.description,
        verified: company.verified,
        ownerUserId: company.ownerUserId,
        openProjects: Number(company.openProjects),
      },
      match,
      profileIncomplete,
      saved,
      application,
      isOwner,
      applicants,
      suggestions,
      similar,
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}