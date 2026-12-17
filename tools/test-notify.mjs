// Prüft die Benachrichtigungs-Logik ohne Server: node tools/test-notify.mjs
import assert from "node:assert/strict";
import { V } from "../supabase/functions/_shared/vlori-core.js";
import { createNotifier } from "../supabase/functions/_shared/notify-core.js";

const users = { firma: "anna@firma.test", ben: "ben@berater.test", cem: "cem@berater.test" };
const sentKeys = new Set();
const outbox = [];
const consultants = [
  { id: "ben", role: "berater", name: "Ben Berater", modules: ["MM", "SD"], roles: ["berater"], releases: ["s4"], skills: "IDoc, Chargen", rate: 950, available_from: "2027-01-01", remote: "hybrid", languages: ["de", "en"], notify_projects: true, notify_min_score: 70, visible: true },
  { id: "cem", role: "berater", name: "Cem C", modules: ["FI"], roles: ["berater"], notify_projects: true, notify_min_score: 70, visible: true },
];
let open = [];
const db = {
  getUserEmail: async (id) => users[id] ?? null,
  listAlertConsultants: async () => consultants,
  listOpenInterests: async () => open,
  wasSent: async (k) => sentKeys.has(k),
  markSent: async (k) => { sentKeys.add(k); },
};
let clock = new Date("2026-12-07T09:00:00Z");
const n = createNotifier({ db, send: async (m) => outbox.push(m), appUrl: "https://vlori.example/", V, now: () => clock });

const project = { id: "p1", owner: "firma", company: "Muster GmbH", title: "SAP MM/SD Berater S/4HANA", modules: ["MM", "SD"], role: "berater", release: "s4", skills: "IDoc, Chargen", rate_max: 1000, start: "2027-02-01", remote: "hybrid", language: "de", status: "offen" };

// 1 Projekt-Alarm: nur Ben passt
let r = await n.handleWebhook({ type: "INSERT", table: "projects", record: project });
assert.equal(outbox.length, 1); assert.equal(outbox[0].to, users.ben); assert.match(outbox[0].subject, /Match Score \d+/);
// doppelt ausgelöst → nichts Neues
await n.handleWebhook({ type: "INSERT", table: "projects", record: project });
assert.equal(outbox.length, 1);

// 2 Anfrage von Ben → Mail an Firma, Name maskiert
const i1 = { id: "i1", project_id: "p1", consultant_id: "ben", owner_id: "firma", initiator: "berater", status: "offen", project_title: project.title, company_name: "Muster GmbH", consultant_name: "Berater/in B. B.", message: "Zwei S/4-Einführungen", created_at: "2026-12-07T08:00:00Z" };
await n.handleWebhook({ type: "INSERT", table: "interests", record: i1 });
assert.equal(outbox.at(-1).to, users.firma); assert.match(outbox.at(-1).text, /Berater\/in B\. B\./); assert.ok(!outbox.at(-1).text.includes(users.ben));

// 3 Freigabe → beide, jeweils mit der Adresse der anderen Seite
const i1ok = { ...i1, status: "angenommen", consultant_name: "Ben Berater", consultant_email: users.ben, company_email: users.firma };
await n.handleWebhook({ type: "UPDATE", table: "interests", record: i1ok, old_record: i1 });
const last2 = outbox.slice(-2);
assert.deepEqual(last2.map((m) => m.to).sort(), [users.ben, users.firma].sort());
assert.ok(last2.find((m) => m.to === users.ben).text.includes(users.firma));
assert.ok(last2.find((m) => m.to === users.firma).text.includes(users.ben));

// 4 Einladung an Cem und Absage durch Cem → Mail an Firma
const i2 = { id: "i2", project_id: "p1", consultant_id: "cem", owner_id: "firma", initiator: "unternehmen", status: "offen", project_title: project.title, company_name: "Muster GmbH", consultant_name: "Cem C", created_at: "2026-12-07T08:30:00Z" };
await n.handleWebhook({ type: "INSERT", table: "interests", record: i2 });
assert.equal(outbox.at(-1).to, users.cem); assert.match(outbox.at(-1).subject, /Einladung/);
await n.handleWebhook({ type: "UPDATE", table: "interests", record: { ...i2, status: "abgelehnt" }, old_record: i2 });
assert.equal(outbox.at(-1).to, users.firma); assert.match(outbox.at(-1).subject, /abgelehnt/);
// Besetzt: Berater erfährt es sofort, nur einmal
const beforeClose = outbox.length;
await n.handleWebhook({ type: "UPDATE", table: "interests", record: { ...i2, status: "geschlossen" }, old_record: i2 });
await n.handleWebhook({ type: "UPDATE", table: "interests", record: { ...i2, status: "geschlossen" }, old_record: i2 });
assert.equal(outbox.length, beforeClose + 1); assert.match(outbox.at(-1).subject, /Projekt besetzt/); assert.equal(outbox.at(-1).to, users.cem);

// 5 Erinnerung am Vortag, dann Fristablauf – jeweils nur einmal
const i3 = { ...i2, id: "i3", consultant_id: "ben", initiator: "berater", consultant_name: "Ben Berater", created_at: "2026-12-07T08:00:00Z" };
open = [i3];
const due = V.deadline(i3.created_at);
clock = new Date(due - 20 * 36e5);
const before = outbox.length;
await n.runReminders(); await n.runReminders();
assert.equal(outbox.length, before + 1); assert.equal(outbox.at(-1).to, users.firma); assert.match(outbox.at(-1).subject, /Erinnerung/);
clock = new Date(+due + 36e5);
await n.runReminders(); await n.runReminders();
assert.equal(outbox.length, before + 2); assert.equal(outbox.at(-1).to, users.ben); assert.match(outbox.at(-1).subject, /Keine Antwort/);

// 5b Status "abgelaufen" aus der Datenbank: Mail nur, wenn der Tageslauf sie nicht schon geschickt hat
const n5 = outbox.length;
await n.handleWebhook({ type: "UPDATE", table: "interests", record: { ...i3, status: "abgelaufen" }, old_record: i3 });
assert.equal(outbox.length, n5, "keine doppelte Ablauf-Mail");
const i4 = { ...i3, id: "i4" };
await n.handleWebhook({ type: "UPDATE", table: "interests", record: { ...i4, status: "abgelaufen" }, old_record: i4 });
assert.equal(outbox.length, n5 + 1); assert.match(outbox.at(-1).subject, /Keine Antwort/);

// 6 HTML ist escaped, Links zeigen auf die App
const evil = { ...i1, id: "i9", consultant_name: "<script>x</script>", status: "offen" };
await n.handleWebhook({ type: "INSERT", table: "interests", record: evil });
assert.ok(!outbox.at(-1).html.includes("<script>x"));
assert.ok(outbox.at(-1).text.includes("https://vlori.example/app.html#/projekt/p1"));

console.log(`Alle Prüfungen bestanden · ${outbox.length} Mails:`);
for (const m of outbox) console.log(" →", m.to.padEnd(20), m.subject);
