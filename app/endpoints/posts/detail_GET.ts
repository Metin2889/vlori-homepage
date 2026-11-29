import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";
import { userLabels } from "../../helpers/userLabels";
import { schema, OutputType } from "./detail_GET.schema";

export async function handle(request: Request) {
  try {
    const { id } = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const viewer = await getOptionalUser(request);
    const p = await db.selectFrom("posts").selectAll().where("id", "=", id).executeTakeFirst();
    if (!p) throw new ApiError("Beitrag nicht gefunden", 404);
    const comments = await db.selectFrom("comments").selectAll().where("postId", "=", id).orderBy("createdAt", "asc").execute();
    const labels = await userLabels([p.authorId, ...comments.map((c) => c.authorId)]);
    const verifiedRow = await db.selectFrom("consultantProfiles").select("verified").where("userId", "=", p.authorId).executeTakeFirst();
    const liked = viewer
      ? !!(await db.selectFrom("postLikes").select("postId").where("postId", "=", id).where("userId", "=", viewer.id).executeTakeFirst())
      : false;
    const label = (uid: number) => {
      const l = labels.get(uid);
      return { id: uid, name: l?.name ?? "Unbekannt", subtitle: l?.subtitle ?? "", link: l?.link ?? "#" };
    };
    return apiResponse.ok({
      post: {
        id: p.id,
        type: p.type,
        title: p.title,
        body: p.body,
        module: p.module,
        tags: p.tags,
        likes: p.likes,
        createdAt: p.createdAt,
        author: { ...label(p.authorId), verified: !!verifiedRow?.verified },
      },
      liked,
      comments: comments.map((c) => ({ id: c.id, body: c.body, createdAt: c.createdAt, author: label(c.authorId) })),
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}