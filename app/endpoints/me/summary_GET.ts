import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { apiResponse } from "../../helpers/apiResponse";
import { OutputType } from "./summary_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const [n, m] = await Promise.all([
      db
        .selectFrom("notifications")
        .select(db.fn.countAll<string>().as("c"))
        .where("userId", "=", user.id)
        .where("isRead", "=", false)
        .executeTakeFirstOrThrow(),
      db
        .selectFrom("messages")
        .select(db.fn.countAll<string>().as("c"))
        .where("recipientId", "=", user.id)
        .where("isRead", "=", false)
        .executeTakeFirstOrThrow(),
    ]);
    return apiResponse.ok({
      unreadNotifications: Number(n.c),
      unreadMessages: Number(m.c),
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}