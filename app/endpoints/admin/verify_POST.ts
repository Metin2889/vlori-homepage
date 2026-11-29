import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./verify_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.role !== "admin") throw new ApiError("Nur für Administratoren", 403);
    const { kind, id, verified } = schema.parse(superjson.parse(await request.text()));
    let notifyUserId: number | null = null;
    if (kind === "profil") {
      const r = await db.updateTable("consultantProfiles").set({ verified }).where("userId", "=", id).executeTakeFirst();
      if (!r.numUpdatedRows) throw new ApiError("Profil nicht gefunden", 404);
      notifyUserId = id;
    } else {
      const c = await db.updateTable("companies").set({ verified }).where("id", "=", id).returning("ownerUserId").executeTakeFirst();
      if (!c) throw new ApiError("Unternehmen nicht gefunden", 404);
      notifyUserId = c.ownerUserId;
    }
    if (verified && notifyUserId) {
      await db
        .insertInto("notifications")
        .values({
          userId: notifyUserId,
          title: kind === "profil" ? "Ihr Profil ist jetzt verifiziert ✓" : "Ihr Unternehmen ist jetzt verifiziert ✓",
          body: "Das Verifizierungsabzeichen wird ab sofort angezeigt und stärkt das Vertrauen in Ihr Profil.",
          link: "/dashboard",
        })
        .execute();
    }
    return apiResponse.ok({ ok: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}