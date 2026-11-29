import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./create_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { matchData } from "../../helpers/matchData";
import { matchEngine } from "../../helpers/matchEngine";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.accountType !== "consultant") throw new ApiError("Nur Beraterkonten können sich bewerben.", 403);
    const { projectId, message } = schema.parse(superjson.parse(await request.text()));

    const project = await db
      .selectFrom("projects as p")
      .innerJoin("companies as c", "c.id", "p.companyId")
      .selectAll("p")
      .select("c.ownerUserId")
      .where("p.id", "=", projectId)
      .executeTakeFirst();
    if (!project) throw new ApiError("Projekt nicht gefunden", 404);
    if (project.status !== "offen") throw new ApiError("Dieses Projekt nimmt keine Bewerbungen mehr an.");

    const existing = await db
      .selectFrom("applications")
      .select("id")
      .where("projectId", "=", projectId)
      .where("userId", "=", user.id)
      .executeTakeFirst();
    if (existing) throw new ApiError("Sie haben sich bereits auf dieses Projekt beworben.", 409);

    const profile = await matchData.loadProfile(user.id);
    const score = profile ? matchEngine(matchData.projectFromRow(project), profile).score : 0;

    const app = await db.transaction().execute(async (trx) => {
      const a = await trx
        .insertInto("applications")
        .values({ projectId, userId: user.id, message, matchScore: score })
        .returning("id")
        .executeTakeFirstOrThrow();
      await trx.insertInto("matchSignals").values({ projectId, userId: user.id, signal: "bewerbung", matchScore: score }).execute();
      await trx
        .insertInto("notifications")
        .values({
          userId: project.ownerUserId,
          title: `Neue Interessenbekundung (${score} % Match)`,
          body: `${user.displayName} interessiert sich für „${project.title}“.`,
          link: `/projekte/${projectId}`,
        })
        .execute();
      return a;
    });

    return apiResponse.ok({ applicationId: app.id, matchScore: score } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}