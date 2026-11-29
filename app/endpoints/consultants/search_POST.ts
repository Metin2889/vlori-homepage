import superjson from "superjson";
import { sql } from "kysely";
import { db } from "../../helpers/db";
import { schema, OutputType, ConsultantSummary } from "./search_POST.schema";
import { apiResponse } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";

export async function handle(request: Request) {
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const user = await getOptionalUser(request);

    let query = db
      .selectFrom("consultantProfiles as cp")
      .innerJoin("users as u", "u.id", "cp.userId")
      .selectAll("cp")
      .select("u.displayName")
      .where(sql<boolean>`cardinality(cp.modules) > 0`);

    if (input.q?.trim()) {
      const term = `%${input.q.trim()}%`;
      query = query.where((eb) =>
        eb.or([
          eb("u.displayName", "ilike", term),
          eb("cp.headline", "ilike", term),
          eb("cp.bio", "ilike", term),
          eb(sql`array_to_string(cp.modules || cp.technologies || cp.certifications, ' ')`, "ilike", term),
        ])
      );
    }
    const overlap = (col: string, values?: string[]) => {
      if (values?.length) query = query.where(sql<boolean>`${sql.ref(col)} && ARRAY[${sql.join(values)}]::text[]`);
    };
    overlap("cp.modules", input.modules);
    overlap("cp.technologies", input.technologies);
    overlap("cp.industries", input.industries);
    if (input.regions?.length) query = query.where("cp.region", "in", input.regions);
    if (input.seniority?.length) query = query.where("cp.seniority", "in", input.seniority);
    if (input.maxRate) query = query.where((eb) => eb.or([eb("cp.dayRate", "<=", input.maxRate!), eb("cp.dayRate", "is", null)]));
    if (input.minRemote) query = query.where("cp.remotePercent", ">=", input.minRemote);
    if (input.availableBefore) query = query.where((eb) => eb.or([eb("cp.availableFrom", "<=", input.availableBefore!), eb("cp.availableFrom", "is", null)]));
    if (input.verifiedOnly) query = query.where("cp.verified", "=", true);

    const rows = await query.limit(500).execute();

    // Company context: own projects for "match against project" selector.
    let myProjects: OutputType["myProjects"] = [];
    let matchProject: OutputType["matchProject"] = null;
    let projectForMatch = null;
    if (user?.accountType === "company") {
      const companyId = await matchData.loadCompanyIdForUser(user.id);
      if (companyId) {
        myProjects = await db
          .selectFrom("projects")
          .select(["id", "title"])
          .where("companyId", "=", companyId)
          .where("status", "=", "offen")
          .orderBy("createdAt", "desc")
          .execute();
      }
    }
    if (input.projectId) {
      const p = await db.selectFrom("projects").selectAll().where("id", "=", input.projectId).executeTakeFirst();
      if (p) {
        projectForMatch = matchData.projectFromRow(p);
        matchProject = { id: p.id, title: p.title };
      }
    }

    let consultants: ConsultantSummary[] = rows.map((r) => {
      const m = projectForMatch ? matchEngine(projectForMatch, matchData.profileFromRow(r)) : null;
      return {
        userId: r.userId,
        name: r.displayName,
        headline: r.headline,
        city: r.city,
        region: r.region,
        modules: r.modules,
        technologies: r.technologies,
        industries: r.industries,
        seniority: r.seniority,
        yearsExperience: r.yearsExperience,
        dayRate: r.dayRate,
        availableFrom: r.availableFrom,
        remotePercent: r.remotePercent,
        verified: r.verified,
        rating: r.rating,
        reviewCount: r.reviewCount,
        s4Experience: r.s4Experience,
        matchScore: m?.score ?? null,
        missingSkills: m?.missingSkills ?? [],
      };
    });

    const sort = input.sort ?? (projectForMatch ? "match" : "bewertung");
    if (sort === "match" && projectForMatch) consultants.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    if (sort === "bewertung") consultants.sort((a, b) => Number(b.verified) - Number(a.verified) || (b.rating ?? 0) - (a.rating ?? 0));
    if (sort === "tagessatz") consultants.sort((a, b) => (a.dayRate ?? 99999) - (b.dayRate ?? 99999));
    if (sort === "verfuegbarkeit")
      consultants.sort((a, b) => (a.availableFrom?.getTime() ?? 0) - (b.availableFrom?.getTime() ?? 0));

    const total = consultants.length;
    consultants = consultants.slice(0, input.limit ?? 50);
    return apiResponse.ok({ consultants, total, matchProject, myProjects } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}