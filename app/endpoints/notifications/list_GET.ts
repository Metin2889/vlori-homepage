import { db } from "../../helpers/db";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import type { OutputType } from "./list_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const [notifications, searchAgents] = await Promise.all([
      db
        .selectFrom("notifications")
        .select(["id", "title", "body", "link", "isRead", "createdAt"])
        .where("userId", "=", user.id)
        .orderBy("createdAt", "desc")
        .limit(100)
        .execute(),
      db
        .selectFrom("searchAgents")
        .select(["id", "name", "emailEnabled", "createdAt"])
        .where("userId", "=", user.id)
        .orderBy("createdAt", "desc")
        .execute(),
    ]);
    return apiResponse.ok({ notifications, searchAgents } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}