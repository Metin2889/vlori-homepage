import superjson from "superjson";
import { db } from "../../helpers/db";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { matchData } from "../../helpers/matchData";
import { schema, OutputType } from "./favorite_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { projectId, userId, favorite } = schema.parse(superjson.parse(await request.text()));
    const companyId = await matchData.loadCompanyIdForUser(user.id);
    const owns = companyId
      ? await db.selectFrom("projects").select("id").where("id", "=", projectId).where("companyId", "=", companyId).executeTakeFirst()
      : null;
    if (!owns || !companyId) throw new ApiError("Keine Berechtigung für dieses Projekt", 403);
    if (favorite) {
      await db
        .insertInto("candidateFavorites")
        .values({ companyId, projectId, userId })
        .onConflict((oc) => oc.columns(["projectId", "userId"]).doNothing())
        .execute();
    } else {
      await db.deleteFrom("candidateFavorites").where("projectId", "=", projectId).where("userId", "=", userId).execute();
    }
    return apiResponse.ok({ favorite } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}