// Automatisch erzeugt aus startseite/vlori.js – nicht von Hand ändern.
// Neu erzeugen mit: node tools/sync-core.mjs
// Browser-Namen werden hier abgeschirmt; gebraucht werden nur Match Score, Fristen und Formatierung.
const window = {};
const document = undefined;
const localStorage = undefined;
const location = undefined;
/* vlori – gemeinsame Basis für registrieren.html und app.html.
 *
 * ===== Einrichtung =====
 * 1. Kostenloses Projekt bei supabase.com anlegen.
 * 2. supabase/schema.sql im SQL-Editor ausführen (Tabellen + Zugriffsregeln).
 * 3. Project URL und "anon public" Key unten eintragen (beide sind öffentlich).
 * 4. Unter Authentication > Providers Google, Apple und Azure (Microsoft) aktivieren,
 *    unter URL Configuration die Adresse dieser Seite als Redirect URL erlauben.
 * Solange die Felder leer sind, läuft alles im Testmodus: Konten und Daten bleiben
 * nur in diesem Browser (localStorage). Social-Login ist im Testmodus nicht möglich.
 */
window.VLORI_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  // Optional: Cloudflare Turnstile gegen Bots bei Registrierung und Anmeldung.
  // Site Key hier, Secret Key in Supabase unter Authentication > Attack Protection.
  turnstileSiteKey: ""
};

