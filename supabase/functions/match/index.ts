// vlori – Edge Function "match": Rangliste passender Berater für ein eigenes Projekt.
// Unternehmen sehen so nie die ganze Beraterliste, sondern nur die besten zehn
// (ab Score 50) und alle, die schon angefragt oder eingeladen wurden. Anonyme Profile
// bleiben bis zur Freigabe maskiert. Rechnung und Maskierung: V.rankForProject in vlori.js.
//
// Aufruf aus der App: supabase.functions.invoke("match", { body: { project_id } })
// mit dem Anmelde-Token des Nutzers (Supabase prüft es, Bereitstellung ohne --no-verify-jwt).

import { createClient } from "npm:@supabase/supabase-js@2.120.1";
import { V } from "../_shared/vlori-core.js";

const env = (k: string) => Deno.env.get(k) ?? "";
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
const MAX_CANDIDATES = 2000;
const CALLS_PER_DAY = 30; // gegen das Abgreifen aller Profile über viele Abfragen

// Nur die eigene Website darf aufrufen. Ohne APP_ORIGIN startet die Funktion nicht (kein "*").
if (!env("APP_ORIGIN")) throw new Error("APP_ORIGIN fehlt (z. B. https://vlori.de)");
const cors = {
  "Access-Control-Allow-Origin": env("APP_ORIGIN"),
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Nur POST" }, 405);
  try {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: auth, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !auth.user) return json({ error: "Bitte anmelden." }, 401);
    const viewer = auth.user.id;

    const { project_id } = await req.json().catch(() => ({}));
    if (typeof project_id !== "string") return json({ error: "project_id fehlt" }, 400);

    const { data: project, error: pErr } = await admin.from("projects").select("*").eq("id", project_id).maybeSingle();
    if (pErr) throw pErr;
    if (!project || project.owner !== viewer) return json({ error: "Nur für das eigene Projekt." }, 403);

    // Tageslimit je Konto
    const since = new Date(Date.now() - 864e5).toISOString();
    const { count, error: lErr } = await admin.from("match_calls").select("*", { count: "exact", head: true }).eq("user_id", viewer).gte("at", since);
    if (lErr) throw lErr;
    if ((count ?? 0) >= CALLS_PER_DAY) return json({ error: "Tageslimit für die Rangliste erreicht. Bitte morgen wieder." }, 429);
    const { error: iLog } = await admin.from("match_calls").insert({ user_id: viewer, project_id });
    if (iLog) throw iLog;

    const { data: interests, error: iErr } = await admin.from("interests").select("*").eq("project_id", project_id);
    if (iErr) throw iErr;

    // Kandidaten: sichtbare Berater mit mindestens einem passenden Modul (ohne Modul-Überschneidung
    // ist kein Score über 70 möglich, die Liste bleibt so auch bei vielen Profilen klein) …
    let query = admin.from("profiles").select("*").eq("role", "berater").eq("visible", true).limit(MAX_CANDIDATES);
    if (Array.isArray(project.modules) && project.modules.length) query = query.overlaps("modules", project.modules);
    const { data: candidates, error: cErr } = await query;
    if (cErr) throw cErr;

    // … plus alle, die zu diesem Projekt schon angefragt oder eingeladen wurden.
    const have = new Set((candidates ?? []).map((c: { id: string }) => c.id));
    // Unsichtbare Profile nur, wenn die Person selbst angefragt hat oder der Kontakt freigegeben ist
    type I = { consultant_id: string; initiator: string; status: string };
    const missing = (interests ?? []).filter((i: I) => !have.has(i.consultant_id)).map((i: I) => i.consultant_id);
    const selfAsked = new Set((interests ?? []).filter((i: I) => i.initiator === "berater" || i.status === "angenommen").map((i: I) => i.consultant_id));
    let extra: { id: string; visible?: boolean }[] = [];
    if (missing.length) {
      const { data, error } = await admin.from("profiles").select("*").in("id", missing).eq("role", "berater");
      if (error) throw error;
      extra = (data ?? []).filter((c: { id: string; visible?: boolean }) => c.visible !== false || selfAsked.has(c.id));
    }

    const people = V.rankForProject(project, [...(candidates ?? []), ...extra], interests ?? [], viewer);
    return json({ people });
  } catch (e) {
    console.error(e);
    return json({ error: "Interner Fehler" }, 500);
  }
});
