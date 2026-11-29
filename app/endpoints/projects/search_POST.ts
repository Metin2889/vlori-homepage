import superjson from "superjson";
import { sql } from "kysely";
import { db } from "../../helpers/db";
import { schema, OutputType, ProjectSummary } from "./search_POST.schema";
import { apiResponse } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";

export async function handle(request: Request) {
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const user = await getOptionalUser(request);

    let query = db
      .selectFrom("projects as p")
      .innerJoin("companies as c", "c.id", "p.companyId")
      .selectAll("p")
      .select([
        "c.name as companyName",
        "c.verified as companyVerified",
        "c.kind as companyKind",
        sql<number>`(select count(*)::int from applications a where a.project_id = p.id)`.as("applicationsCount"),
      ])
      .where("p.status", "=", "offen");

    if (input.q && input.q.trim()) {
      const term = `%${input.q.trim()}%`;
      query = query.where((eb) =>
        eb.or([
          eb("p.title", "ilike", term),
          eb("p.description", "ilike", term),
          eb("c.name", "ilike", term),
          eb(sql`array_to_string(p.modules || p.technologies, ' ')`, "ilike", term),
        ])
      );
    }
    const overlap = (col: string, values?: string[]) => {
      if (values && values.length) {
        query = query.where(sql<boolean>`${sql.ref(col)} && ARRAY[${sql.join(values)}]::text[]`);
      }
    };
    overlap("p.modules", input.modules);
    overlap("p.technologies", input.technologies);
    if (input.industries?.length) query = query.where("p.industry", "in", input.industries);
    if (input.regions?.length) query = query.where("p.region", "in", input.regions);
    if (input.minRemote !== undefined && input.minRemote > 0) query = query.where("p.remotePercent", ">=", input.minRemote);
    if (input.maxDuration) query = query.where("p.durationMonths", "<=", input.maxDuration);
    if (input.startBefore) query = query.where("p.startDate", "<=", input.startBefore);
    if (input.contractTypes?.length) query = query.where("p.contractType", "in", input.contractTypes);
    if (input.seniority?.length) query = query.where("p.seniority", "in", input.seniority);

    let savedIds = new Set<number>();
    if (user) {
      const saved = await db.selectFrom("savedProjects").select("projectId").where("userId", "=", user.id).execute();
      savedIds = new Set(saved.map((s) => s.projectId));
      if (input.savedOnly) {
        if (!savedIds.size) return apiResponse.ok({ projects: [], total: 0, personalized: false } satisfies OutputType);
        query = query.where("p.id", "in", Array.from(savedIds));
      }
    }

    const rows = await query.orderBy("p.featured", "desc").orderBy("p.createdAt", "desc").limit(200).execute();

    const profile = user?.accountType === "consultant" ? await matchData.loadProfile(user.id) : null;

    let projects: ProjectSummary[] = rows.map((r) => ({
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
      applicationsCount: Number(r.applicationsCount),
      matchScore: profile && profile.modules.length ? matchEngine(matchData.projectFromRow(r), profile).score : null,
      saved: savedIds.has(r.id),
    }));

    const sort = input.sort ?? (profile ? "match" : "relevanz");
    if (sort === "neueste") projects.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    if (sort === "match" && profile) projects.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    if (sort === "tagessatz") projects.sort((a, b) => (b.dayRateMax ?? 0) - (a.dayRateMax ?? 0));

    const total = projects.length;
    projects = projects.slice(0, input.limit ?? 50);

    return apiResponse.ok({ projects, total, personalized: !!profile } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}