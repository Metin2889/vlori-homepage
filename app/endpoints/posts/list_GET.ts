import { sql } from "kysely";
import { db } from "../../helpers/db";
import { apiResponse } from "../../helpers/apiResponse";
import { schema, OutputType, PostSummary } from "./list_GET.schema";

export async function handle(request: Request) {
  try {
    const input = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    let q = db
      .selectFrom("posts as p")
      .innerJoin("users as u", "u.id", "p.authorId")
      .leftJoin("consultantProfiles as cp", "cp.userId", "p.authorId")
      .select([
        "p.id",
        "p.type",
        "p.title",
        "p.body",
        "p.module",
        "p.tags",
        "p.likes",
        "p.createdAt",
        "u.id as authorId",
        "u.displayName",
        "cp.headline",
        "cp.verified",
        sql<number>`(select count(*)::int from comments c where c.post_id = p.id)`.as("comments"),
      ]);
    if (input.type) q = q.where("p.type", "=", input.type as never);
    if (input.types) q = q.where("p.type", "in", input.types.split(",") as never[]);
    if (input.module) q = q.where("p.module", "=", input.module);
    if (input.q?.trim()) {
      const t = `%${input.q.trim()}%`;
      q = q.where((eb) => eb.or([eb("p.title", "ilike", t), eb("p.body", "ilike", t)]));
    }
    q = input.sort === "beliebt" ? q.orderBy("p.likes", "desc").orderBy("p.createdAt", "desc") : q.orderBy("p.createdAt", "desc");
    const rows = await q.limit(100).execute();

    const counts = await db
      .selectFrom("posts")
      .select(["module", db.fn.countAll<string>().as("c")])
      .where("module", "is not", null)
      .groupBy("module")
      .execute();
    const moduleCounts: Record<string, number> = {};
    counts.forEach((c) => (moduleCounts[c.module!] = Number(c.c)));

    const posts: PostSummary[] = rows.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      excerpt: r.body.length > 220 ? r.body.slice(0, 220).trimEnd() + " …" : r.body,
      module: r.module,
      tags: r.tags,
      likes: r.likes,
      comments: Number(r.comments),
      createdAt: r.createdAt,
      author: {
        id: r.authorId,
        name: r.displayName,
        headline: r.headline ?? (r.authorId ? "" : ""),
        verified: !!r.verified,
      },
    }));
    return apiResponse.ok({ posts, moduleCounts } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}