(function () {
  "use strict";
  var cfg = window.VLORI_CONFIG;
  var V = (window.V = {});
  V.live = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  V.config = cfg;

  /* ---------------- Hilfen ---------------- */
  V.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  V.uid = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  };
  V.store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  V.fmtDate = function (d) {
    if (!d) return "";
    var x = new Date(d);
    return isNaN(x) ? "" : x.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
  };
  V.fmtEuro = function (n) { return n ? Number(n).toLocaleString("de-DE") + " €" : ""; };

  /* SAP-Module: feste Liste, damit Matching sauber vergleichen kann. */
  V.MODULES = [
    ["MM", "MM Materialwirtschaft"], ["SD", "SD Vertrieb"], ["PP", "PP Produktion"], ["QM", "QM Qualität"],
    ["PM", "PM Instandhaltung"], ["EWM", "EWM Extended Warehouse"], ["WM", "WM Lagerverwaltung (klassisch)"], ["TM", "TM Transport"], ["LE", "LE Logistics Execution"],
    ["FI", "FI Finanzwesen"], ["CO", "CO Controlling"], ["TR", "TR Treasury"], ["PS", "PS Projektsystem"],
    ["HCM", "HCM / SuccessFactors"], ["BW", "BW / BW/4HANA"], ["SAC", "Analytics Cloud"], ["ABAP", "ABAP"],
    ["FIORI", "Fiori / UI5"], ["BTP", "BTP / CAP"], ["BASIS", "Basis"], ["GRC", "Security / GRC"],
    ["ARIBA", "Ariba"], ["IBP", "IBP / APO"], ["MDG", "MDG"], ["CS", "CS / FSM Service"], ["ISU", "IS-U"], ["RETAIL", "Retail"]
  ];
  V.moduleName = function (k) {
    for (var i = 0; i < V.MODULES.length; i++) if (V.MODULES[i][0] === k) return V.MODULES[i][1];
    return k;
  };
  V.REMOTE = { remote: "Remote", hybrid: "Hybrid", vor_ort: "Vor Ort" };

  /* Weitere Auswahllisten für das feinere Matching. */
  V.ROLES = { berater: "Berater/in", entwickler: "Entwickler/in", architekt: "Lösungsarchitekt/in", projektleitung: "Projektleitung", support: "Support und Key-User-Betreuung" };
  V.RELEASES = { s4: "S/4HANA", cloud: "S/4HANA Cloud", ecc: "ECC", migration: "Migration ECC zu S/4HANA" };
  V.LANGS = { de: "Deutsch", en: "Englisch", fr: "Französisch", es: "Spanisch", it: "Italienisch", nl: "Niederländisch", pl: "Polnisch", tr: "Türkisch" };
  V.INDUSTRIES = ["Automobil", "Chemie und Pharma", "Energie", "Handel", "Lebensmittel", "Logistik", "Maschinenbau", "Metall und Stahl", "Öffentlicher Sektor", "Konsumgüter"];
  V.CLIENT = { endkunde: "Endkunde direkt", agentur: "Personaldienstleister / Agentur", beratung: "SAP-Beratungshaus" };

  /* ---------------- Match Score ----------------
   * Nachvollziehbar und deterministisch, Gewichte laut Konzept:
   * Module 30, Rolle 15, Release 10, Fachbegriffe 10, Tagessatz 10, Verfügbarkeit 10,
   * Arbeitsmodell 5, Sprache 5, Branche 5.
   * Fehlende Angaben: Fehlt sie im Projekt, gibt es 60 % der Punkte (das Projekt stellt keine
   * Anforderung). Fehlt sie im Profil, nur 30 %: Schweigen soll nie mehr bringen als eine
   * ehrliche Angabe, die knapp nicht passt. Ohne passendes Modul höchstens 45 Punkte,
   * ohne geforderte Projektsprache (außer Deutsch) höchstens 49. */
  // Fachbegriffe zweisprachig auf eine Form bringen
  var SKILL_SYN = [
    [/\bpricing\b/g, "preisfindung"], [/\bbilling\b/g, "fakturierung"], [/core data services/g, "cds"],
    [/restful application programming( model)?/g, "rap"], [/\bbatch(es| management)?\b/g, "chargen"], [/chargenverwaltung|chargenfindung/g, "chargen"],
    [/\bs\/?4 ?hana\b|\bs4\b/g, "s/4hana"], [/\bcredit management\b/g, "kreditmanagement"], [/\bvariant configuration\b/g, "variantenkonfiguration"],
    [/\bdata migration\b/g, "datenmigration"], [/\btest management\b/g, "testmanagement"]
  ];
  function words(s) {
    var t = String(s || "").toLowerCase();
    SKILL_SYN.forEach(function (x) { t = t.replace(x[0], x[1]); });
    return t.split(/[^a-z0-9äöüß/+#.-]+/).filter(function (w) { return w.length > 1; });
  }
  V.match = function (profile, project) {
    var reasons = [], score = 0, cap = 100;
    // Fehlende Angabe: im Projekt 60 %, im Profil 30 % der Punkte
    // Fehlt die Angabe nur im Profil, sagt eine Begründung, was sich ergänzen lässt (field = Profilfeld)
    function unknown(w, projectHasIt, label, field) {
      score += (projectHasIt ? 0.3 : 0.6) * w;
      if (projectHasIt && label) reasons.push({ ok: "unknown", t: label + " fehlt im Profil (" + String(Math.round(3 * w) / 10).replace(".", ",") + " von " + w + " Punkten)", field: field });
    }
    // Module (30); klassisches WM zählt bei EWM-Projekten halb
    var pm = project.modules || [], cm = profile.modules || [];
    if (pm.length && cm.length) {
      var hit = pm.filter(function (m) { return cm.indexOf(m) >= 0; });
      var half = pm.filter(function (m) { return m === "EWM" && hit.indexOf(m) < 0 && cm.indexOf("WM") >= 0; });
      score += 30 * (hit.length + 0.5 * half.length) / pm.length;
      var miss = pm.filter(function (m) { return hit.indexOf(m) < 0 && half.indexOf(m) < 0; });
      if (hit.length === pm.length) reasons.push({ ok: true, t: "Alle geforderten Module: " + pm.join(", ") });
      else if (hit.length || half.length) reasons.push({ ok: "part", t: (hit.length ? "Module " + hit.join(", ") + " passen" : "") + (half.length ? (hit.length ? "; " : "") + "WM-Erfahrung, EWM nicht angegeben" : "") + (miss.length ? ", es fehlt " + miss.join(", ") : "") });
      else { reasons.push({ ok: false, t: "Keines der Module " + pm.join(", ") + " im Profil" }); cap = 45; }
    } else if (pm.length) { reasons.push({ ok: false, t: "Keine Module im Profil" }); cap = 45; }
    else unknown(30);
    // Rolle (15): Hauptrolle (erste) volle Punkte, weitere Rollen 10
    var cro = profile.roles || [];
    if (project.role && cro.length) {
      var ri = cro.indexOf(project.role);
      if (ri === 0) { score += 15; reasons.push({ ok: true, t: "Rolle passt: " + V.ROLES[project.role] }); }
      else if (ri > 0) { score += 10; reasons.push({ ok: "part", t: V.ROLES[project.role] + " ist eine weitere Rolle im Profil" }); }
      else reasons.push({ ok: false, t: "Gesucht ist " + V.ROLES[project.role] });
    } else unknown(15, !!project.role, "Rolle", "f-role1");
    // Release (10)
    var crel = profile.releases || [];
    if (project.release && crel.length) {
      if (crel.indexOf(project.release) >= 0) { score += 10; reasons.push({ ok: true, t: "Erfahrung mit " + V.RELEASES[project.release] }); }
      else if (project.release === "migration" && crel.indexOf("s4") >= 0 && crel.indexOf("ecc") >= 0) { score += 7; reasons.push({ ok: "part", t: "S/4HANA und ECC, Migration nicht angegeben" }); }
      else if ((project.release === "s4" && crel.indexOf("cloud") >= 0) || (project.release === "cloud" && crel.indexOf("s4") >= 0)) { score += 6; reasons.push({ ok: "part", t: "Verwandtes Release: " + crel.map(function (r) { return V.RELEASES[r]; }).join(", ") }); }
      else reasons.push({ ok: false, t: "Keine Erfahrung mit " + V.RELEASES[project.release] + " angegeben" });
    } else unknown(10, !!project.release, "Release", "f-rels");
    // Fachbegriffe (10) – so angezeigt, wie das Unternehmen sie geschrieben hat
    var need = String(project.skills || "").split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 30);
    if (need.length) {
      // Nur Felder, die Unternehmen ohnehin sehen dürfen ("Über Sie" bleibt privat und fließt nicht ein)
      var have = " " + words((profile.skills || "") + " " + (profile.headline || "")).join(" ") + " ";
      // Längere Begriffe zählen auch als Wortanfang ("Chargen" in "Chargenverwaltung")
      var got = need.filter(function (t) { return words(t).every(function (w) { return have.indexOf(" " + w + " ") >= 0 || (w.length >= 6 && have.indexOf(" " + w) >= 0); }); });
      score += 10 * got.length / need.length;
      if (got.length) reasons.push({ ok: got.length === need.length ? true : "part", t: "Erfahrung mit " + got.slice(0, 4).join(", ") });
      else reasons.push({ ok: false, t: "Keiner der gesuchten Fachbegriffe im Profil" });
    } else unknown(10, false);
    // Tagessatz (10)
    if (project.rate_max && profile.rate) {
      if (profile.rate <= project.rate_max) { score += 10; reasons.push({ ok: true, t: "Tagessatz " + V.fmtEuro(profile.rate) + " im Budget" }); }
      else if (profile.rate <= project.rate_max * 1.1) { score += 5; reasons.push({ ok: "part", t: "Tagessatz knapp über Budget (" + V.fmtEuro(project.rate_max) + ")" }); }
      else { score += 3; reasons.push({ ok: false, t: "Tagessatz über Budget (" + V.fmtEuro(project.rate_max) + ")" }); }
    } else unknown(10, !!project.rate_max, "Tagessatz", "f-rate");
    // Verfügbarkeit und Auslastung (10). Ein altes Datum, das seit 45 Tagen niemand bestätigt hat, zählt wie keine Angabe.
    var conf = profile.availability_confirmed_at || profile.updated_at;
    var staleAvail = profile.available_from && (Date.now() - new Date(profile.available_from)) / 864e5 > 60 && (!conf || (Date.now() - new Date(conf)) / 864e5 > 45);
    if (project.start && staleAvail) {
      score += 0.3 * 10; reasons.push({ ok: "unknown", t: "Verfügbarkeit seit über 45 Tagen nicht bestätigt (3 von 10 Punkten)", field: "f-avail" });
    } else if (project.start && profile.available_from) {
      var gap = (new Date(profile.available_from) - new Date(project.start)) / 864e5, part = 0;
      if (gap <= 0) { part = 7; reasons.push({ ok: true, t: "Verfügbar zum Start am " + V.fmtDate(project.start) }); }
      else if (gap <= 21) { part = 4; reasons.push({ ok: "part", t: "Verfügbar " + Math.round(gap) + " Tage nach Projektstart" }); }
      else reasons.push({ ok: false, t: "Erst ab " + V.fmtDate(profile.available_from) + " verfügbar" });
      if (project.workload && profile.workload_max) {
        if (profile.workload_max >= project.workload) part += 3;
        else reasons.push({ ok: "part", t: "Auslastung " + project.workload + " % gesucht, möglich sind " + profile.workload_max + " %" });
      } else part += 1.8;
      score += part;
    } else unknown(10, !!project.start, "Verfügbarkeit", "f-avail");
    // Arbeitsmodell (5)
    var pr = project.remote, cr = profile.remote;
    if (pr && cr) {
      if (pr === cr || (pr === "remote" && cr !== "vor_ort") || (cr === "hybrid" && pr !== "remote")) { score += 5; reasons.push({ ok: true, t: "Arbeitsmodell passt (" + V.REMOTE[pr] + ")" }); }
      else reasons.push({ ok: false, t: "Arbeitsmodell weicht ab (" + V.REMOTE[pr] + " gesucht)" });
    } else unknown(5, !!pr, "Arbeitsmodell", "f-remote");
    // Sprache (5)
    // Andere Projektsprache als Deutsch ist Pflicht; Deutsch setzen wir voraus
    var cl = profile.languages || [];
    if (project.language && project.language !== "de" && cl.indexOf(project.language) < 0) {
      unknown(5, true); cap = Math.min(cap, 49);
      reasons.push({ ok: false, t: "Pflicht: Projektsprache " + V.LANGS[project.language] + " nicht im Profil" });
    } else if (project.language && cl.length) {
      if (cl.indexOf(project.language) >= 0) { score += 5; if (project.language !== "de") reasons.push({ ok: true, t: "Projektsprache " + V.LANGS[project.language] }); }
      else unknown(5, true);
    } else unknown(5, !!project.language);
    // Branche (5) – Bonus, nie ein Ausschluss: falsche Branche zählt wie keine Angabe
    var ci = profile.industries || [];
    if (project.industry && ci.length && ci.indexOf(project.industry) >= 0) { score += 5; reasons.push({ ok: true, t: "Branchenerfahrung " + project.industry }); }
    else unknown(5, !!project.industry);
    return { score: Math.min(cap, 100, Math.round(score)), reasons: reasons };
  };

  /* Antwortverhalten eines Unternehmens (gleiche Regel wie response_stats in schema.sql):
   * nur Stufen, erst ab fünf entschiedenen Anfragen der letzten 180 Tage. */
  V.responseStats = function (list) {
    var since = Date.now() - 180 * 864e5;
    // "geschlossen" (Projekt besetzt) zählt weder für noch gegen das Unternehmen
    var x = (list || []).filter(function (i) { var st = V.effectiveStatus(i); return i.initiator === "berater" && new Date(i.created_at) > since && st !== "offen" && st !== "geschlossen"; });
    if (x.length < 5) return { tier: "neu" };
    var answered = x.filter(function (i) { return ["angenommen", "abgelehnt"].indexOf(i.status) >= 0; });
    var share = answered.length / x.length;
    var times = answered.filter(function (i) { return i.answered_at; }).map(function (i) { return new Date(i.answered_at) - new Date(i.created_at); }).sort(function (a, b) { return a - b; });
    var med = times.length ? times[Math.floor((times.length - 1) / 2)] : null;
    return { tier: share >= 0.8 ? "hoch" : share >= 0.5 ? "mittel" : "niedrig", fast: med != null && med <= 2 * 864e5 };
  };

  /* Antwortfrist: fünf Werktage ab Anfrage (Vorschlag aus dem Konzept). */
  V.DEADLINE_DAYS = 5;
  V.deadline = function (iso) {
    var d = new Date(iso), n = 0;
    while (n < V.DEADLINE_DAYS) { d.setDate(d.getDate() + 1); var wd = d.getDay(); if (wd !== 0 && wd !== 6) n++; }
    return d;
  };
  // Offene Anfragen nach Fristablauf gelten als "abgelaufen" (nur Anzeige, nichts wird gelöscht).
  V.effectiveStatus = function (i) {
    if (i.status === "offen" && V.deadline(i.created_at) < new Date()) return "abgelaufen";
    return i.status;
  };
  // Anonymes Profil: Name erst nach Freigabe.
  V.publicName = function (p, revealed) {
    if (!p) return "";
    if (revealed || !p.anonymous) return p.name;
    var parts = String(p.name || "").trim().split(/\s+/);
    return "Berater/in " + parts.map(function (x) { return (x[0] || "").toUpperCase() + "."; }).join(" ");
  };
  /* Rangliste für ein Projekt (läuft im Testmodus im Browser, im Live-Betrieb in der
   * Edge Function "match"): die besten zehn passenden Berater ab Score 50 plus alle, die
   * schon angefragt oder eingeladen wurden. Herausgegeben wird nur, was die Ansicht braucht;
   * anonyme Profile tragen bis zur Freigabe nur Initialen. */
  V.TOP_N = 10;
  // Anonyme Profile: den eigenen Namen aus der Überschrift entfernen ("Maria Musterfrau – SAP MM" → "SAP MM")
  // Anonyme Profile: Namen, E-Mail-Adressen und Links aus Freitext entfernen.
  // Auch Umschrift (ä → ae), zusammengeschriebene Namen und Namen innerhalb von Wörtern (ab 4 Zeichen).
  function translit(s) { return String(s || "").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss"); }
  function withoutName(text, name) {
    var t = String(text || "").replace(/\S+@\S+/g, " ").replace(/\b(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|de|net|org|io|ch|at)\/\S*/gi, " ");
    var parts = [];
    String(name || "").split(/[\s-]+/).filter(function (w) { return w.length >= 2; }).forEach(function (w) { parts.push(w, translit(w)); });
    parts.filter(function (w, i, a) { return a.indexOf(w) === i; }).forEach(function (w) {
      var q = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      t = t.replace(new RegExp(w.length >= 4 ? q : "(^|[^\\wÄÖÜäöüß])" + q + "(?![\\wÄÖÜäöüß])", "gi"), w.length >= 4 ? "" : "$1");
    });
    return t.replace(/\s+([,.;:])/g, "$1").replace(/^[\s,–—:|.-]+|[\s,–—:|-]+$/g, "").replace(/\s{2,}/g, " ");
  }
  V.withoutName = withoutName;
  // Was ein Unternehmen vor der Freigabe über eine anonyme Person sieht und worauf der Score rechnet:
  // Freitext ohne Namen, Tagessatz auf 100 € gerundet, Verfügbarkeit als Monat, nie "Über Sie".
  function safeView(c, revealed) {
    var x = Object.assign({}, c, { about: null });
    if (c.anonymous && !revealed) {
      x.headline = withoutName(c.headline, c.name); x.skills = withoutName(c.skills, c.name);
      if (c.rate) x.rate = Math.round(c.rate / 100) * 100;
      if (c.available_from) x.available_from = String(c.available_from).slice(0, 7) + "-01";
    }
    return x;
  }
  V.rankForProject = function (project, consultants, interests, viewerId) {
    var byConsultant = {};
    (interests || []).forEach(function (i) { byConsultant[i.consultant_id] = i; });
    function pub(c, m) {
      var i = byConsultant[c.id];
      return {
        id: c.id, name: V.publicName(c, !!(i && i.status === "angenommen")), headline: c.headline || "",
        modules: c.modules || [], roles: c.roles || [], releases: c.releases || [], skills: c.skills || "",
        rate: c.rate || null, available_from: c.available_from || null, workload_max: c.workload_max || null,
        remote: c.remote || null, languages: c.languages || [], industries: c.industries || [],
        score: m.score, reasons: m.reasons, asked: !!i
      };
    }
    var scored = (consultants || []).filter(function (c) { return c.id !== viewerId; })
      .map(function (c) { var i = byConsultant[c.id], v = safeView(c, !!(i && i.status === "angenommen")); return { c: v, m: V.match(v, project), orig: c }; });
    var asked = scored.filter(function (x) { return byConsultant[x.c.id]; });
    var top = scored.filter(function (x) { return !byConsultant[x.c.id] && x.m.score >= 50; })
      .sort(function (a, b) { return b.m.score - a.m.score; }).slice(0, V.TOP_N);
    return asked.concat(top).map(function (x) { return pub(Object.assign({}, x.c, { name: x.orig.name }), x.m); });
  };


  /* ---------------- Erkennung aus Text (ohne KI, läuft im Browser) ----------------
   * Erkennt aus einer eingefügten Ausschreibung oder einem Lebenslauf die Felder.
   * Alles Erkannte wird angezeigt und muss bestätigt werden. */
  // Je Modul: Kürzel (nur Großbuchstaben, sonst wird aus "3 pm" PM) und Begriffe (beliebige Schreibung)
  var MOD_PATTERNS = {
    MM: [/\bMM\b/, /materialwirtschaft|einkauf|procurement|purchas/i], SD: [/\bSD\b|\bO2C\b/, /vertrieb|order[- ]to[- ]cash|sales and distribution/i],
    PP: [/\bPP\b/, /produktionsplanung|production planning|fertigung/i], QM: [/\bQM\b/, /qualitätsmanagement|quality management/i],
    PM: [/\bPM\b(?!O)|\bEAM\b/, /instandhaltung|plant maintenance/i], EWM: [/\bEWM\b/, /extended warehouse/i],
    WM: [/\b(?:LE-)?WM\b/, /lagerverwaltung|warehouse management(?! \(?EWM)/i], TM: [/\bTM\b/, /transportmanagement|transportation management/i],
    LE: [/\bLE\b/, /logistics execution|versandabwicklung/i], FI: [/\bFI\b/, /finanzbuchhaltung|financial accounting/i],
    CO: [/\bCO\b/, /controlling/i], TR: [/\bTR\b/, /treasury/i], PS: [/\bPS\b/, /projektsystem/i],
    HCM: [/\bHCM\b|\bHR\b/, /successfactors/i], BW: [/\bBW\b/, /bw\/4|business warehouse/i], SAC: [/\bSAC\b/, /analytics cloud/i],
    ABAP: [/\bABAP\b|\bRAP\b/, null], FIORI: [/\bUI5\b/, /fiori/i], BTP: [/\bBTP\b|\bCAP\b/, /business technology platform/i],
    BASIS: [/\bSAP[- ]Basis\b|\bBasis(?:administration|betreuung|-Administration|-Berater|-Betreuung)/i, /netweaver admin/i],
    GRC: [/\bGRC\b/, /berechtigung|authori[sz]ation/i], ARIBA: [null, /ariba/i], IBP: [/\bIBP\b|\bAPO\b/, null],
    MDG: [/\bMDG\b/, /master data governance/i], CS: [/\bCS\b|\bFSM\b/, /field service|kundenservice/i], ISU: [/IS-U\b/, /utilities/i], RETAIL: [/IS-Retail/, /\bretail\b/i]
  };
  var SKILL_WORDS = ["IDoc", "EDI", "Chargen", "Rollout", "Migration", "Fiori", "ABAP", "Customizing", "Workflow", "Variantenkonfiguration",
    "Kanban", "MRP", "Preisfindung", "Intercompany", "Konsignation", "Streckengeschäft", "Kreditmanagement", "Output Management", "BRF+", "CDS", "OData",
    "Cutover", "Hypercare", "Datenmigration", "Testmanagement", "Prozessberatung", "Batch", "Handling Units", "Yard", "Cross-Docking", "Fakturierung",
    "Universal Journal", "ACDOCA", "CO-PA", "Anlagenbuchhaltung", "Business Partner", "CVI", "Wave Management", "MFS", "RAP", "Clean ABAP", "ABAP Cloud",
    "Pricing", "Billing", "Credit Management", "Core Data Services"];
  function findSkills(t) { return SKILL_WORDS.filter(function (w) { return new RegExp("(^|[^a-z])" + w.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&") + (w.length >= 6 ? "" : "([^a-z]|$)"), "i").test(t); }); }
  // Firmenzusätze ("GmbH & Co. KG" ist kein CO) und Aliase ("FICO" = FI und CO) vorab
  function findModules(t) {
    t = String(t).replace(/&\s*Co\.?\s*(KG|KGaA|OHG)\b|\bCo\.\s*(KG|KGaA)\b/g, " ").replace(/business warehouse/gi, " BW ");
    var alias = /\bFI\s*[\/-]?\s*CO\b|\bFICO\b/i.test(t) ? ["FI", "CO"] : [];
    return Object.keys(MOD_PATTERNS).filter(function (k) {
      var p = MOD_PATTERNS[k];
      return alias.indexOf(k) >= 0 || (p[0] && p[0].test(t)) || (p[1] && p[1].test(t));
    });
  }
  // Verneinte Releases ("keine S/4-Erfahrung", "ohne ECC") vor der Erkennung entfernen
  function dropNegated(t) { return String(t).replace(/\b(kein|keine|keiner|keinerlei|ohne|no|not)\b[^.,;\n]{0,20}?(S\/?4\s*HANA|S\/4|S4|ECC|R\/3)/gi, " "); }
  var MONTHS = { jan: 1, januar: 1, feb: 2, februar: 2, "mär": 3, maerz: 3, "märz": 3, mar: 3, apr: 4, april: 4, mai: 5, jun: 6, juni: 6, jul: 7, juli: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, nov: 11, november: 11, dez: 12, dezember: 12 };
  function iso(y, m, d) { return y + "-" + ("0" + m).slice(-2) + "-" + ("0" + (d || 1)).slice(-2); }
  function findDate(t) {
    var m = t.match(/(?:start|beginn|ab|verfügbar ab|available from)[^0-9a-zä]{0,12}(\d{1,2})\.(\d{1,2})\.(\d{2,4})/i);
    if (m) { var y = Number(m[3]); if (y < 100) y += 2000; return iso(y, Number(m[2]), Number(m[1])); }
    // Ohne Jahr ("Start 01.03."): nächstes Vorkommen dieses Datums
    m = t.match(/(?:start|beginn|ab|verfügbar ab)[^0-9a-zä]{0,12}(\d{1,2})\.(\d{1,2})\.(?!\d)/i);
    if (m) { var n0 = new Date(), y0 = n0.getFullYear(), cand = new Date(y0, Number(m[2]) - 1, Number(m[1])); if (cand < new Date(y0, n0.getMonth(), n0.getDate())) y0 += 1; return iso(y0, Number(m[2]), Number(m[1])); }
    m = t.match(/(?:start|beginn|ab|verfügbar ab)[^0-9a-zä]{0,12}(\d{1,2})[\/.](\d{4})\b/i);
    if (m) return iso(Number(m[2]), Number(m[1]), 1);
    m = t.match(/(?:start|beginn|ab|verfügbar ab)[^a-zä]{0,6}([a-zä]{3,9})\.?\s+(\d{4})/i);
    if (m && MONTHS[m[1].toLowerCase()]) return iso(Number(m[2]), MONTHS[m[1].toLowerCase()], 1);
    if (/ab sofort|asap|schnellstmöglich|immediately/i.test(t)) return new Date().toISOString().slice(0, 10);
    return null;
  }
  function findRemote(t) {
    var rem = (t.match(/(\d{1,3})\s*%\s*remote/i) || [])[1];
    if (rem) { rem = Number(rem); return rem >= 90 ? "remote" : rem <= 10 ? "vor_ort" : "hybrid"; }
    if (/100\s*%\s*vor[- ]ort|ausschließlich vor ort|on[- ]site only/i.test(t)) return "vor_ort";
    if (/hybrid|teilweise remote|remote.{0,20}vor[- ]ort|vor[- ]ort.{0,20}remote/i.test(t)) return "hybrid";
    if (/full[- ]?remote|100\s*%\s*remote|komplett remote|vollständig remote|nur remote/i.test(t)) return "remote";
    if (/\bremote\b/i.test(t)) return "remote"; // "… vor Ort …" ist oben schon als hybrid erkannt
    if (/vor[- ]ort|onsite|on-site/i.test(t)) return "vor_ort";
    return null;
  }
  function findRelease(t) {
    t = dropNegated(t);
    if (/migration|conversion|brownfield|umstieg|transformation/i.test(t) && /ECC|R\/3/i.test(t)) return "migration";
    if (/S\/4\s*HANA\s*Cloud|public cloud|ABAP Environment|Steampunk/i.test(t)) return "cloud";
    if (/S\/4|S\/?4\s*HANA/i.test(t)) return "s4";
    if (/\bECC\b|R\/3/i.test(t)) return "ecc";
    return null;
  }
  function findRole(t) {
    // "Projektleitung erfolgt durch den Kunden" beschreibt nicht die gesuchte Rolle
    t = String(t).replace(/projektleitung\s+(erfolgt|liegt|übernimmt|stellt|durch|beim|seitens|ist)[^.\n]*/gi, " ");
    if (/projektleit|project manager|\bPMO\b|teilprojektleit/i.test(t)) return "projektleitung";
    if (/architekt|architect|solution design/i.test(t)) return "architekt";
    if (/entwickler|developer|\bABAP\b.{0,20}(entwickl|develop)|programmier/i.test(t)) return "entwickler";
    if (/support|key[- ]?user|anwenderbetreuung|\bAMS\b|application management/i.test(t)) return "support";
    if (/berater|consultant|beratung/i.test(t)) return "berater";
    return null;
  }
  function findLangs(t) {
    var out = [];
    if (/deutsch|german/i.test(t)) out.push("de");
    if (/englisch|english/i.test(t)) out.push("en");
    if (/französisch|french/i.test(t)) out.push("fr");
    if (/spanisch|spanish/i.test(t)) out.push("es");
    if (/italienisch|italian/i.test(t)) out.push("it");
    if (/niederländisch|dutch/i.test(t)) out.push("nl");
    if (/polnisch|polish/i.test(t)) out.push("pl");
    if (/türkisch|turkish/i.test(t)) out.push("tr");
    return out;
  }
  function findIndustries(t) {
    var map = { "Automobil": /automobil|automotive|oem|zuliefer/i, "Chemie und Pharma": /chemie|chemical|pharma/i, "Energie": /energie|energy|utilities|stadtwerk/i,
      "Handel": /handel|retail|großhandel|wholesale/i, "Lebensmittel": /lebensmittel|food|getränke/i, "Logistik": /logistikdienstleister|spedition|3pl/i,
      "Maschinenbau": /maschinenbau|anlagenbau|machinery/i, "Metall und Stahl": /metall|stahl|aluminium|steel/i, "Öffentlicher Sektor": /öffentlich|behörde|public sector|kommun/i,
      "Konsumgüter": /konsumgüter|consumer goods|fmcg/i };
    return Object.keys(map).filter(function (k) { return map[k].test(t); });
  }
  function firstNumber(re, t) { var m = t.match(re); return m ? Number(String(m[1]).replace(/[.,]/g, "")) : null; }

  V.parseProject = function (t) {
    var title = (String(t).split(/\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l.length > 8 && l.length < 120; })[0] || "").replace(/^(projekt|titel|position|rolle)\s*:\s*/i, "").replace(/\s*\((m\/w\/d|w\/m\/d|m\/f\/d|all genders)\)/gi, "").trim();
    var dur = firstNumber(/(\d{1,2})\s*(?:monate|months|mon\.)/i, t);
    var load = firstNumber(/(\d{2,3})\s*%\s*(?:auslastung|workload|kapazität)/i, t) || firstNumber(/(?:auslastung|workload)[^0-9]{0,15}(\d{2,3})\s*%/i, t);
    if (!load && /vollzeit|full[- ]?time|5 tage/i.test(t)) load = 100;
    // Stundensatz ("bis 120 €/h") wird in einen Tagessatz umgerechnet (8 Stunden); die App weist darauf hin
    var hourly = firstNumber(/(\d{2,3})(?:,-|,00)?\s*(?:€|eur)\s*(?:\/\s*(?:h|std\.?|stunde)|pro stunde|je stunde)/i, t) || (/stundensatz/i.test(t) ? firstNumber(/stundensatz[^0-9]{0,20}(\d{2,3})(?:,-|,00)?\s*(?:€|eur)/i, t) : null);
    var rate = hourly ? hourly * 8 : firstNumber(/(?:bis|max\.?|maximal|budget|tagessatz|rate|up to)[^0-9]{0,20}(\d{1,2}[.,]?\d{3}|\d{3,4})(?:,-|,00)?\s*(?:€|eur)/i, t);
    var loc = (t.match(/(?:einsatzort|einsatz|standort|ort|location)\s*:\s*([A-ZÄÖÜ][\wäöüß-]{2,30}(?: [A-ZÄÖÜ][\wäöüß-]{2,30})?)/i) || t.match(/(?:vor ort in|onsite in|onsite|on-site in)\s+([A-ZÄÖÜ][\wäöüß-]{2,30})/i) || [])[1];
    // "Englisch von Vorteil" ist keine Projektsprache
    var tl = String(t).replace(/(englisch|english|französisch|french)[^.\n]{0,25}(von vorteil|wünschenswert|nice to have|ein plus|optional)/gi, " ");
    var langs = findLangs(tl), langEn = /(projektsprache|sprache|language)[^.\n]{0,20}(englisch|english)/i.test(tl);
    var client = /personaldienstleist|vermittl|agentur|recruit/i.test(t) ? "agentur" : /beratungshaus|beratungsunternehmen|consulting/i.test(t) ? "beratung" : /\bwir\b[^.\n]{0,40}(hersteller|produzent|konzern|unternehmen|gruppe|mittelständ)|endkunde|direktkunde|inhouse/i.test(t) ? "endkunde" : null;
    var industries = findIndustries(t);
    return {
      title: title, modules: findModules(t), skills: findSkills(t).join(", "), start: findDate(t), duration: dur, workload: load,
      remote: findRemote(t), location: loc ? loc.trim() : "", rate_max: rate, role: findRole(title) || findRole(t), release: findRelease(t),
      language: langEn ? "en" : (langs.length ? langs[0] : null), industry: industries[0] || null, client_type: client,
      rate_hourly: hourly || null
    };
  };
  V.parseCv = function (t) {
    var rate = firstNumber(/(?:tagessatz|stundensatz|day rate|rate)[^0-9]{0,20}(\d{1,2}[.,]?\d{3}|\d{3,4})(?:,-|,00)?\s*(?:€|eur)/i, t);
    // Ohne Stichwort: ein einzelner Eurobetrag zwischen 300 und 3.000 ist sehr wahrscheinlich der Tagessatz
    if (!rate) { var eur = String(t).match(/(\d{1,2}[.,]?\d{3}|\d{3,4})(?:,-|,00)?\s*(?:€|eur)(?!\s*(?:\/\s*h|pro stunde))/gi) || []; if (eur.length === 1) { var r0 = firstNumber(/(\d{1,2}[.,]?\d{3}|\d{3,4})/, eur[0]); if (r0 >= 300 && r0 <= 3000) rate = r0; } }
    var loc = (String(t).match(/(?:wohnort|standort|sitz)\s*:\s*([A-ZÄÖÜ][\wäöüß-]{2,30})/i) || String(t).match(/\baus\s+([A-ZÄÖÜ][a-zäöüß]{2,30}(?:\s(?:am|an der)\s[A-ZÄÖÜ][a-zäöüß]+)?)\b/) || [])[1] || "";
    var tr = dropNegated(t);
    var load = firstNumber(/(\d{2,3})\s*%\s*(?:auslastung|verfügbar|kapazität)/i, t);
    var rels = [];
    if (/S\/4|S\/?4\s*HANA/i.test(tr)) rels.push("s4");
    if (/S\/4\s*HANA\s*Cloud|public cloud/i.test(tr)) rels.push("cloud");
    if (/\bECC\b|R\/3/i.test(tr)) rels.push("ecc");
    if (/migration|conversion|brownfield|transformation/i.test(tr) && /ECC|R\/3/i.test(tr)) rels.push("migration");
    var roles = [];
    ["berater", "entwickler", "architekt", "projektleitung", "support"].forEach(function (r) {
      var re = { berater: /berater|consultant/i, entwickler: /entwickler|developer/i, architekt: /architekt|architect/i, projektleitung: /projektleit|project manager/i, support: /support|key[- ]?user|anwenderbetreuung/i }[r];
      if (re.test(t)) roles.push(r);
    });
    var lines = String(t).split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var headline = lines.filter(function (l) { return /SAP/i.test(l) && l.length < 90; })[0] || "";
    // "Max Muster – SAP MM Berater" → nur den Teil nach dem Namen
    var cut = headline.match(/^[^–\-:|]{2,40}[–\-:|]\s*(.*SAP.*)$/i);
    if (cut) headline = cut[1].trim();
    return {
      modules: findModules(t), skills: findSkills(t).join(", "), releases: rels, roles: roles, languages: findLangs(t), industries: findIndustries(t),
      rate: rate, workload_max: load, available_from: findDate(t), remote: findRemote(t), headline: headline, location: loc
    };
  };

  /* ---------------- Testmodus: alles im Browser ---------------- */
  var KEY = "vlori_testmodus_v1";
  var mem = null;
  // Bei jedem Zugriff frisch lesen: Ein zweiter Tab kann inzwischen geschrieben haben.
  function db() {
    var raw = V.store.get(KEY);
    try { mem = raw ? JSON.parse(raw) : null; } catch (e) { mem = null; }
    if (!mem) mem = { users: [], profiles: [], projects: [], interests: [], session: null };
    return mem;
  }
  // Schreibt den Testspeicher. Ist der Speicher gesperrt oder voll, wird geworfen statt still Daten zu verlieren.
  var STORAGE_ERR = "Ihr Browser lässt vlori nichts speichern (privater Modus oder Speicher voll). Bitte Speicherung für diese Seite erlauben.";
  function save() { if (!V.store.set(KEY, JSON.stringify(mem))) throw new Error(STORAGE_ERR); }
  function sha(s) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode("vlori:" + s)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      });
    }
    return Promise.resolve("plain:" + s);
  }
  function now() { return new Date().toISOString(); }
  function by(field, val) { return function (r) { return r[field] === val; }; }
  function newest(a, b) { return (b.created_at || "").localeCompare(a.created_at || ""); }
  // Gleiche Tageslimits wie der Trigger rate_limit in schema.sql
  function limit(list, max) {
    var since = Date.now() - 864e5;
    if (list.filter(function (x) { return new Date(x.created_at) > since; }).length >= max)
      return new Error("Tageslimit erreicht (" + max + " pro Tag). Bitte morgen weitermachen.");
    return null;
  }

  var local = {
    mode: "test",
    signUp: function (email, password, meta) {
      var d = db();
      email = email.toLowerCase();
      if (d.users.some(by("email", email))) return Promise.reject(new Error("Für diese E-Mail gibt es schon ein Konto. Bitte anmelden."));
      return sha(password).then(function (h) {
        var u = { id: V.uid(), email: email, pw: h, meta: meta || {}, created_at: now() };
        d.users.push(u); d.session = u.id; save();
        return { id: u.id, email: email, meta: u.meta };
      });
    },
    signIn: function (email, password) {
      var d = db();
      email = email.toLowerCase();
      var u = d.users.filter(by("email", email))[0];
      return sha(password).then(function (h) {
        if (!u || u.pw !== h) throw new Error("E-Mail oder Passwort stimmt nicht.");
        d.session = u.id; save();
        return { id: u.id, email: u.email, meta: u.meta };
      });
    },
    oauth: function () { return Promise.reject(new Error("Im Testmodus geht nur die Anmeldung mit E-Mail.")); },
    user: function () {
      var d = db(), u = d.session && d.users.filter(by("id", d.session))[0];
      return Promise.resolve(u ? { id: u.id, email: u.email, meta: u.meta } : null);
    },
    setMeta: function (meta) {
      var d = db(), u = d.users.filter(by("id", d.session))[0];
      if (u) { u.meta = Object.assign({}, u.meta, meta); save(); }
      return Promise.resolve(u ? { id: u.id, email: u.email, meta: u.meta } : null);
    },
    signOut: function () { db().session = null; save(); return Promise.resolve(); },
    deleteAccount: function () {
      var d = db(), id = d.session;
      var mine = d.projects.filter(by("owner", id)).map(function (p) { return p.id; });
      d.users = d.users.filter(function (u) { return u.id !== id; });
      d.profiles = d.profiles.filter(function (p) { return p.id !== id; });
      d.projects = d.projects.filter(function (p) { return p.owner !== id; });
      d.interests = d.interests.filter(function (i) { return i.consultant_id !== id && mine.indexOf(i.project_id) < 0; });
      d.notes = (d.notes || []).filter(function (n) { return n.owner_id !== id; });
      d.fills = (d.fills || []).filter(function (f) { return f.owner_id !== id; });
      d.session = null; save();
      return Promise.resolve();
    },
    getProfile: function (id) { return Promise.resolve(db().profiles.filter(by("id", id))[0] || null); },
    saveProfile: function (p) {
      var d = db(); p.updated_at = now();
      d.profiles = d.profiles.filter(function (x) { return x.id !== p.id; }).concat([p]); save();
      return Promise.resolve(p);
    },
    matchForProject: function (pid) {
      var d = db(), p = d.projects.filter(by("id", pid))[0];
      if (!p || p.owner !== d.session) return Promise.reject(new Error("Nur für das eigene Projekt."));
      var ints = d.interests.filter(by("project_id", pid));
      var asked = ints.map(function (i) { return i.consultant_id; });
      var people = d.profiles.filter(function (c) { return c.role === "berater" && (c.visible !== false || asked.indexOf(c.id) >= 0); });
      return Promise.resolve(V.rankForProject(p, people, ints, d.session));
    },
    listProjects: function () { return Promise.resolve(db().projects.filter(by("status", "offen")).sort(newest)); },
    myProjects: function (owner) { return Promise.resolve(db().projects.filter(by("owner", owner)).sort(newest)); },
    getProject: function (id) { return Promise.resolve(db().projects.filter(by("id", id))[0] || null); },
    saveProject: function (p) {
      var d = db();
      if (!p.id) { var lim = limit(d.projects.filter(by("owner", p.owner)), 10); if (lim) return Promise.reject(lim); p.id = V.uid(); p.created_at = now(); }
      else {
        // Bearbeiten ändert nur die übergebenen Felder; Anlagedatum und Eigentümer bleiben
        var old = d.projects.filter(by("id", p.id))[0];
        if (old) p = Object.assign({}, old, p, { created_at: old.created_at, owner: old.owner });
        // Wie der Trigger projects_close: besetzt schließt offene Anfragen
        if (old && old.status === "offen" && p.status === "besetzt")
          d.interests.forEach(function (i) { if (i.project_id === p.id && i.status === "offen") { i.status = "geschlossen"; i.updated_at = now(); i.answered_at = now(); } });
      }
      p.updated_at = now();
      d.projects = d.projects.filter(function (x) { return x.id !== p.id; }).concat([p]); save();
      return Promise.resolve(p);
    },
    interestsForProject: function (pid) { return Promise.resolve(db().interests.filter(by("project_id", pid)).sort(newest)); },
    interestsForConsultant: function (cid) { return Promise.resolve(db().interests.filter(by("consultant_id", cid)).sort(newest)); },
    createInterest: function (i) {
      var d = db();
      if (d.interests.some(function (x) { return x.project_id === i.project_id && x.consultant_id === i.consultant_id; }))
        return Promise.reject(new Error("Dafür gibt es schon eine Anfrage."));
      var pj = d.projects.filter(by("id", i.project_id))[0];
      if (!pj || pj.status !== "offen") return Promise.reject(new Error("Das Projekt ist nicht mehr offen."));
      var lim = i.initiator === "berater"
        ? limit(d.interests.filter(function (x) { return x.consultant_id === i.consultant_id && x.initiator === "berater"; }), 30)
        : limit(d.interests.filter(function (x) { return x.owner_id === i.owner_id && x.initiator === "unternehmen"; }), 50);
      if (lim) return Promise.reject(lim);
      // Wie der Trigger interests_answered: Titel, Firma, Name und Anonymität setzt der Server, nicht der Client
      var cp = d.profiles.filter(by("id", i.consultant_id))[0];
      if (i.initiator === "unternehmen" && (!cp || cp.role !== "berater" || cp.visible === false)) return Promise.reject(new Error("Diese Person ist nicht einladbar."));
      i.project_title = pj.title; i.company_name = pj.company;
      if (cp) { i.anonymous = !!cp.anonymous; i.consultant_name = V.publicName(cp, false); }
      i.id = V.uid(); i.created_at = now(); i.status = "offen"; i.answered_at = null;
      d.interests.push(i); save();
      return Promise.resolve(i);
    },
    notes: function (ownerId) { return Promise.resolve((db().notes || []).filter(by("owner_id", ownerId))); },
    responseStats: function (ownerId) { return Promise.resolve(V.responseStats(db().interests.filter(by("owner_id", ownerId)))); },
    resetPassword: function () { return Promise.reject(new Error("Im Testmodus nicht möglich. Legen Sie einfach ein neues Konto an.")); },
    updatePassword: function () { return Promise.reject(new Error("Im Testmodus nicht möglich.")); },
    setFill: function (projectId, ownerId, consultantId) {
      var d = db(); d.fills = (d.fills || []).filter(function (f) { return f.project_id !== projectId; });
      d.fills.push({ project_id: projectId, owner_id: ownerId, consultant_id: consultantId || null, at: now() }); save(); return Promise.resolve(true);
    },
    saveNote: function (interestId, ownerId, note) {
      var d = db();
      var it = d.interests.filter(by("id", interestId))[0];
      if (!it || it.owner_id !== ownerId || it.status !== "angenommen") return Promise.reject(new Error("Notizen gibt es nur zu freigegebenen Anfragen."));
      d.notes = (d.notes || []).filter(function (n) { return n.interest_id !== interestId; });
      if (note) d.notes.push({ interest_id: interestId, owner_id: ownerId, note: String(note).slice(0, 2000), updated_at: now() });
      save(); return Promise.resolve(true);
    },
    updateInterest: function (id, patch) {
      var d = db(), i = d.interests.filter(by("id", id))[0];
      if (i) {
        var was = i.status;
        Object.assign(i, patch, { updated_at: now() });
        if (was === "offen" && ["angenommen", "abgelehnt", "geschlossen"].indexOf(i.status) >= 0) i.answered_at = now();
        // Wie der Trigger in schema.sql: erst bei Zustimmung Kontakt und echten Namen eintragen.
        if (i.status === "angenommen" && was !== "angenommen") {
          var cu = d.users.filter(by("id", i.consultant_id))[0], ou = d.users.filter(by("id", i.owner_id))[0], cp = d.profiles.filter(by("id", i.consultant_id))[0];
          i.consultant_email = cu ? cu.email : null; i.company_email = ou ? ou.email : null; if (cp) i.consultant_name = cp.name;
        }
        save();
      }
      return Promise.resolve(i);
    }
  };

  /* ---------------- Live: Supabase ---------------- */
  var client = null;
  function sb() {
    if (client) return Promise.resolve(client);
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "vendor/supabase.min.js";
      // PKCE: Anmeldung über einen Code statt Token in der Adresszeile
      s.onload = function () { client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: "pkce" } }); res(client); };
      s.onerror = function () { rej(new Error("Der Anmeldedienst ist gerade nicht erreichbar.")); };
      document.head.appendChild(s);
    });
  }
  function q(p) { return p.then(function (r) { if (r.error) throw new Error(r.error.message); return r.data; }); }
  function mapUser(u) {
    if (!u) return null;
    var m = u.user_metadata || {};
    return { id: u.id, email: u.email, meta: { account_type: m.account_type, company_name: m.company_name, display_name: m.display_name || m.full_name || m.name } };
  }
  function germanAuth(e) {
    var m = e && e.message || "";
    if (/Invalid login/i.test(m)) return new Error("E-Mail oder Passwort stimmt nicht.");
    if (/already registered/i.test(m)) return new Error("Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.");
    if (/Email not confirmed/i.test(m)) return new Error("Bitte bestätigen Sie zuerst den Link in Ihrer E-Mail.");
    if (/captcha/i.test(m)) return new Error("Die Sicherheitsprüfung ist abgelaufen. Bitte noch einmal versuchen.");
    if (/rate limit|too many/i.test(m)) return new Error("Zu viele Versuche. Bitte in ein paar Minuten noch einmal.");
    return new Error(m || "Das hat nicht geklappt.");
  }
  var here = function (page, extra) {
    return location.origin + location.pathname.replace(/[^/]*$/, "") + page + (extra || "");
  };

  var live = {
    mode: "live",
    signUp: function (email, password, meta, captchaToken) {
      return sb().then(function (c) {
        return c.auth.signUp({ email: email, password: password, options: { data: meta, emailRedirectTo: here("app.html"), captchaToken: captchaToken || undefined } });
      }).then(function (r) {
        if (r.error) throw germanAuth(r.error);
        if (!r.data.session) return { pendingConfirm: true };
        return mapUser(r.data.user);
      });
    },
    signIn: function (email, password, captchaToken) {
      return sb().then(function (c) { return c.auth.signInWithPassword({ email: email, password: password, options: { captchaToken: captchaToken || undefined } }); })
        .then(function (r) { if (r.error) throw germanAuth(r.error); return mapUser(r.data.user); });
    },
    oauth: function (provider) {
      return sb().then(function (c) {
        return c.auth.signInWithOAuth({ provider: provider, options: { redirectTo: here("app.html") } });
      }).then(function (r) { if (r.error) throw germanAuth(r.error); });
    },
    user: function () {
      return sb().then(function (c) { return c.auth.getSession(); }).then(function (r) {
        return mapUser(r.data && r.data.session && r.data.session.user);
      });
    },
    setMeta: function (meta) {
      return sb().then(function (c) { return c.auth.updateUser({ data: meta }); }).then(function (r) { return mapUser(r.data && r.data.user); });
    },
    signOut: function () { return sb().then(function (c) { return c.auth.signOut(); }); },
    deleteAccount: function () {
      // Löscht alle eigenen Daten über die Datenbankfunktion delete_my_account (schema.sql).
      return sb().then(function (c) { return q(c.rpc("delete_my_account")).then(function () { return c.auth.signOut(); }); });
    },
    getProfile: function (id) { return sb().then(function (c) { return q(c.from("profiles").select("*").eq("id", id).maybeSingle()); }); },
    saveProfile: function (p) {
      p.updated_at = now();
      return sb().then(function (c) { return q(c.from("profiles").upsert(p).select().single()); });
    },
    // Rangliste kommt vom Server: Unternehmen sehen nie die ganze Beraterliste.
    matchForProject: function (pid) {
      return sb().then(function (c) { return c.functions.invoke("match", { body: { project_id: pid } }); })
        .then(function (r) { if (r.error) throw new Error("Die passenden Berater konnten nicht geladen werden."); return r.data.people || []; });
    },
    listProjects: function () {
      return sb().then(function (c) { return q(c.from("projects").select("*").eq("status", "offen").order("created_at", { ascending: false })); });
    },
    myProjects: function (owner) {
      return sb().then(function (c) { return q(c.from("projects").select("*").eq("owner", owner).order("created_at", { ascending: false })); });
    },
    getProject: function (id) { return sb().then(function (c) { return q(c.from("projects").select("*").eq("id", id).maybeSingle()); }); },
    saveProject: function (p) {
      p.updated_at = now();
      // Bearbeiten als UPDATE, nicht als Upsert: sonst liefe der Insert-Trigger (Tageslimit, Anlagedatum) mit.
      if (p.id) {
        var patch = Object.assign({}, p); delete patch.id; delete patch.created_at; delete patch.owner;
        return sb().then(function (c) { return q(c.from("projects").update(patch).eq("id", p.id).select().single()); });
      }
      return sb().then(function (c) { return q(c.from("projects").insert(p).select().single()); });
    },
    interestsForProject: function (pid) {
      return sb().then(function (c) { return q(c.from("interests").select("*").eq("project_id", pid).order("created_at", { ascending: false })); });
    },
    interestsForConsultant: function (cid) {
      return sb().then(function (c) { return q(c.from("interests").select("*").eq("consultant_id", cid).order("created_at", { ascending: false })); });
    },
    createInterest: function (i) {
      return sb().then(function (c) { return q(c.from("interests").insert(i).select().single()); })
        .catch(function (e) { if (/duplicate/i.test(e.message)) throw new Error("Dafür gibt es schon eine Anfrage."); throw e; });
    },
    notes: function (ownerId) { return sb().then(function (c) { return q(c.from("owner_notes").select("*").eq("owner_id", ownerId)); }); },
    responseStats: function (ownerId) { return sb().then(function (c) { return q(c.rpc("response_stats", { owner: ownerId })); }); },
    resetPassword: function (email) {
      return sb().then(function (c) { return q(c.auth.resetPasswordForEmail(email, { redirectTo: here("app.html", "#/konto?passwort=neu") })); });
    },
    updatePassword: function (pw) { return sb().then(function (c) { return q(c.auth.updateUser({ password: pw })); }); },
    setFill: function (projectId, ownerId, consultantId) {
      return sb().then(function (c) { return q(c.from("project_fills").upsert({ project_id: projectId, owner_id: ownerId, consultant_id: consultantId || null })); });
    },
    saveNote: function (interestId, ownerId, note) {
      return sb().then(function (c) { return q(c.from("owner_notes").upsert({ interest_id: interestId, owner_id: ownerId, note: String(note || "").slice(0, 2000), updated_at: now() })); });
    },
    updateInterest: function (id, patch) {
      patch.updated_at = now();
      return sb().then(function (c) { return q(c.from("interests").update(patch).eq("id", id).select().single()); });
    }
  };

  // Testmodus: Fehler beim Speichern (z. B. gesperrter Speicher) als abgelehntes Promise melden, nie als stiller Erfolg
  Object.keys(local).forEach(function (k) {
    var fn = local[k];
    if (typeof fn === "function") local[k] = function () { try { return fn.apply(local, arguments); } catch (e) { return Promise.reject(e); } };
  });
  V.api = V.live ? live : local;

  /* ---------------- Kornblume ---------------- */
  var PETAL = "M0 0 C -15 -16, -15 -44, 0 -58 C 15 -44, 15 -16, 0 0 Z";
  var PETAL_IN = "M0 0 C -10 -12, -10 -30, 0 -40 C 10 -30, 10 -12, 0 0 Z";
  var fid = 0;
  V.setBloom = function (svg, open) {
    open = Math.max(0, Math.min(1, open));
    var prev = parseFloat(svg.getAttribute("data-open") || "0"), closing = open < prev, n = 0;
    svg.setAttribute("data-open", open);
    svg.querySelectorAll(".petal").forEach(function (p) {
      var a = parseFloat(p.getAttribute("data-a")), outer = p.getAttribute("data-k") === "o";
      var s = outer ? 0.35 + 0.65 * open : 0.3 + 0.7 * open;
      p.style.transitionDelay = closing ? "0ms" : ((outer ? 0 : 160) + (n % 8) * 30) + "ms";
      p.style.transform = "rotate(" + (a * open) + "deg) scale(" + s + ")";
      n += 1;
    });
    var h = svg.querySelector(".heart");
    if (h) { h.style.transitionDelay = closing ? "0ms" : "260ms"; h.style.transform = "scale(" + (0.55 + 0.45 * open) + ")"; }
  };
  V.flower = function (open, size) {
    fid += 1;
    var o = "", i, a;
    for (i = 0; i < 8; i++) { a = 45 * i; o += '<path class="petal" data-a="' + a + '" data-k="o" d="' + PETAL + '" fill="url(#vfo' + fid + ')" opacity="0.92"/>'; }
    for (i = 0; i < 8; i++) { a = 45 * i + 22.5; o += '<path class="petal" data-a="' + a + '" data-k="i" d="' + PETAL_IN + '" fill="url(#vfi' + fid + ')"/>'; }
    var box = document.createElement("div");
    box.innerHTML = '<svg viewBox="-64 -64 128 128" width="' + size + '" height="' + size + '" role="presentation" focusable="false" aria-hidden="true"><defs>' +
      '<linearGradient id="vfo' + fid + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1f4fbf"/><stop offset="1" stop-color="#8eacea"/></linearGradient>' +
      '<linearGradient id="vfi' + fid + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#141922"/><stop offset="1" stop-color="#1f4fbf"/></linearGradient>' +
      '</defs>' + o + '<g class="heart"><circle r="9" fill="#e3a83b"/><circle r="3" cx="-3" cy="-2" fill="#f3cf86"/></g></svg>';
    var el = box.firstChild;
    V.setBloom(el, open);
    return el;
  };
  V.mountFlowers = function (root) {
    (root || document).querySelectorAll("[data-flower]:not([data-done])").forEach(function (host) {
      host.setAttribute("data-done", "1");
      host.appendChild(V.flower(parseFloat(host.getAttribute("data-flower")), host.getAttribute("data-size") || 24));
    });
  };

  /* ---------------- Fehlerprotokoll ----------------
   * Unerwartete Fehler im Browser landen im Live-Betrieb in der Tabelle client_errors
   * (nur Seite, Meldung, Stack, Browser; keine Formularinhalte). Höchstens 5 pro Seitenaufruf. */
  var reported = 0, seen = {};
  function scrub(t) { return String(t || "").replace(/((?:access|refresh|provider)_token|code|token|apikey|key)=[^&\s#"']+/gi, "$1=***").replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "***"); }
  V.reportError = function (message, stack) {
    try {
      var msg = String(message || "Unbekannter Fehler").slice(0, 1000);
      if (seen[msg] || reported >= 5) return;
      seen[msg] = 1; reported++;
      if (!V.live) { console.warn("[vlori Fehler]", msg); return; }
      fetch(cfg.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/client_errors", {
        method: "POST", keepalive: true,
        headers: { apikey: cfg.supabaseAnonKey, Authorization: "Bearer " + cfg.supabaseAnonKey, "Content-Type": "application/json", Prefer: "return=minimal" },
        // Nie Anmelde-Token oder Codes speichern: nur Pfad und Route, Token-artige Werte maskiert
        body: JSON.stringify({ page: (location.pathname + location.hash.replace(/[?&].*$/, "")).slice(0, 300), message: scrub(msg).slice(0, 500), stack: scrub(stack).slice(0, 2000), user_agent: navigator.userAgent.slice(0, 300) })
      }).catch(function () {});
    } catch (e) {}
  };
  if (typeof window.addEventListener === "function") { // nur im Browser, nicht in der Edge Function
    window.addEventListener("error", function (e) { V.reportError(e.message, e.error && e.error.stack); });
    window.addEventListener("unhandledrejection", function (e) { var r = e.reason || {}; V.reportError(r.message || String(r), r.stack); });
  }
})();

export const V = window.V;
