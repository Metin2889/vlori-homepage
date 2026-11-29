import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./create_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const recent = await db
      .selectFrom("posts")
      .select(db.fn.countAll<string>().as("c"))
      .where("authorId", "=", user.id)
      .where("createdAt", ">", new Date(Date.now() - 60 * 60 * 1000))
      .executeTakeFirstOrThrow();
    if (Number(recent.c) >= 5) throw new ApiError("Maximal 5 Beiträge pro Stunde – bitte später erneut versuchen.", 429);
    const row = await db
      .insertInto("posts")
      .values({ authorId: user.id, type: input.type, title: input.title, body: input.body, module: input.module ?? null, tags: input.tags })
      .returning("id")
      .executeTakeFirstOrThrow();
    return apiResponse.ok({ id: row.id } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}