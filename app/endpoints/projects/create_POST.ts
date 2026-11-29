import superjson from "superjson";
import { sql } from "kysely";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./create_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.accountType !== "company") throw new ApiError("Nur Unternehmenskonten können Projekte veröffentlichen.", 403);
    const input = schema.parse(superjson.parse(await request.text()));
    const companyId = await matchData.loadCompanyIdForUser(user.id);
    if (!companyId) throw new ApiError("Kein Unternehmensprofil gefunden.", 404);

    const project = await db
      .insertInto("projects")
      .values({ ...input, companyId, status: "offen" })
      .returningAll()
      .executeTakeFirstOrThrow();

    // Live talent pool: notify strong matches (score >= 75).
    const pm = matchData.projectFromRow(project);
    const profiles = await db
      .selectFrom("consultantProfiles")
      .selectAll()
      .where(sql<boolean>`cardinality(modules) > 0`)
      .execute();
    const strong = profiles
      .map((p) => ({ userId: p.userId, score: matchEngine(pm, matchData.profileFromRow(p)).score }))
      .filter((m) => m.score >= 75);
    if (strong.length) {
      await db
        .insertInto("notifications")
        .values(
          strong.map((m) => ({
            userId: m.userId,
            title: `Neues Projekt mit ${m.score} % Match`,
            body: project.title,
            link: `/projekte/${project.id}`,
          }))
        )
        .execute();
    }
    return apiResponse.ok({ id: project.id, notified: strong.length } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}