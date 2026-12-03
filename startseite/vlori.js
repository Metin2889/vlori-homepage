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
  supabaseAnonKey: ""
};

(function () {
  "use strict";
  var cfg = window.VLORI_CONFIG;
  var V = (window.V = {});
  V.live = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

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
    ["PM", "PM Instandhaltung"], ["EWM", "EWM / WM Lager"], ["TM", "TM Transport"], ["LE", "LE Logistics Execution"],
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

  /* ---------------- Match Score ----------------
   * Nachvollziehbar und deterministisch: fünf Kriterien, jedes mit Begründung.
   * Module 45, Fachbegriffe 15, Tagessatz 15, Verfügbarkeit 15, Arbeitsort 10. */
  function words(s) {
    return String(s || "").toLowerCase().split(/[^a-z0-9äöüß/+#.-]+/).filter(function (w) { return w.length > 1; });
  }
  V.match = function (profile, project) {
    var reasons = [], score = 0;
    var pm = project.modules || [], cm = profile.modules || [];
    // Module
    if (pm.length) {
      var hit = pm.filter(function (m) { return cm.indexOf(m) >= 0; });
      score += 45 * hit.length / pm.length;
      if (hit.length === pm.length) reasons.push({ ok: true, t: "Alle geforderten Module: " + pm.join(", ") });
      else if (hit.length) reasons.push({ ok: "part", t: "Module " + hit.join(", ") + " passen, es fehlt " + pm.filter(function (m) { return hit.indexOf(m) < 0; }).join(", ") });
      else reasons.push({ ok: false, t: "Keines der Module " + pm.join(", ") + " im Profil" });
    } else { score += 45; }
    // Fachbegriffe
    // Gesuchte Begriffe so anzeigen, wie das Unternehmen sie geschrieben hat (z. B. "S/4HANA").
    var need = String(project.skills || "").split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (need.length) {
      var have = words((profile.skills || "") + " " + (profile.headline || "") + " " + (profile.about || "")).join(" ");
      var got = need.filter(function (t) {
        return words(t).every(function (w) { return (" " + have + " ").indexOf(" " + w + " ") >= 0; });
      });
      score += 15 * got.length / need.length;
      if (got.length) reasons.push({ ok: got.length === need.length ? true : "part", t: "Erfahrung mit " + got.slice(0, 4).join(", ") });
      else reasons.push({ ok: false, t: "Keine der gesuchten Fachbegriffe im Profil" });
    } else { score += 15; }
    // Tagessatz
    if (project.rate_max && profile.rate) {
      if (profile.rate <= project.rate_max) { score += 15; reasons.push({ ok: true, t: "Tagessatz " + V.fmtEuro(profile.rate) + " im Budget" }); }
      else if (profile.rate <= project.rate_max * 1.1) { score += 7; reasons.push({ ok: "part", t: "Tagessatz knapp über Budget (" + V.fmtEuro(project.rate_max) + ")" }); }
      else reasons.push({ ok: false, t: "Tagessatz über Budget (" + V.fmtEuro(project.rate_max) + ")" });
    } else { score += 10; }
    // Verfügbarkeit
    if (project.start && profile.available_from) {
      var gap = (new Date(profile.available_from) - new Date(project.start)) / 864e5;
      if (gap <= 0) { score += 15; reasons.push({ ok: true, t: "Verfügbar zum Start am " + V.fmtDate(project.start) }); }
      else if (gap <= 21) { score += 8; reasons.push({ ok: "part", t: "Verfügbar " + Math.round(gap) + " Tage nach Projektstart" }); }
      else reasons.push({ ok: false, t: "Erst ab " + V.fmtDate(profile.available_from) + " verfügbar" });
    } else { score += 10; }
    // Arbeitsort
    var pr = project.remote, cr = profile.remote;
    if (pr && !cr) { score += 5; }
    else if (!pr || pr === cr || pr === "remote" && cr !== "vor_ort" || cr === "hybrid" && pr !== "remote") {
      score += 10;
      if (pr) reasons.push({ ok: true, t: "Arbeitsmodell passt (" + V.REMOTE[pr] + ")" });
    } else { reasons.push({ ok: false, t: "Arbeitsmodell weicht ab (" + V.REMOTE[pr] + " gesucht)" }); }
    return { score: Math.round(score), reasons: reasons };
  };

  /* ---------------- Testmodus: alles im Browser ---------------- */
  var KEY = "vlori_testmodus_v1";
  var mem = null;
  function db() {
    if (mem) return mem;
    var raw = V.store.get(KEY);
    try { mem = raw ? JSON.parse(raw) : null; } catch (e) { mem = null; }
    if (!mem) mem = { users: [], profiles: [], projects: [], interests: [], session: null };
    return mem;
  }
  function save() { V.store.set(KEY, JSON.stringify(mem)); }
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
      d.session = null; save();
      return Promise.resolve();
    },
    getProfile: function (id) { return Promise.resolve(db().profiles.filter(by("id", id))[0] || null); },
    saveProfile: function (p) {
      var d = db(); p.updated_at = now();
      d.profiles = d.profiles.filter(function (x) { return x.id !== p.id; }).concat([p]); save();
      return Promise.resolve(p);
    },
    listConsultants: function () {
      return Promise.resolve(db().profiles.filter(function (p) { return p.role === "berater" && p.visible !== false; }));
    },
    listProjects: function () { return Promise.resolve(db().projects.filter(by("status", "offen")).sort(newest)); },
    myProjects: function (owner) { return Promise.resolve(db().projects.filter(by("owner", owner)).sort(newest)); },
    getProject: function (id) { return Promise.resolve(db().projects.filter(by("id", id))[0] || null); },
    saveProject: function (p) {
      var d = db();
      if (!p.id) { p.id = V.uid(); p.created_at = now(); }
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
      i.id = V.uid(); i.created_at = now(); i.status = i.status || "offen";
      d.interests.push(i); save();
      return Promise.resolve(i);
    },
    updateInterest: function (id, patch) {
      var i = db().interests.filter(by("id", id))[0];
      if (i) { Object.assign(i, patch, { updated_at: now() }); save(); }
      return Promise.resolve(i);
    }
  };

  /* ---------------- Live: Supabase ---------------- */
  var client = null;
  function sb() {
    if (client) return Promise.resolve(client);
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
      s.onload = function () { client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey); res(client); };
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
    return new Error(m || "Das hat nicht geklappt.");
  }
  var here = function (page, extra) {
    return location.origin + location.pathname.replace(/[^/]*$/, "") + page + (extra || "");
  };

  var live = {
    mode: "live",
    signUp: function (email, password, meta) {
      return sb().then(function (c) {
        return c.auth.signUp({ email: email, password: password, options: { data: meta, emailRedirectTo: here("app.html") } });
      }).then(function (r) {
        if (r.error) throw germanAuth(r.error);
        if (!r.data.session) return { pendingConfirm: true };
        return mapUser(r.data.user);
      });
    },
    signIn: function (email, password) {
      return sb().then(function (c) { return c.auth.signInWithPassword({ email: email, password: password }); })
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
    listConsultants: function () {
      return sb().then(function (c) { return q(c.from("profiles").select("*").eq("role", "berater").eq("visible", true)); });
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
      return sb().then(function (c) { return q(c.from("projects").upsert(p).select().single()); });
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
    updateInterest: function (id, patch) {
      patch.updated_at = now();
      return sb().then(function (c) { return q(c.from("interests").update(patch).eq("id", id).select().single()); });
    }
  };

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
})();
