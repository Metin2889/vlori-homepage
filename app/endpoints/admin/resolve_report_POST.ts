import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./resolve_report_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.role !== "admin") throw new ApiError("Nur für Administratoren", 403);
    const { reportId, status, note, removeContent } = schema.parse(superjson.parse(await request.text()));
    const report = await db.selectFrom("reports").selectAll().where("id", "=", reportId).executeTakeFirst();
    if (!report) throw new ApiError("Meldung nicht gefunden", 404);

    let removed = false;
    await db.transaction().execute(async (trx) => {
      if (removeContent && status === "erledigt") {
        if (report.targetType === "beitrag") {
          const r = await trx.deleteFrom("posts").where("id", "=", report.targetId).executeTakeFirst();
          removed = Number(r.numDeletedRows) > 0;
        } else if (report.targetType === "kommentar") {
          const r = await trx.deleteFrom("comments").where("id", "=", report.targetId).executeTakeFirst();
          removed = Number(r.numDeletedRows) > 0;
        } else if (report.targetType === "projekt") {
          const r = await trx.updateTable("projects").set({ status: "pausiert" }).where("id", "=", report.targetId).executeTakeFirst();
          removed = Number(r.numUpdatedRows) > 0;
        }
      }
      await trx
        .updateTable("reports")
        .set({ status, resolutionNote: note, resolvedAt: status === "offen" ? null : new Date() })
        .where("id", "=", reportId)
        .execute();
      if (status !== "offen") {
        await trx
          .insertInto("notifications")
          .values({
            userId: report.reporterId,
            title: "Ihre Meldung wurde bearbeitet",
            body: status === "erledigt" ? "Danke! Wir haben Maßnahmen ergriffen." : "Wir haben die Meldung geprüft und keinen Verstoß festgestellt.",
            link: "/info/regeln",
          })
          .execute();
      }
    });
    return apiResponse.ok({ ok: true, removed } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}