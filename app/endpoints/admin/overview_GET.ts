import { sql } from "kysely";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import type { OutputType, AdminReport } from "./overview_GET.schema";

async function resolveTarget(type: string, id: number): Promise<{ label: string; link: string | null }> {
  switch (type) {
    case "projekt": {
      const p = await db.selectFrom("projects").select("title").where("id", "=", id).executeTakeFirst();
      return { label: p ? `Projekt: ${p.title}` : "Projekt (gelöscht)", link: p ? `/projekte/${id}` : null };
    }
    case "profil":
    case "nachricht": {
      const u = await db.selectFrom("users").select(["displayName", "accountType"]).where("id", "=", id).executeTakeFirst();
      return { label: u ? `${type === "profil" ? "Profil" : "Nachrichten von"}: ${u.displayName}` : "Benutzer (gelöscht)", link: u ? `/berater/${id}` : null };
    }
    case "unternehmen": {
      const c = await db.selectFrom("companies").select("name").where("id", "=", id).executeTakeFirst();
      return { label: c ? `Unternehmen: ${c.name}` : "Unternehmen (gelöscht)", link: c ? `/unternehmen/${id}` : null };
    }
    case "beitrag": {
      const p = await db.selectFrom("posts").select("title").where("id", "=", id).executeTakeFirst();
      return { label: p ? `Beitrag: ${p.title}` : "Beitrag (entfernt)", link: p ? `/community/${id}` : null };
    }
    default:
      return { label: `${type} #${id}`, link: null };
  }
}

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.role !== "admin") throw new ApiError("Nur für Administratoren", 403);

    const [stats, reportRows, consultants, companies] = await Promise.all([
      sql<OutputType["stats"]>`
        select
          (select count(*)::int from users) as "users",
          (select count(*)::int from consultant_profiles) as "consultants",
          (select count(*)::int from companies) as "companies",
          (select count(*)::int from projects where status = 'offen') as "openProjects",
          (select count(*)::int from reports where status = 'offen') as "openReports",
          ((select count(*)::int from consultant_profiles where not verified and cardinality(modules) > 0)
            + (select count(*)::int from companies where not verified)) as "pendingVerifications"
      `.execute(db),
      db
        .selectFrom("reports as r")
        .innerJoin("users as u", "u.id", "r.reporterId")
        .selectAll("r")
        .select("u.displayName as reporterName")
        .orderBy(sql`case when r.status = 'offen' then 0 else 1 end`)
        .orderBy("r.createdAt", "desc")
        .limit(100)
        .execute(),
      db
        .selectFrom("consultantProfiles as cp")
        .innerJoin("users as u", "u.id", "cp.userId")
        .select(["cp.userId", "u.displayName as name", "u.email", "cp.headline", "cp.certifications", "cp.verified", "u.createdAt"])
        .where(sql<boolean>`cardinality(cp.modules) > 0`)
        .orderBy("cp.verified", "asc")
        .orderBy("u.createdAt", "desc")
        .execute(),
      db
        .selectFrom("companies as c")
        .innerJoin("users as u", "u.id", "c.ownerUserId")
        .select(["c.id", "c.name", "c.kind", "c.city", "c.website", "u.email as ownerEmail", "c.verified", "c.createdAt"])
        .orderBy("c.verified", "asc")
        .orderBy("c.createdAt", "desc")
        .execute(),
    ]);

    const reports: AdminReport[] = [];
    for (const r of reportRows) {
      const t = await resolveTarget(r.targetType, r.targetId);
      reports.push({
        id: r.id,
        targetType: r.targetType,
        targetId: r.targetId,
        targetLabel: t.label,
        targetLink: t.link,
        reason: r.reason,
        details: r.details,
        status: r.status,
        resolutionNote: r.resolutionNote,
        createdAt: r.createdAt,
        reporterName: r.reporterName,
      });
    }

    return apiResponse.ok({ stats: stats.rows[0], reports, consultants, companies } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}