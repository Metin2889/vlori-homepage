import { db } from "../helpers/db";
import { apiResponse } from "../helpers/apiResponse";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { userLabels } from "../helpers/userLabels";
import type { OutputType, NetworkPerson } from "./network_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const conns = await db
      .selectFrom("connections")
      .selectAll()
      .where((eb) => eb.or([eb("requesterId", "=", user.id), eb("addresseeId", "=", user.id)]))
      .execute();
    const otherOf = (c: (typeof conns)[number]) => (c.requesterId === user.id ? c.addresseeId : c.requesterId);
    const related = new Set(conns.map(otherOf));

    const me = await db.selectFrom("consultantProfiles").select(["modules"]).where("userId", "=", user.id).executeTakeFirst();
    const myModules = me?.modules ?? [];

    const profiles = await db
      .selectFrom("consultantProfiles")
      .select(["userId", "modules", "city", "verified"])
      .execute();
    const pMap = new Map(profiles.map((p) => [p.userId, p]));

    const candidates = profiles
      .filter((p) => p.userId !== user.id && !related.has(p.userId) && p.modules.length > 0)
      .map((p) => ({ p, shared: p.modules.filter((m) => myModules.includes(m)) }))
      .sort((a, b) => b.shared.length - a.shared.length || Number(b.p.verified) - Number(a.p.verified))
      .slice(0, 8);

    const labels = await userLabels([...related, ...candidates.map((c) => c.p.userId)]);
    const person = (id: number, since?: Date): NetworkPerson | null => {
      const l = labels.get(id);
      if (!l) return null;
      const p = pMap.get(id);
      return { ...l, modules: p?.modules ?? [], city: p?.city ?? "", verified: p?.verified ?? false, since };
    };
    const pick = (list: typeof conns) => list.map((c) => person(otherOf(c), c.createdAt)).filter(Boolean) as NetworkPerson[];

    return apiResponse.ok({
      connections: pick(conns.filter((c) => c.status === "verbunden")),
      incoming: pick(conns.filter((c) => c.status === "ausstehend" && c.addresseeId === user.id)),
      outgoing: pick(conns.filter((c) => c.status === "ausstehend" && c.requesterId === user.id)),
      suggestions: candidates
        .map((c) => {
          const pp = person(c.p.userId);
          return pp ? { ...pp, shared: c.shared } : null;
        })
        .filter(Boolean) as OutputType["suggestions"],
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}