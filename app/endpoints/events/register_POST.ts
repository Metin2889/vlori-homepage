import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./register_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { eventId, register } = schema.parse(superjson.parse(await request.text()));
    if (!register) {
      await db.deleteFrom("eventRegistrations").where("eventId", "=", eventId).where("userId", "=", user.id).execute();
      return apiResponse.ok({ registered: false } satisfies OutputType);
    }
    const ev = await db.selectFrom("events").select(["id", "capacity", "title", "startsAt"]).where("id", "=", eventId).executeTakeFirst();
    if (!ev) throw new ApiError("Event nicht gefunden", 404);
    if (ev.capacity) {
      const n = await db
        .selectFrom("eventRegistrations")
        .select(db.fn.countAll<string>().as("c"))
        .where("eventId", "=", eventId)
        .executeTakeFirstOrThrow();
      if (Number(n.c) >= ev.capacity) throw new ApiError("Leider ausgebucht.");
    }
    await db
      .insertInto("eventRegistrations")
      .values({ eventId, userId: user.id })
      .onConflict((oc) => oc.columns(["eventId", "userId"]).doNothing())
      .execute();
    await db
      .insertInto("notifications")
      .values({
        userId: user.id,
        title: "Anmeldung bestätigt",
        body: `Sie sind für „${ev.title}“ am ${ev.startsAt.toLocaleDateString("de-DE")} angemeldet.`,
        link: "/wissen",
      })
      .execute();
    return apiResponse.ok({ registered: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}