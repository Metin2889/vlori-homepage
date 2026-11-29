import superjson from "superjson";
import { sql } from "kysely";
import { db } from "../../helpers/db";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./like_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { postId, liked } = schema.parse(superjson.parse(await request.text()));
    const likes = await db.transaction().execute(async (trx) => {
      if (liked) {
        const res = await trx
          .insertInto("postLikes")
          .values({ userId: user.id, postId })
          .onConflict((oc) => oc.columns(["userId", "postId"]).doNothing())
          .executeTakeFirst();
        if (Number(res.numInsertedOrUpdatedRows ?? 0) > 0)
          await trx.updateTable("posts").set({ likes: sql`likes + 1` }).where("id", "=", postId).execute();
      } else {
        const res = await trx.deleteFrom("postLikes").where("userId", "=", user.id).where("postId", "=", postId).executeTakeFirst();
        if (Number(res.numDeletedRows) > 0)
          await trx.updateTable("posts").set({ likes: sql`greatest(likes - 1, 0)` }).where("id", "=", postId).execute();
      }
      const p = await trx.selectFrom("posts").select("likes").where("id", "=", postId).executeTakeFirstOrThrow();
      return p.likes;
    });
    return apiResponse.ok({ liked, likes } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}