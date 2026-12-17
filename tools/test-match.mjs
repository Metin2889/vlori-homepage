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

// ---------- Matching-Regeln (Teamvorschläge P5) ----------
const proj = (x) => ({ modules: ["FI", "CO"], role: "berater", release: "s4", rate_max: 1000, ...x });
const full = (x) => ({ modules: ["FI", "CO"], roles: ["berater"], releases: ["s4"], rate: 950, languages: ["de"], ...x });
const sc = (pr, pj) => V.match(pr, pj).score;
// Erkennung
const cv = V.parseCv("SAP FICO Berater, S4 HANA, Tagessatz 1.050,- EUR");
assert.deepEqual(cv.modules, ["FI", "CO"], "FICO = FI und CO");
assert.deepEqual(cv.releases, ["s4"], "S4 HANA mit Leerzeichen");
assert.equal(cv.rate, 1050, "Betrag mit ,-");
assert.deepEqual(V.parseCv("Müller GmbH & Co. KG, Termin 3 pm, auf Basis von Erfahrung, MM").modules, ["MM"], "keine Fehltreffer CO, PM, BASIS");
assert.deepEqual(V.parseCv("Business Warehouse").modules, ["BW"], "Business Warehouse ist BW, nicht EWM");
assert.deepEqual(V.parseCv("EWM Berater, keine S/4-Erfahrung, kein ECC").releases, [], "Verneinung wird beachtet");
const pj = V.parseProject("ABAP Entwickler (m/w/d)\nProjektleitung erfolgt durch den Kunden\nStart 3.2027, Stundensatz bis 120 €/h, Englisch von Vorteil\nEinsatz: Ludwigshafen");
assert.equal(pj.title, "ABAP Entwickler"); assert.equal(pj.role, "entwickler"); assert.equal(pj.start, "2027-03-01");
assert.equal(pj.rate_max, 960); assert.equal(pj.rate_hourly, 120); assert.notEqual(pj.language, "en", "Englisch von Vorteil ist keine Projektsprache"); assert.equal(pj.location, "Ludwigshafen");
// Rechnung
assert.ok(sc(full({ modules: ["MM"] }), proj()) < 50, "ohne passendes Modul unter 50");
assert.ok(sc({ modules: ["ABAP"] }, { modules: ["MM"] }) <= 45, "Deckel 45 ohne Modul-Treffer");
assert.ok(sc(full({ rate: 1300 }), proj()) >= sc(full({ rate: null }), proj()), "Ehrlich über Budget nicht schlechter als Schweigen");
assert.ok(sc(full({ industries: ["Handel"] }), proj({ industry: "Chemie und Pharma" })) === sc(full(), proj({ industry: "Chemie und Pharma" })), "falsche Branche = keine Angabe");
assert.ok(sc(full({ languages: ["de"] }), proj({ language: "en" })) < 50 && sc(full({ languages: ["de", "en"] }), proj({ language: "en" })) > 80, "Pflichtsprache");
assert.ok(sc(full({ modules: ["WM"] }), proj({ modules: ["EWM"] })) < sc(full({ modules: ["EWM"] }), proj({ modules: ["EWM"] })), "WM zählt bei EWM nur halb");
assert.ok(sc(full({ roles: ["entwickler", "berater"] }), proj()) < sc(full(), proj()), "Hauptrolle zählt mehr als Nebenrolle");
assert.equal(V.match({ skills: "Pricing, Chargenverwaltung, Core Data Services" }, { skills: "Preisfindung, Chargen, CDS" }).reasons[0].ok, true, "Fachbegriffe zweisprachig");
// Verfügbarkeit: altes, unbestätigtes Datum zählt wie keine Angabe
const old = new Date(Date.now() - 200 * 864e5).toISOString().slice(0, 10);
const pjS = proj({ start: new Date().toISOString().slice(0, 10) });
assert.ok(sc(full({ available_from: old, updated_at: old }), pjS) < sc(full({ available_from: old, availability_confirmed_at: new Date().toISOString() }), pjS), "unbestätigte alte Verfügbarkeit zählt weniger");
// Antwortverhalten: nur Stufen, erst ab fünf
const mkI = (st, h) => ({ initiator: "berater", status: st, created_at: new Date(Date.now() - 10 * 864e5).toISOString(), answered_at: h != null ? new Date(Date.now() - 10 * 864e5 + h * 3600e3).toISOString() : null });
assert.equal(V.responseStats([mkI("angenommen", 5), mkI("abgelehnt", 5)]).tier, "neu");
const rs = V.responseStats([mkI("angenommen", 5), mkI("abgelehnt", 10), mkI("angenommen", 20), mkI("abgelehnt", 30), mkI("angenommen", 6), mkI("abgelaufen")]);
assert.equal(rs.tier, "hoch"); assert.equal(rs.fast, true); assert.deepEqual(Object.keys(rs).sort(), ["fast", "tier"], "keine exakte Anzahl");
assert.equal(V.responseStats([mkI("geschlossen"), mkI("geschlossen"), mkI("geschlossen"), mkI("geschlossen"), mkI("geschlossen")]).tier, "neu", "Besetzen schönt die Quote nicht");

// ---------- Sicherheitsteam: Anonymität und Datenlecks über die Rangliste ----------
const anonP = mk("an", { name: "Maria Musterfrau", anonymous: true, headline: "Maria Musterfrau – SAP MM", about: "Kunde Trimet, wohnt in Hürth", skills: "IDoc, linkedin.com/in/maria-musterfrau", rate: 950, available_from: "2027-03-17" });
const probe = { ...project, skills: "Musterfrau, Trimet, Hürth, linkedin" };
let leak = V.rankForProject(probe, [anonP], [], "firma")[0];
assert.ok(!JSON.stringify(leak).match(/Musterfrau|Maria|Trimet|Hürth|linkedin/i), "S4-1/S2-3: kein Name, kein 'Über Sie', kein Link über Gründe oder Felder");
assert.equal(leak.rate, 1000); assert.equal(leak.available_from, "2027-03-01");
leak = V.rankForProject(probe, [anonP], [{ consultant_id: "an", status: "angenommen" }], "firma")[0];
assert.equal(leak.name, "Maria Musterfrau", "nach Freigabe echter Name");
// Namensentfernung: Schreibvarianten
for (const [t, n] of [["Jörg Öztürk – SAP FI", "Jörg Öztürk"], ["joerg.oeztuerk@firma.de", "Jörg Öztürk"], ["elifkaya SAP SD", "Elif Kaya"], ["BeckerSAP Consulting", "Anna Becker"], ["www.mueller-sap.de", "Max Müller"]])
  assert.ok(!/oeztuerk|öztürk|kaya|becker|mueller|müller/i.test(V.withoutName(t, n)), "withoutName: " + t);
assert.equal(V.withoutName("SAP MM mit Maximum Erfahrung", "Max Müller"), "SAP MM mit Maximum Erfahrung", "kurze Namen nur als ganzes Wort");
// Viele Fachbegriffe kosten keine Rechenzeit (höchstens 30 werden verglichen)
const many = Array.from({ length: 2000 }, (_, i) => mk("m" + i, { skills: "IDoc, Chargen, Rollout" }));
const t0 = Date.now();
V.rankForProject({ ...project, skills: Array.from({ length: 3000 }, (_, i) => "Begriff" + i).join(", ") }, many, [], "firma");
assert.ok(Date.now() - t0 < 1500, "2.000 Profile × 3.000 Begriffe bleiben schnell (" + (Date.now() - t0) + " ms)");
console.log("Rangliste, Frist und Matching-Regeln: alle Prüfungen bestanden");
