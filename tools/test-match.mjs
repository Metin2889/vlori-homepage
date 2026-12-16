// Prüft die Rangliste für Unternehmen (V.rankForProject) und die Frist (V.deadline): node tools/test-match.mjs
import assert from "node:assert/strict";
import { V } from "../supabase/functions/_shared/vlori-core.js";

const project = { id: "p1", owner: "firma", title: "SAP MM", modules: ["MM"], role: "berater", rate_max: 1000, status: "offen" };
const mk = (id, extra = {}) => ({ id, role: "berater", name: "Vor Nach" + id, modules: ["MM"], roles: ["berater"], rate: 900, visible: true,
  about: "privat " + id, location: "Köln", festanstellung: true, notify_projects: true, ...extra });
const people = [
  ...Array.from({ length: 14 }, (_, i) => mk("c" + i)),
  mk("anon", { name: "Anna Anonym", anonymous: true }),
  mk("low", { modules: ["FI"], roles: ["entwickler"], rate: 2000 }),
  mk("firma", { name: "Firma selbst" }),
];

let out = V.rankForProject(project, people, [], "firma");
assert.equal(out.length, V.TOP_N, "höchstens zehn Treffer ohne Anfragen");
assert.ok(out.every((p) => p.score >= 50), "nur ab Score 50");
assert.ok(!out.some((p) => p.id === "firma"), "eigenes Konto nicht in der Liste");
assert.ok(!out.some((p) => p.id === "low"), "schwacher Treffer fehlt");
const allowed = ["id", "name", "headline", "modules", "roles", "releases", "skills", "rate", "available_from", "workload_max", "remote", "languages", "industries", "score", "reasons", "asked"];
for (const p of out) assert.deepEqual(Object.keys(p).filter((k) => !allowed.includes(k)), [], "keine weiteren Felder (about, Ort, Einstellungen)");

// Anonym: maskiert, nach Freigabe echter Name; Angefragte immer dabei, auch mit niedrigem Score
const ints = [
  { consultant_id: "anon", status: "offen" },
  { consultant_id: "low", status: "offen" },
];
out = V.rankForProject(project, people, ints, "firma");
assert.equal(out.find((p) => p.id === "anon").name, "Berater/in A. A.");
assert.ok(out.find((p) => p.id === "low"), "Angefragte erscheinen trotz niedrigem Score");
assert.equal(out.filter((p) => !p.asked).length, V.TOP_N);
out = V.rankForProject(project, people, [{ consultant_id: "anon", status: "angenommen" }], "firma");
assert.equal(out.find((p) => p.id === "anon").name, "Anna Anonym");

// Frist: fünf Werktage, Wochenende zählt nicht (gleiche Regel wie add_workdays in schema.sql)
assert.equal(V.fmtDate(V.deadline("2026-12-04T09:00:00Z")), "11.12.2026"); // Fr → Fr
assert.equal(V.fmtDate(V.deadline("2026-12-07T09:00:00Z")), "14.12.2026"); // Mo → Mo
console.log("Rangliste und Frist: alle Prüfungen bestanden");
