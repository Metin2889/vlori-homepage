import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./update_status_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { sapCatalog } from "../../helpers/sapCatalog";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { applicationId, status } = schema.parse(superjson.parse(await request.text()));
    const app = await db
      .selectFrom("applications as a")
      .innerJoin("projects as p", "p.id", "a.projectId")
      .innerJoin("companies as c", "c.id", "p.companyId")
      .select(["a.id", "a.userId", "a.projectId", "a.matchScore", "p.title", "c.ownerUserId", "c.name as companyName"])
      .where("a.id", "=", applicationId)
      .executeTakeFirst();
    if (!app) throw new ApiError("Bewerbung nicht gefunden", 404);
    if (app.ownerUserId !== user.id) throw new ApiError("Keine Berechtigung", 403);

    await db.transaction().execute(async (trx) => {
      await trx.updateTable("applications").set({ status }).where("id", "=", applicationId).execute();
      // Learning signals feed future match quality evaluation.
      await trx.insertInto("matchSignals").values({ projectId: app.projectId, userId: app.userId, signal: status, matchScore: app.matchScore }).execute();
      await trx
        .insertInto("notifications")
        .values({
          userId: app.userId,
          title: `Status-Update: ${sapCatalog.applicationStatusLabels[status]}`,
          body: `${app.companyName} hat Ihre Bewerbung auf „${app.title}“ aktualisiert.`,
          link: `/projekte/${app.projectId}`,
        })
        .execute();
    });
    return apiResponse.ok({ ok: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}