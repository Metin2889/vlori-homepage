import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./update_status_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { matchData } from "../../helpers/matchData";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const { projectId, status } = schema.parse(superjson.parse(await request.text()));
    const companyId = await matchData.loadCompanyIdForUser(user.id);
    const res = await db
      .updateTable("projects")
      .set({ status })
      .where("id", "=", projectId)
      .where("companyId", "=", companyId ?? -1)
      .executeTakeFirst();
    if (!res.numUpdatedRows) throw new ApiError("Projekt nicht gefunden oder keine Berechtigung", 403);
    return apiResponse.ok({ ok: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}