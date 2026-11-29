// Scheduled job (daily): checks every search agent for new matching SAP projects
// since its last run, creates an in-app notification and — if a sending domain is
// configured — sends a short email digest.
import { sendEmail } from "@floot/email";
import { db } from "./db";
import { mailConfig } from "./mailConfig";

type Filters = { modules?: string[]; regions?: string[]; minRemote?: number; q?: string; technologies?: string[] };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function searchAgentDigest() {
  const agents = await db
    .selectFrom("searchAgents as a")
    .innerJoin("users as u", "u.id", "a.userId")
    .select(["a.id", "a.name", "a.filters", "a.emailEnabled", "a.lastCheckedAt", "a.userId", "u.email", "u.displayName"])
    .execute();
  if (!agents.length) return;

  const oldest = agents.reduce((m, a) => (a.lastCheckedAt < m ? a.lastCheckedAt : m), new Date());
  const fresh = await db
    .selectFrom("projects as p")
    .innerJoin("companies as c", "c.id", "p.companyId")
    .select(["p.id", "p.title", "p.modules", "p.technologies", "p.region", "p.city", "p.remotePercent", "p.createdAt", "c.name as companyName"])
    .where("p.status", "=", "offen")
    .where("p.createdAt", ">", oldest)
    .execute();

  const now = new Date();
  let emailed = 0;
  for (const a of agents) {
    const f = (a.filters ?? {}) as Filters;
    const hits = fresh.filter((p) => {
      if (p.createdAt <= a.lastCheckedAt) return false;
      if (f.modules?.length && !p.modules.some((m) => f.modules!.includes(m))) return false;
      if (f.technologies?.length && !p.technologies.some((t) => f.technologies!.includes(t))) return false;
      if (f.regions?.length && !f.regions.includes(p.region)) return false;
      if (typeof f.minRemote === "number" && f.minRemote > 0 && p.remotePercent < f.minRemote) return false;
      if (f.q && f.q.trim() && !p.title.toLowerCase().includes(f.q.trim().toLowerCase())) return false;
      return true;
    });

    if (hits.length) {
      await db
        .insertInto("notifications")
        .values({
          userId: a.userId,
          title: `Suchauftrag: ${hits.length} neue${hits.length === 1 ? "s" : ""} Projekt${hits.length === 1 ? "" : "e"}`,
          body: `„${a.name}“ – ${hits.slice(0, 2).map((h) => h.title).join(", ")}${hits.length > 2 ? " …" : ""}`,
          link: hits.length === 1 ? `/projekte/${hits[0].id}` : "/projekte",
        })
        .execute();

      if (a.emailEnabled && mailConfig.from && emailed < 900) {
        const list = hits
          .slice(0, 10)
          .map(
            (h) =>
              `<li style="margin:0 0 12px"><a href="${mailConfig.appUrl}/projekte/${h.id}" style="color:#1f4fbf;font-weight:600;text-decoration:none">${esc(h.title)}</a><br><span style="color:#5b6573;font-size:13px">${esc(h.companyName)} · ${esc(h.city)} · ${h.remotePercent} % Remote · ${esc(h.modules.join(", "))}</span></li>`
          )
          .join("");
        const result = await sendEmail({
          from: mailConfig.from,
          to: a.email,
          subject: `${hits.length} neue SAP-Projekte für „${a.name}“`,
          html: `<div style="font-family:Arial,sans-serif;color:#1c2128;max-width:560px"><p style="font-size:20px;margin:0 0 8px">🌸 vlori</p><p>Hallo ${esc(a.displayName)},</p><p>für Ihren Suchauftrag <strong>„${esc(a.name)}“</strong> gibt es neue Projekte:</p><ul style="padding-left:18px">${list}</ul><p><a href="${mailConfig.appUrl}/projekte" style="color:#1f4fbf">Alle Projekte ansehen</a></p><hr style="border:none;border-top:1px solid #dde2e9"><p style="font-size:12px;color:#5b6573">Sie erhalten diese E-Mail, weil Sie einen Suchauftrag angelegt haben. Verwalten oder löschen: <a href="${mailConfig.appUrl}/benachrichtigungen" style="color:#1f4fbf">Suchaufträge</a>.</p></div>`,
          text: `Neue SAP-Projekte für „${a.name}“:\n\n${hits.slice(0, 10).map((h) => `- ${h.title} (${h.companyName}) ${mailConfig.appUrl}/projekte/${h.id}`).join("\n")}\n\nSuchaufträge verwalten: ${mailConfig.appUrl}/benachrichtigungen`,
        });
        if (!result.ok) console.error("Digest email failed", a.id, result.error.message);
        else emailed++;
      }
    }
    await db.updateTable("searchAgents").set({ lastCheckedAt: now }).where("id", "=", a.id).execute();
  }
}