import { sql } from "kysely";
import { db } from "../helpers/db";
import { apiResponse } from "../helpers/apiResponse";
import { OutputType } from "./home_GET.schema";

export async function handle(_request: Request) {
  try {
    const [stats, moduleRows, experts, events, posts] = await Promise.all([
      sql<{ openProjects: number; consultants: number; companies: number; posts: number; avgDayRate: number | null }>`
        select
          (select count(*)::int from projects where status = 'offen') as "openProjects",
          (select round(avg((coalesce(day_rate_min, day_rate_max) + coalesce(day_rate_max, day_rate_min)) / 2.0))::int
             from projects where status = 'offen' and (day_rate_min is not null or day_rate_max is not null)) as "avgDayRate",
          (select count(*)::int from consultant_profiles where cardinality(modules) > 0) as "consultants",
          (select count(*)::int from companies) as "companies",
          (select count(*)::int from posts) as "posts"
      `.execute(db),
      sql<{ module: string; count: number }>`
        select unnest(modules) as module, count(*)::int as count
        from projects where status = 'offen' group by 1
      `.execute(db),
      db
        .selectFrom("consultantProfiles as cp")
        .innerJoin("users as u", "u.id", "cp.userId")
        .selectAll("cp")
        .select("u.displayName")
        .where("cp.verified", "=", true)
        .orderBy("cp.rating", "desc")
        .orderBy("cp.placements", "desc")
        .limit(4)
        .execute(),
      db
        .selectFrom("events")
        .select(["id", "title", "type", "startsAt", "city", "isOnline", "module"])
        .where("startsAt", ">=", new Date())
        .orderBy("startsAt", "asc")
        .limit(3)
        .execute(),
      db
        .selectFrom("posts as p")
        .innerJoin("users as u", "u.id", "p.authorId")
        .select(["p.id", "p.title", "p.type", "p.module", "u.displayName as authorName", "p.createdAt", "p.likes"])
        .orderBy("p.createdAt", "desc")
        .limit(4)
        .execute(),
    ]);

    const moduleCounts: Record<string, number> = {};
    moduleRows.rows.forEach((r) => (moduleCounts[r.module] = Number(r.count)));

    return apiResponse.ok({
      stats: stats.rows[0],
      moduleCounts,
      experts: experts.map((r) => ({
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
        matchScore: null,
        missingSkills: [],
      })),
      events,
      posts,
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}