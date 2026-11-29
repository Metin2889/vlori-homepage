import superjson from "superjson";
import { publish } from "@floot/realtime";
import { db } from "../../helpers/db";
import { channels } from "../../helpers/realtimeChannels";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./send_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { recipientId, body } = schema.parse(superjson.parse(await request.text()));
    if (recipientId === user.id) throw new ApiError("Sie können sich nicht selbst schreiben.");
    const exists = await db.selectFrom("users").select("id").where("id", "=", recipientId).executeTakeFirst();
    if (!exists) throw new ApiError("Empfänger nicht gefunden", 404);

    // Simple anti-spam guard: max 30 messages per 10 minutes.
    const recent = await db
      .selectFrom("messages")
      .select(db.fn.countAll<string>().as("c"))
      .where("senderId", "=", user.id)
      .where("createdAt", ">", new Date(Date.now() - 10 * 60 * 1000))
      .executeTakeFirstOrThrow();
    if (Number(recent.c) >= 30) throw new ApiError("Zu viele Nachrichten in kurzer Zeit. Bitte warten Sie einen Moment.", 429);

    const row = await db.insertInto("messages").values({ senderId: user.id, recipientId, body }).returning("id").executeTakeFirstOrThrow();
    // Live delivery to both parties' inboxes (best effort — the message is already stored).
    try {
      await Promise.all([
        publish(channels.inbox(recipientId), { type: "message", partnerId: user.id }),
        publish(channels.inbox(user.id), { type: "message", partnerId: recipientId }),
      ]);
    } catch (err) {
      console.error("Realtime publish failed", err);
    }
    return apiResponse.ok({ id: row.id } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}