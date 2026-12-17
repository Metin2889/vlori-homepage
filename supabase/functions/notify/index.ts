// vlori – Edge Function "notify": verschickt die Benachrichtigungen.
// Aufgerufen von Database Webhooks (interests INSERT/UPDATE, projects INSERT)
// und einmal am Tag von pg_cron mit ?job=reminders. Einrichtung: supabase/README.md.
//
// Geheimnisse (supabase secrets set …):
//   WEBHOOK_SECRET   beliebige lange Zeichenkette, auch im Header x-vlori-secret der Webhooks
//   RESEND_API_KEY   Schlüssel von resend.com (ohne ihn wird nur protokolliert, nichts versendet)
//   MAIL_FROM        z. B. "vlori <benachrichtigung@DOMAIN>", Domain bei Resend bestätigt
//   APP_URL          z. B. "https://DOMAIN"
// SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY stellt Supabase selbst bereit.

import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import { V } from "../_shared/vlori-core.js";
import { createNotifier } from "../_shared/notify-core.js";

const env = (k: string) => Deno.env.get(k) ?? "";
const sb = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

const db = {
  async getUserEmail(id: string) {
    const { data, error } = await sb.auth.admin.getUserById(id);
    if (error) throw error;
    return data.user?.email ?? null;
  },
  async listAlertConsultants(modules?: string[]) {
    // Nur Berater mit mindestens einem Modul des Projekts: kein FI-Alarm für MM-Profile
    let qy = sb.from("profiles").select("*").eq("role", "berater").eq("notify_projects", true).eq("visible", true);
    if (modules && modules.length) qy = qy.overlaps("modules", modules);
    const { data, error } = await qy;
    if (error) throw error;
    return data ?? [];
  },
  async listOpenInterests() {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data, error } = await sb.from("interests").select("*").eq("status", "offen").gte("created_at", since);
    if (error) throw error;
    return data ?? [];
  },
  async wasSent(key: string) {
    const { data, error } = await sb.from("notifications_log").select("key").eq("key", key).maybeSingle();
    if (error) throw error;
    return !!data;
  },
  // Reservieren vor dem Versand: nur der erste parallele Aufruf bekommt true
  async claim(key: string) {
    const { data, error } = await sb.from("notifications_log").upsert({ key }, { onConflict: "key", ignoreDuplicates: true }).select("key");
    if (error) throw error;
    return (data ?? []).length > 0;
  },
  async release(key: string) {
    const { error } = await sb.from("notifications_log").delete().eq("key", key);
    if (error) throw error;
  },
  async countSent(prefix: string) {
    const { count, error } = await sb.from("notifications_log").select("*", { count: "exact", head: true }).like("key", prefix.replace(/[%_]/g, "") + "%");
    if (error) throw error;
    return count ?? 0;
  },
  async markSent(key: string) {
    const { error } = await sb.from("notifications_log").insert({ key });
    if (error && !/duplicate/i.test(error.message)) throw error;
  },
};

async function send(m: { to: string; subject: string; text: string; html: string }) {
  if (!env("RESEND_API_KEY")) {
    console.log("[Probelauf, kein RESEND_API_KEY]", m.to, "·", m.subject);
    return;
  }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env("MAIL_FROM"), to: [m.to], subject: m.subject, text: m.text, html: m.html }),
  });
  if (!r.ok) throw new Error(`Versand fehlgeschlagen (${r.status}): ${await r.text()}`);
}

const notifier = createNotifier({ db, send, appUrl: env("APP_URL"), V });

// Vergleich in konstanter Zeit (über Hashes, damit auch die Länge nichts verrät)
async function sameSecret(a: string, b: string) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < u.length; i++) diff |= u[i] ^ v[i];
  return diff === 0;
}

Deno.serve(async (req) => {
  // Nur Aufrufe mit dem gemeinsamen Geheimnis werden angenommen.
  const secret = env("WEBHOOK_SECRET");
  if (secret.length < 24 || !(await sameSecret(req.headers.get("x-vlori-secret") ?? "", secret))) {
    return new Response("Nicht erlaubt", { status: 401 });
  }
  try {
    const url = new URL(req.url);
    let result: unknown;
    if (url.searchParams.get("job") === "reminders") {
      // Erst erinnern und über Fristablauf informieren, dann den Status in der Datenbank setzen.
      const sent = await notifier.runReminders();
      const exp = await sb.rpc("expire_interests");
      if (exp.error) throw exp.error;
      const prune = await sb.rpc("prune_client_errors");
      if (prune.error) throw prune.error;
      result = { mails: sent, abgelaufen_gesetzt: exp.data };
    } else {
      result = await notifier.handleWebhook(await req.json());
    }
    return Response.json({ ok: true, result });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false }, { status: 500 }); // Details nur im Log
  }
});
