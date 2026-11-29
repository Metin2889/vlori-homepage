import { sql } from "kysely";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { apiResponse } from "../helpers/apiResponse";
import { matchData } from "../helpers/matchData";
import { matchEngine } from "../helpers/matchEngine";
import { projectSummaries } from "../helpers/projectSummaries";
import { profileCompleteness } from "../helpers/profileCompleteness";
import type { OutputType, DashAgent } from "./dashboard_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const notifications = await db
      .selectFrom("notifications")
      .select(["id", "title", "body", "link", "isRead", "createdAt"])
      .where("userId", "=", user.id)
      .orderBy("createdAt", "desc")
      .limit(6)
      .execute();

    if (user.accountType === "consultant") {
      const row = await db.selectFrom("consultantProfiles").selectAll().where("userId", "=", user.id).executeTakeFirst();
      const profile = row ? matchData.profileFromRow(row) : null;
      const savedRows = await db.selectFrom("savedProjects").select("projectId").where("userId", "=", user.id).execute();
      const savedIds = new Set(savedRows.map((s) => s.projectId));

      const [open, saved, apps, conn, agentsRaw] = await Promise.all([
        projectSummaries({ onlyOpen: true, profile, savedIds }),
        projectSummaries({ ids: Array.from(savedIds), profile, savedIds }),
        db
          .selectFrom("applications as a")
          .innerJoin("projects as p", "p.id", "a.projectId")
          .innerJoin("companies as c", "c.id", "p.companyId")
          .select(["a.id", "a.projectId", "p.title as projectTitle", "c.name as companyName", "a.status", "a.matchScore", "a.createdAt"])
          .where("a.userId", "=", user.id)
          .orderBy("a.createdAt", "desc")
          .execute(),
        db
          .selectFrom("connections")
          .select(db.fn.countAll<string>().as("c"))
          .where("status", "=", "verbunden")
          .where((eb) => eb.or([eb("requesterId", "=", user.id), eb("addresseeId", "=", user.id)]))
          .executeTakeFirstOrThrow(),
        db.selectFrom("searchAgents").selectAll().where("userId", "=", user.id).orderBy("createdAt", "desc").execute(),
      ]);

      const recommended = profile?.modules.length
        ? [...open].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)).slice(0, 5)
        : open.slice(0, 5);

      const agents: DashAgent[] = agentsRaw.map((a) => {
        const f = (a.filters ?? {}) as Record<string, any>;
        const hits = open.filter((p) => {
          if (Array.isArray(f.modules) && f.modules.length && !p.modules.some((m) => f.modules.includes(m))) return false;
          if (Array.isArray(f.regions) && f.regions.length && !f.regions.includes(p.region)) return false;
          if (typeof f.minRemote === "number" && p.remotePercent < f.minRemote) return false;
          if (typeof f.q === "string" && f.q.trim() && !p.title.toLowerCase().includes(f.q.trim().toLowerCase())) return false;
          return true;
        }).length;
        return { id: a.id, name: a.name, filters: f, emailEnabled: a.emailEnabled, createdAt: a.createdAt, hits };
      });

      return apiResponse.ok({
        kind: "consultant",
        name: user.displayName,
        completeness: row ? profileCompleteness(row) : { percent: 0, missing: ["Expertenprofil anlegen"] },
        verified: row?.verified ?? false,
        stats: {
          applications: apps.length,
          interviews: apps.filter((a) => a.status === "interview" || a.status === "zusage").length,
          saved: savedIds.size,
          connections: Number(conn.c),
        },
        recommended,
        applications: apps,
        saved,
        agents,
        notifications,
      } satisfies OutputType);
    }

    // Company
    const company = await db.selectFrom("companies").selectAll().where("ownerUserId", "=", user.id).executeTakeFirst();
    if (!company) {
      return apiResponse.ok({
        kind: "company",
        name: user.displayName,
        company: null,
        stats: { openProjects: 0, applicants: 0, interviews: 0, views: 0 },
        projects: [],
        applicants: [],
        talents: [],
        notifications,
      } satisfies OutputType);
    }

    const projects = await projectSummaries({ companyId: company.id });
    const projectIds = projects.map((p) => p.id);
    const meta = projectIds.length
      ? await db
          .selectFrom("projects")
          .select([
            "id",
            "views",
            sql<number>`(select count(*)::int from applications a where a.project_id = projects.id and a.status = 'eingereicht')`.as("newApps"),
          ])
          .where("id", "in", projectIds)
          .execute()
      : [];
    const metaById = new Map(meta.map((m) => [m.id, m]));

    const applicants = projectIds.length
      ? await db
          .selectFrom("applications as a")
          .innerJoin("users as u", "u.id", "a.userId")
          .innerJoin("projects as p", "p.id", "a.projectId")
          .leftJoin("consultantProfiles as cp", "cp.userId", "a.userId")
          .select([
            "a.id as applicationId",
            "a.userId",
            "u.displayName as name",
            "cp.headline",
            "cp.verified",
            "a.projectId",
            "p.title as projectTitle",
            "a.status",
            "a.matchScore",
            "a.createdAt",
          ])
          .where("a.projectId", "in", projectIds)
          .orderBy("a.createdAt", "desc")
          .limit(12)
          .execute()
      : [];

    // Talent suggestions for the most recent open project
    const latestOpen = projects.find((p) => p.status === "offen");
    let talents: Extract<OutputType, { kind: "company" }>["talents"] = [];
    if (latestOpen) {
      const pRow = await db.selectFrom("projects").selectAll().where("id", "=", latestOpen.id).executeTakeFirstOrThrow();
      const pm = matchData.projectFromRow(pRow);
      const profiles = await db
        .selectFrom("consultantProfiles as cp")
        .innerJoin("users as u", "u.id", "cp.userId")
        .selectAll("cp")
        .select("u.displayName")
        .where(sql<boolean>`cardinality(cp.modules) > 0`)
        .execute();
      talents = profiles
        .map((r) => ({
          userId: r.userId,
          name: r.displayName,
          headline: r.headline,
          verified: r.verified,
          matchScore: matchEngine(pm, matchData.profileFromRow(r)).score,
          projectTitle: latestOpen.title,
          projectId: latestOpen.id,
        }))
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 5);
    }

    const allApps = projectIds.length
      ? await db.selectFrom("applications").select(["status"]).where("projectId", "in", projectIds).execute()
      : [];

    return apiResponse.ok({
      kind: "company",
      name: user.displayName,
      company: { id: company.id, name: company.name, verified: company.verified, kind: company.kind },
      stats: {
        openProjects: projects.filter((p) => p.status === "offen").length,
        applicants: allApps.length,
        interviews: allApps.filter((a) => a.status === "interview").length,
        views: meta.reduce((s, m) => s + m.views, 0),
      },
      projects: projects.map((p) => ({ ...p, views: metaById.get(p.id)?.views ?? 0, newApplicants: Number(metaById.get(p.id)?.newApps ?? 0) })),
      applicants: applicants.map((a) => ({ ...a, headline: a.headline ?? "", verified: a.verified ?? false })),
      talents,
      notifications,
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}
