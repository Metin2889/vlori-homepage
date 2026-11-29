import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./create_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const count = await db
      .selectFrom("searchAgents")
      .select(db.fn.countAll<string>().as("c"))
      .where("userId", "=", user.id)
      .executeTakeFirstOrThrow();
    if (Number(count.c) >= 10) throw new ApiError("Maximal 10 Suchaufträge möglich.");
    const row = await db
      .insertInto("searchAgents")
      .values({ userId: user.id, name: input.name, filters: input.filters })
      .returning("id")
      .executeTakeFirstOrThrow();
    return apiResponse.ok({ id: row.id } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}