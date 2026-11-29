import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./create_POST.schema";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    await db.insertInto("reports").values({ reporterId: user.id, ...input }).execute();
    return apiResponse.ok({ ok: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}