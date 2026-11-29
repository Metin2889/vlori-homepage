import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./comment_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { postId, body } = schema.parse(superjson.parse(await request.text()));
    const post = await db.selectFrom("posts").select(["id", "authorId", "title"]).where("id", "=", postId).executeTakeFirst();
    if (!post) throw new ApiError("Beitrag nicht gefunden", 404);
    const row = await db.insertInto("comments").values({ postId, authorId: user.id, body }).returning("id").executeTakeFirstOrThrow();
    if (post.authorId !== user.id) {
      await db
        .insertInto("notifications")
        .values({
          userId: post.authorId,
          title: "Neue Antwort auf Ihren Beitrag",
          body: `${user.displayName} hat auf „${post.title}“ geantwortet.`,
          link: `/community/${postId}`,
        })
        .execute();
    }
    return apiResponse.ok({ id: row.id } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}