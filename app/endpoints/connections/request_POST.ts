import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./request_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { userId, action } = schema.parse(superjson.parse(await request.text()));
    if (userId === user.id) throw new ApiError("Sie können sich nicht mit sich selbst vernetzen.");

    const pair = (eb: any) =>
      eb.or([
        eb.and([eb("requesterId", "=", user.id), eb("addresseeId", "=", userId)]),
        eb.and([eb("requesterId", "=", userId), eb("addresseeId", "=", user.id)]),
      ]);

    if (action === "entfernen") {
      await db.deleteFrom("connections").where(pair).execute();
      return apiResponse.ok({ status: "keine" } satisfies OutputType);
    }
    if (action === "annehmen") {
      const res = await db
        .updateTable("connections")
        .set({ status: "verbunden" })
        .where("requesterId", "=", userId)
        .where("addresseeId", "=", user.id)
        .executeTakeFirst();
      if (!res.numUpdatedRows) throw new ApiError("Keine offene Anfrage gefunden", 404);
      await db
        .insertInto("notifications")
        .values({ userId, title: "Vernetzung bestätigt", body: `${user.displayName} hat Ihre Anfrage angenommen.`, link: `/netzwerk` })
        .execute();
      return apiResponse.ok({ status: "verbunden" } satisfies OutputType);
    }
    const existing = await db.selectFrom("connections").selectAll().where(pair).executeTakeFirst();
    if (existing) return apiResponse.ok({ status: existing.status } satisfies OutputType);
    await db.insertInto("connections").values({ requesterId: user.id, addresseeId: userId }).execute();
    await db
      .insertInto("notifications")
      .values({ userId, title: "Neue Vernetzungsanfrage", body: `${user.displayName} möchte sich mit Ihnen vernetzen.`, link: `/netzwerk` })
      .execute();
    return apiResponse.ok({ status: "ausstehend" } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}