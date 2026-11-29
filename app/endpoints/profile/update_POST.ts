import superjson from "superjson";
import { db } from "../../helpers/db";
import { schema, OutputType } from "./update_POST.schema";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    if (input.kind !== user.accountType) throw new ApiError("Kontotyp passt nicht zum Profil.", 403);

    await db.updateTable("users").set({ displayName: input.displayName, updatedAt: new Date() }).where("id", "=", user.id).execute();

    if (input.kind === "consultant") {
      await db
        .updateTable("consultantProfiles")
        .set({ ...input.profile, updatedAt: new Date() })
        .where("userId", "=", user.id)
        .execute();
    } else {
      await db.updateTable("companies").set(input.company).where("ownerUserId", "=", user.id).execute();
    }
    return apiResponse.ok({ ok: true } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}