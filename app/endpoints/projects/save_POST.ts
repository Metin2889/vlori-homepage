import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./save_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { projectId, saved } = schema.parse(superjson.parse(await request.text()));
    if (saved) {
      const exists = await db.selectFrom("projects").select("id").where("id", "=", projectId).executeTakeFirst();
      if (!exists) throw new ApiError("Projekt nicht gefunden", 404);
      await db
        .insertInto("savedProjects")
        .values({ userId: user.id, projectId })
        .onConflict((oc) => oc.columns(["userId", "projectId"]).doNothing())
        .execute();
    } else {
      await db.deleteFrom("savedProjects").where("userId", "=", user.id).where("projectId", "=", projectId).execute();
    }
    return apiResponse.ok({ saved } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}