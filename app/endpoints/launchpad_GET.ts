import { sql } from "kysely";
import { db } from "../helpers/db";
import { apiResponse } from "../helpers/apiResponse";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { matchData } from "../helpers/matchData";
import { matchEngine } from "../helpers/matchEngine";
import { profileCompleteness } from "../helpers/profileCompleteness";
import type { OutputType } from "./launchpad_GET.schema";

const count = (r: { c: string | number } | undefined) => Number(r?.c ?? 0);

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const weekAgo = new Date(Date.now() - 7 * 86400000);

    const [msgs, notes, events] = await Promise.all([
      db.selectFrom("messages").select(db.fn.countAll<string>().as("c")).where("recipientId", "=", user.id).where("isRead", "=", false).executeTakeFirst(),
      db.selectFrom("notifications").select(db.fn.countAll<string>().as("c")).where("userId", "=", user.id).where("isRead", "=", false).executeTakeFirst(),
      db.selectFrom("events").select(db.fn.countAll<string>().as("c")).where("startsAt", ">=", new Date()).executeTakeFirst(),
    ]);

    const open = await db.selectFrom("projects").selectAll().where("status", "=", "offen").execute();

    if (user.accountType === "consultant") {
      const row = await db.selectFrom("consultantProfiles").selectAll().where("userId", "=", user.id).executeTakeFirst();
      const [apps, saved, agents, conns, pending] = await Promise.all([
        db.selectFrom("applications").select(["projectId", "status"]).where("userId", "=", user.id).execute(),
        db.selectFrom("savedProjects").select(db.fn.countAll<string>().as("c")).where("userId", "=", user.id).executeTakeFirst(),
        db.selectFrom("searchAgents").select(db.fn.countAll<string>().as("c")).where("userId", "=", user.id).executeTakeFirst(),
        db
          .selectFrom("connections")
          .select(db.fn.countAll<string>().as("c"))
          .where("status", "=", "verbunden")
          .where((eb) => eb.or([eb("requesterId", "=", user.id), eb("addresseeId", "=", user.id)]))
          .executeTakeFirst(),
        db.selectFrom("connections").select(db.fn.countAll<string>().as("c")).where("status", "=", "ausstehend").where("addresseeId", "=", user.id).executeTakeFirst(),
      ]);
      const appliedIds = new Set(apps.map((a) => a.projectId));
      let bestScore: number | null = null;
      let strongMatches = 0;
      let topMatches: { id: number; title: string; companyName: string; score: number; label: string; city: string; remotePercent: number }[] = [];
      const scoreBuckets = [0, 0, 0, 0];
      if (row && row.modules.length) {
        const profile = matchData.profileFromRow(row);
        const scored = open
          .filter((p) => !appliedIds.has(p.id))
          .map((p) => ({ p, m: matchEngine(matchData.projectFromRow(p), profile) }))
          .sort((a, b) => b.m.score - a.m.score);
        const scores = scored.map((s) => s.m.score);
        bestScore = scores.length ? Math.max(...scores) : null;
        strongMatches = scores.filter((s) => s >= 80).length;
        scores.forEach((s) => (scoreBuckets[s >= 80 ? 3 : s >= 65 ? 2 : s >= 50 ? 1 : 0] += 1));
        const companies = await db.selectFrom("companies").select(["id", "name"]).execute();
        const cName = new Map(companies.map((c) => [c.id, c.name]));
        topMatches = scored.slice(0, 3).map(({ p, m }) => ({
          id: p.id,
          title: p.title,
          companyName: cName.get(p.companyId) ?? "",
          score: m.score,
          label: m.label,
          city: p.city,
          remotePercent: p.remotePercent,
        }));
      }
      const comp = row ? profileCompleteness(row) : { percent: 0, missing: ["Expertenprofil anlegen"] };
      return apiResponse.ok({
        kind: "consultant",
        name: user.displayName,
        topMatches,
        scoreBuckets,
        funnel: {
          eingereicht: apps.filter((a) => a.status === "eingereicht").length,
          gesichtet: apps.filter((a) => a.status === "gesichtet").length,
          interview: apps.filter((a) => a.status === "interview").length,
          zusage: apps.filter((a) => a.status === "zusage").length,
        },
        bestScore,
        strongMatches,
        completeness: comp.percent,
        missingTop: comp.missing[0] ?? null,
        openApplications: apps.filter((a) => a.status !== "absage" && a.status !== "zusage").length,
        interviews: apps.filter((a) => a.status === "interview").length,
        saved: count(saved),
        searchAgents: count(agents),
        openProjects: open.length,
        newProjects: open.filter((p) => p.createdAt >= weekAgo).length,
        unreadMessages: count(msgs),
        unreadNotifications: count(notes),
        connections: count(conns),
        pendingConnections: count(pending),
        upcomingEvents: count(events),
        verified: row?.verified ?? false,
        interviewScore: row?.interviewScore ?? null,
      } satisfies OutputType);
    }

    const company = await db.selectFrom("companies").selectAll().where("ownerUserId", "=", user.id).executeTakeFirst();
    const mine = company ? open.filter((p) => p.companyId === company.id) : [];
    const allMine = company
      ? await db.selectFrom("projects").select(db.fn.countAll<string>().as("c")).where("companyId", "=", company.id).executeTakeFirst()
      : undefined;
    const pool = await db
      .selectFrom("consultantProfiles")
      .selectAll()
      .where(sql<boolean>`cardinality(modules) > 0`)
      .execute();
    const strong = new Set<number>();
    const best = new Map<number, { userId: number; name: string; headline: string; score: number; projectId: number; projectTitle: string }>();
    const projectFill: { id: number; title: string; best: number; applicants: number }[] = [];
    const names = await db.selectFrom("users").select(["id", "displayName"]).where("accountType", "=", "consultant").execute();
    const nameOf = new Map(names.map((n) => [n.id, n.displayName]));
    const appCounts = company
      ? await db
          .selectFrom("applications as a")
          .innerJoin("projects as p", "p.id", "a.projectId")
          .select(["a.projectId", db.fn.countAll<string>().as("c")])
          .where("p.companyId", "=", company.id)
          .groupBy("a.projectId")
          .execute()
      : [];
    const appCountOf = new Map(appCounts.map((a) => [a.projectId, Number(a.c)]));
    mine.forEach((p) => {
      const pm = matchData.projectFromRow(p);
      let projBest = 0;
      pool.forEach((c) => {
        const s = matchEngine(pm, matchData.profileFromRow(c)).score;
        if (s >= 80) strong.add(c.userId);
        if (s > projBest) projBest = s;
        const prev = best.get(c.userId);
        if (!prev || prev.score < s) {
          best.set(c.userId, { userId: c.userId, name: nameOf.get(c.userId) ?? "", headline: c.headline, score: s, projectId: p.id, projectTitle: p.title });
        }
      });
      projectFill.push({ id: p.id, title: p.title, best: projBest, applicants: appCountOf.get(p.id) ?? 0 });
    });
    const topCandidates = Array.from(best.values()).sort((a, b) => b.score - a.score).slice(0, 3);
    const apps = company
      ? await db
          .selectFrom("applications as a")
          .innerJoin("projects as p", "p.id", "a.projectId")
          .select("a.status")
          .where("p.companyId", "=", company.id)
          .execute()
      : [];
    const favs = company
      ? await db.selectFrom("candidateFavorites").select(db.fn.countAll<string>().as("c")).where("companyId", "=", company.id).executeTakeFirst()
      : undefined;

    return apiResponse.ok({
      kind: "company",
      name: user.displayName,
      topCandidates,
      projectFill: projectFill.slice(0, 4),
      companyId: company?.id ?? null,
      companyName: company?.name ?? null,
      verified: company?.verified ?? false,
      openProjects: mine.length,
      totalProjects: count(allMine),
      strongCandidates: strong.size,
      favorites: count(favs),
      newApplicants: apps.filter((a) => a.status === "eingereicht").length,
      applicants: apps.length,
      interviews: apps.filter((a) => a.status === "interview").length,
      talentPool: pool.length,
      unreadMessages: count(msgs),
      unreadNotifications: count(notes),
      upcomingEvents: count(events),
    } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}