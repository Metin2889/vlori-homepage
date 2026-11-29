// Backend-only: resolves display info (headline or company) for a set of users.
import { db } from "./db";

export type UserLabel = { id: number; name: string; subtitle: string; accountType: "consultant" | "company"; link: string };

export async function userLabels(ids: number[]): Promise<Map<number, UserLabel>> {
  const map = new Map<number, UserLabel>();
  if (!ids.length) return map;
  const rows = await db
    .selectFrom("users as u")
    .leftJoin("consultantProfiles as cp", "cp.userId", "u.id")
    .leftJoin("companies as c", "c.ownerUserId", "u.id")
    .select(["u.id", "u.displayName", "u.accountType", "cp.headline", "c.name as companyName", "c.id as companyId"])
    .where("u.id", "in", ids)
    .execute();
  rows.forEach((r) =>
    map.set(r.id, {
      id: r.id,
      name: r.displayName,
      accountType: r.accountType,
      subtitle: r.accountType === "company" ? r.companyName ?? "Unternehmen" : r.headline ?? "",
      link: r.accountType === "company" && r.companyId ? `/unternehmen/${r.companyId}` : `/berater/${r.id}`,
    })
  );
  return map;
}