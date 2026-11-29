import { sql } from "kysely";
import { db } from "../../helpers/db";
import { apiResponse } from "../../helpers/apiResponse";
import { getOptionalUser } from "../../helpers/getOptionalUser";
import type { OutputType } from "./list_GET.schema";

export async function handle(request: Request) {
  try {
    const user = await getOptionalUser(request);
    const rows = await db
      .selectFrom("events as e")
      .selectAll("e")
      .select([
        sql<number>`(select count(*)::int from event_registrations r where r.event_id = e.id)`.as("attendees"),
        sql<boolean>`exists(select 1 from event_registrations r where r.event_id = e.id and r.user_id = ${user?.id ?? -1})`.as("registered"),
      ])
      .where("e.startsAt", ">=", new Date(Date.now() - 86400000))
      .orderBy("e.startsAt", "asc")
      .execute();
    return apiResponse.ok({
      events: rows.map(({ createdAt: _c, ...r }) => ({ ...r, attendees: Number(r.attendees), registered: !!r.registered })),
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}