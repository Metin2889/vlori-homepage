import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { userLabels } from "../../helpers/userLabels";
import { schema, OutputType } from "./thread_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { with: partnerId } = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const labels = await userLabels([partnerId]);
    const partner = labels.get(partnerId);
    if (!partner || partnerId === user.id) throw new ApiError("Kontakt nicht gefunden", 404);

    const rows = await db
      .selectFrom("messages")
      .selectAll()
      .where((eb) =>
        eb.or([
          eb.and([eb("senderId", "=", user.id), eb("recipientId", "=", partnerId)]),
          eb.and([eb("senderId", "=", partnerId), eb("recipientId", "=", user.id)]),
        ])
      )
      .orderBy("createdAt", "asc")
      .limit(500)
      .execute();

    await db
      .updateTable("messages")
      .set({ isRead: true })
      .where("senderId", "=", partnerId)
      .where("recipientId", "=", user.id)
      .where("isRead", "=", false)
      .execute();

    return apiResponse.ok({
      partner,
      messages: rows.map((m) => ({ id: m.id, body: m.body, fromMe: m.senderId === user.id, createdAt: m.createdAt, isRead: m.isRead })),
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}