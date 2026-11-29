// Backend-only: loads ProjectSummary rows (with optional match scoring) for a set of filters.
import { sql } from "kysely";
import { db } from "./db";
import { matchData } from "./matchData";
import { matchEngine, MatchProfile } from "./matchEngine";
import type { ProjectSummary } from "../endpoints/projects/search_POST.schema";

type Opts = {
  ids?: number[];
  companyId?: number;
  onlyOpen?: boolean;
  profile?: MatchProfile | null;
  savedIds?: Set<number>;
  limit?: number;
};

export async function projectSummaries(opts: Opts): Promise<ProjectSummary[]> {
  if (opts.ids && opts.ids.length === 0) return [];
  let q = db
    .selectFrom("projects as p")
    .innerJoin("companies as c", "c.id", "p.companyId")
    .selectAll("p")
    .select([
      "c.name as companyName",
      "c.verified as companyVerified",
      "c.kind as companyKind",
      sql<number>`(select count(*)::int from applications a where a.project_id = p.id)`.as("applicationsCount"),
    ]);
  if (opts.ids) q = q.where("p.id", "in", opts.ids);
  if (opts.companyId) q = q.where("p.companyId", "=", opts.companyId);
  if (opts.onlyOpen) q = q.where("p.status", "=", "offen");
  const rows = await q.orderBy("p.createdAt", "desc").limit(opts.limit ?? 200).execute();
  const profile = opts.profile && opts.profile.modules.length ? opts.profile : null;
  return rows.map((r) => ({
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
    matchScore: profile ? matchEngine(matchData.projectFromRow(r), profile).score : null,
    saved: opts.savedIds?.has(r.id) ?? false,
  }));
}