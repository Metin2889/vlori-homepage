import { db } from "../../helpers/db";
import { schema, OutputType, CareerItem, ReferenceItem } from "./detail_GET.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";

export async function handle(request: Request) {
  try {
    const { id, projectId } = schema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const viewer = await getOptionalUser(request);

    const row = await db
      .selectFrom("consultantProfiles as cp")
      .innerJoin("users as u", "u.id", "cp.userId")
      .selectAll("cp")
      .select(["u.displayName", "u.createdAt as memberSince"])
      .where("cp.userId", "=", id)
      .executeTakeFirst();
    if (!row) throw new ApiError("Profil nicht gefunden", 404);

    let connection: OutputType["connection"] = "keine";
    if (viewer && viewer.id !== id) {
      const c = await db
        .selectFrom("connections")
        .selectAll()
        .where((eb) =>
          eb.or([
            eb.and([eb("requesterId", "=", viewer.id), eb("addresseeId", "=", id)]),
            eb.and([eb("requesterId", "=", id), eb("addresseeId", "=", viewer.id)]),
          ])
        )
        .executeTakeFirst();
      if (c) connection = c.status === "verbunden" ? "verbunden" : c.requesterId === viewer.id ? "ausstehend" : "eingehend";
    }
    const cc = await db
      .selectFrom("connections")
      .select(db.fn.countAll<string>().as("c"))
      .where("status", "=", "verbunden")
      .where((eb) => eb.or([eb("requesterId", "=", id), eb("addresseeId", "=", id)]))
      .executeTakeFirstOrThrow();

    let myProjects: OutputType["myProjects"] = [];
    if (viewer?.accountType === "company") {
      const companyId = await matchData.loadCompanyIdForUser(viewer.id);
      if (companyId)
        myProjects = await db
          .selectFrom("projects")
          .select(["id", "title"])
          .where("companyId", "=", companyId)
          .where("status", "=", "offen")
          .execute();
    }

    let match = null;
    let matchProject = null;
    const pid = projectId ?? myProjects[0]?.id;
    if (pid) {
      const p = await db.selectFrom("projects").selectAll().where("id", "=", pid).executeTakeFirst();
      if (p) {
        match = matchEngine(matchData.projectFromRow(p), matchData.profileFromRow(row));
        matchProject = { id: p.id, title: p.title };
      }
    }

    const posts = await db
      .selectFrom("posts")
      .select(["id", "title", "type", "createdAt"])
      .where("authorId", "=", id)
      .orderBy("createdAt", "desc")
      .limit(3)
      .execute();

    const { displayName, memberSince, career, projectReferences, updatedAt: _u, ...rest } = row;
    return apiResponse.ok({
      profile: {
        ...rest,
        name: displayName,
        memberSince,
        career: (Array.isArray(career) ? career : []) as unknown as CareerItem[],
        references: (Array.isArray(projectReferences) ? projectReferences : []) as unknown as ReferenceItem[],
      },
      isSelf: viewer?.id === id,
      connection,
      connectionsCount: Number(cc.c),
      match,
      matchProject,
      myProjects,
      posts,
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}