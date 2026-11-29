import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./read_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { ids } = schema.parse(superjson.parse(await request.text()));
    let q = db.updateTable("notifications").set({ isRead: true }).where("userId", "=", user.id);
    if (ids?.length) q = q.where("id", "in", ids);
    await q.execute();
    return apiResponse.ok({ ok: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}