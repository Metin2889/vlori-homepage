import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { apiResponse, ApiError } from "../../helpers/apiResponse";
import type { OutputType } from "./me_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.accountType === "consultant") {
      let p = await db.selectFrom("consultantProfiles").selectAll().where("userId", "=", user.id).executeTakeFirst();
      if (!p) {
        p = await db.insertInto("consultantProfiles").values({ userId: user.id }).returningAll().executeTakeFirstOrThrow();
      }
      const { userId, updatedAt, verified, rating, reviewCount, placements, ...rest } = p;
      return apiResponse.ok({
        kind: "consultant",
        displayName: user.displayName,
        verified,
        profile: {
          ...rest,
          career: Array.isArray(rest.career) ? (rest.career as any) : [],
          projectReferences: Array.isArray(rest.projectReferences) ? (rest.projectReferences as any) : [],
        },
      } satisfies OutputType);
    }
    const c = await db.selectFrom("companies").selectAll().where("ownerUserId", "=", user.id).executeTakeFirst();
    if (!c) throw new ApiError("Kein Unternehmensprofil gefunden", 404);
    return apiResponse.ok({
      kind: "company",
      displayName: user.displayName,
      verified: c.verified,
      companyId: c.id,
      company: {
        name: c.name,
        kind: c.kind,
        industry: c.industry,
        companySize: c.companySize,
        city: c.city,
        website: c.website,
        description: c.description,
      },
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}