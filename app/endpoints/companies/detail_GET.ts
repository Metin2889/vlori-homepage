import { db } from "../../helpers/db";
import { schema, OutputType } from "./detail_GET.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";

export async function handle(request: Request) {
  try {
    const { id } = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const viewer = await getOptionalUser(request);
    const c = await db
      .selectFrom("companies as c")
      .innerJoin("users as u", "u.id", "c.ownerUserId")
      .selectAll("c")
      .select("u.displayName as contactName")
      .where("c.id", "=", id)
      .executeTakeFirst();
    if (!c) throw new ApiError("Unternehmen nicht gefunden", 404);

    const rows = await db
      .selectFrom("projects")
      .selectAll()
      .where("companyId", "=", id)
      .orderBy("createdAt", "desc")
      .execute();
    const placements = await db
      .selectFrom("applications as a")
      .innerJoin("projects as p", "p.id", "a.projectId")
      .select(db.fn.countAll<string>().as("n"))
      .where("p.companyId", "=", id)
      .where("a.status", "=", "zusage")
      .executeTakeFirstOrThrow();

    return apiResponse.ok({
      company: c,
      projects: rows
        .filter((r) => r.status === "offen")
        .map((r) => ({
          id: r.id,
          title: r.title,
          companyId: c.id,
          companyName: c.name,
          companyVerified: c.verified,
          companyKind: c.kind,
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
        })),
      stats: {
        openProjects: rows.filter((r) => r.status === "offen").length,
        totalProjects: rows.length,
        placements: Number(placements.n),
      },
      isOwner: viewer?.id === c.ownerUserId,
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}