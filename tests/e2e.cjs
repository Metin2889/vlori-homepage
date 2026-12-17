// vlori – Browser-Test der ganzen Website (Testmodus, ohne Server).
// Start: Seiten ausliefern (python3 -m http.server 8770 im Ordner startseite), dann
//        BASE=http://localhost:8770/ node tests/e2e.cjs
// Bricht mit Exit-Code 1 ab, sobald eine Prüfung fehlschlägt.
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8770/";
const results = [];
const check = (name, ok, info = "") => results.push({ name, ok: !!ok, info });

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const active = () => p.evaluate(() => { const e = document.activeElement; return e ? e.id || e.dataset.role || e.dataset.act || e.tagName : ""; });

  /* ---------- Statische Seiten: Links, Platzhalter, Breite ---------- */
  const pages = ["index.html", "suchauftrag.html", "registrieren.html", "impressum.html", "datenschutz.html", "nutzungsbedingungen.html"];
  for (const pg of pages) {
    await p.goto(B + pg); await p.waitForTimeout(400);
    const info = await p.evaluate(() => {
      const ids = new Set([...document.querySelectorAll("[id]")].map((e) => e.id));
      const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
      return {
        badHash: hrefs.filter((h) => h.startsWith("#") && h.length > 1 && !ids.has(h.slice(1))),
        rel: hrefs.filter((h) => !/^(https?:|mailto:|tel:|#)/.test(h)),
        floot: hrefs.filter((h) => /floot/.test(h)),
        width: document.documentElement.scrollWidth,
        unlabeled: [...document.querySelectorAll("input,select,textarea")].filter((i) => i.type !== "hidden" && !(i.id && document.querySelector(`label[for="${i.id}"]`)) && !i.closest("label") && !i.getAttribute("aria-label")).length,
      };
    });
    check(`${pg}: Sprungziele vorhanden`, !info.badHash.length, info.badHash.join(" "));
    check(`${pg}: keine Floot-Links`, !info.floot.length);
    check(`${pg}: kein seitliches Scrollen (390 px)`, info.width <= 390, String(info.width));
    check(`${pg}: alle Felder beschriftet`, !info.unlabeled, String(info.unlabeled));
    for (const h of [...new Set(info.rel)]) {
      const r = await ctx.request.get(new URL(h, B + pg).href.split("#")[0].split("?")[0]);
      check(`${pg}: Link ${h} erreichbar`, r.status() < 400, String(r.status()));
    }
  }

  /* ---------- Startseite ---------- */
  await p.goto(B + "index.html"); await p.waitForTimeout(400);
  await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
  check("Startseite: Skip-Link fokussiert Inhalt", (await active()) === "inhalt");
  await p.click("#menu-btn"); await p.waitForTimeout(250);
  check("Startseite: Menü öffnet", (await p.getAttribute("#menu-btn", "aria-expanded")) === "true" && (await p.isVisible("#nav")));
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  check("Startseite: Escape schließt Menü, Fokus auf Button", !(await p.isVisible("#nav")) && (await active()) === "menu-btn");
  const before = await p.innerText("#out");
  await p.fill("#ask", "ABAP Entwickler, 4 Jahre, remote, 800 €"); await p.press("#ask", "Enter"); await p.waitForTimeout(800);
  const after = await p.innerText("#out");
  check("Startseite: Beispielrechner rechnet neu nach Enter", after !== before && /\d+ Prozent Match/.test(after));

  /* ---------- Suchauftrag ---------- */
  await p.goto(B + "suchauftrag.html"); await p.waitForTimeout(300);
  let navigated = false; const onNav = (f) => { if (f === p.mainFrame() && !f.url().startsWith(B)) navigated = true; }; p.on("framenavigated", onNav);
  await p.click("#req button[type=submit]"); await p.waitForTimeout(200);
  check("Suchauftrag: leeres Formular zeigt Fehler und fokussiert erstes Feld", (await active()) === "f-name");
  await p.fill("#f-name", "Anna Test"); await p.fill("#f-firma", "Test GmbH"); await p.fill("#f-mail", "anna@test.de"); await p.fill("#f-rolle", "SAP MM Inhouse Köln"); await p.check("#f-ok");
  await p.click("#req button[type=submit]"); await p.waitForTimeout(400);
  check("Suchauftrag: keine Weiterleitung, Bestätigung mit Text", !navigated && /SAP MM Inhouse Köln/.test(await p.textContent("#req-done")));
  p.off("framenavigated", onNav);

  /* ---------- Registrierung ---------- */
  await p.goto(B + "registrieren.html"); await p.waitForTimeout(300);
  await p.focus("#tab-reg"); await p.keyboard.press("ArrowRight");
  check("Registrierung: Pfeiltaste wechselt zu Anmelden", (await active()) === "tab-log" && (await p.getAttribute("#seg", "data-mode")) === "login");
  await p.keyboard.press("ArrowLeft");
  await p.click("#submit"); await p.waitForTimeout(200);
  check("Registrierung: Pflichtfelder melden Fehler", (await p.$$eval(".f-err", (e) => e.filter((x) => x.textContent).length)) >= 3);

  /* ---------- Gesamtablauf mit zwei Rollen ---------- */
  const register = async (role, name, mail, firma) => {
    await p.goto(B + "registrieren.html?typ=" + role); if (firma) await p.fill("#f-firma", firma);
    await p.fill("#f-name", name); await p.fill("#f-mail", mail); await p.fill("#f-pass", "geheim123"); await p.check("#f-consent");
    await p.press("#f-pass", "Enter"); await p.waitForURL(/app\.html/); await p.waitForTimeout(700);
  };
  const logout = async () => { await p.goto(B + "app.html#/konto"); await p.waitForTimeout(400); await p.click("[data-act=logout]"); await p.waitForURL(/registrieren/); };
  const login = async (mail) => { await p.click("#tab-log"); await p.fill("#f-mail", mail); await p.fill("#f-pass", "geheim123"); await p.press("#f-pass", "Enter"); await p.waitForURL(/app\.html/); await p.waitForTimeout(700); };

  await register("unternehmen", "Anna Firma", "anna@firma.test", "Muster GmbH");
  check("Unternehmen landet bei Neues Projekt", p.url().includes("#/neu"));
  await p.fill("#p-paste", "SAP MM/SD Berater für S/4HANA-Einführung\nStart: 01.03.2027, 9 Monate, 80 % Auslastung, 60 % remote\nEinsatzort: Köln\nIDoc, Chargen. Budget bis 1.050 € pro Tag.");
  await p.click("#p-parse"); await p.waitForTimeout(300);
  check("Projekt aus Text erkannt", (await p.$$eval("[data-pick=mods] [aria-pressed=true]", (b) => b.map((x) => x.dataset.key))).join() === "MM,SD" && (await p.inputValue("#p-rate")) === "1050");
  await p.click("#pform [type=submit]"); await p.waitForTimeout(200);
  check("Pflichtangabe Auftraggeber wird verlangt", (await p.textContent("#e-client")).length > 0);
  await p.selectOption("#p-client", "endkunde"); await p.click("#pform [type=submit]"); await p.waitForTimeout(800);
  const pid = (p.url().split("/projekt/")[1] || "").split("?")[0];
  check("Projekt veröffentlicht", !!pid);

  await logout(); await register("berater", "Ben Berater", "ben@berater.test");
  check("Berater landet im Profil", p.url().includes("#/profil"));
  await p.fill("#cv-text", "Ben Berater – SAP MM/SD Berater, S/4HANA\nIDoc, Chargen, Rollout\nSprachen: Deutsch, Englisch\nTagessatz: 950 €, verfügbar ab 15.02.2027, hybrid");
  await p.click("#cv-parse"); await p.waitForTimeout(300);
  check("Lebenslauf erkannt", (await p.inputValue("#f-rate")) === "950" && (await p.inputValue("#f-head")).startsWith("SAP"));
  await p.check("#f-anon"); await p.click("#prof [type=submit]"); await p.waitForTimeout(500);
  await p.goto(B + "app.html#/projekt/" + pid); await p.waitForTimeout(700);
  const score = Number(await p.textContent(".ring.big b").then((t) => t.replace(/\D.*$/, "")));
  check("Match Score angezeigt", score >= 70, String(score));
  await p.click("[data-act=interest]"); await p.waitForTimeout(300);
  check("Interesse-Fenster: Fokus im Textfeld", (await active()) === "i-msg");
  await p.click("#i-send"); await p.waitForTimeout(700);

  await logout(); await login("anna@firma.test");
  await p.goto(B + "app.html#/projekt/" + pid); await p.waitForTimeout(800);
  let html = await p.content();
  check("Anonym vor Freigabe", html.includes("Berater/in B. B.") && !html.includes("ben@berater.test"));
  await p.click("[data-act=accept]"); await p.waitForTimeout(800);
  html = await p.content();
  check("Nach Freigabe Name und E-Mail sichtbar", html.includes("Ben Berater") && html.includes("ben@berater.test"));

  /* ---------- Konto: Fenster, Fokus, Deep Link ---------- */
  await p.goto(B + "app.html#/konto"); await p.waitForTimeout(500);
  check("Seitentitel folgt der Ansicht", (await p.title()) === "Konto | vlori");
  await p.click("[data-act=delete]"); await p.waitForTimeout(350);
  check("Löschen: Fokus auf Abbrechen", (await p.evaluate(() => document.activeElement.textContent.trim())) === "Abbrechen");
  let inside = true; for (let i = 0; i < 5; i++) { await p.keyboard.press("Tab"); inside = inside && (await p.evaluate(() => !!document.activeElement.closest(".sheet"))); }
  check("Fokus bleibt im Fenster", inside);
  await p.keyboard.press("Escape"); await p.waitForTimeout(450);
  check("Escape schließt Fenster, Fokus zurück", (await active()) === "delete" && !(await p.$(".scrim")));
  await logout();
  await p.goto(B + "app.html#/projekt/" + pid); await p.waitForURL(/registrieren/);
  await login("anna@firma.test");
  check("Nach Anmeldung zurück zum verlinkten Projekt", p.url().endsWith("#/projekt/" + pid), p.url());

  /* ---------- Teamtest T1: Startseite und Suchauftrag ---------- */
  await logout();
  await p.goto(B + "index.html"); await p.waitForTimeout(300);
  await p.click("[data-ex]"); await p.waitForTimeout(500);
  const weights = await p.$$eval("#rows li .w", (e) => e.map((x) => Number((x.textContent.match(/(\d+) Pkt\./) || [])[1])));
  const rowNames = await p.$$eval("#rows li b", (e) => e.map((x) => x.textContent));
  check("T1-1 Rechner nutzt die Plattform-Gewichte (zusammen 100)", weights.reduce((a, b) => a + b, 0) === 100 && rowNames.includes("Release") && !rowNames.includes("Senioritätslevel"), weights.join("+"));
  check("T1-1 Rechner nennt 9 Kriterien", /von 9 Kriterien/.test(await p.textContent("#basis")));
  await p.fill("#ask", "FI " + "lorem ".repeat(400)); await p.dispatchEvent("#ask", "input");
  check("T1-3 Eingabefeld wächst nicht endlos", (await p.$eval("#ask", (e) => e.offsetHeight)) <= 242);
  await p.click("#menu-btn"); await p.click('#nav a[href="#experten"]');
  // weiches Scrollen abwarten: so lange, bis sich die Position nicht mehr ändert
  let topNow = -1, topPrev = -2;
  for (let i = 0; i < 30 && topNow !== topPrev; i++) { topPrev = topNow; await p.waitForTimeout(100); topNow = await p.$eval("#experten", (e) => Math.round(e.getBoundingClientRect().top)); }
  check("T1-2 Sprungziel nicht unter der Kopfzeile", topNow >= 40, String(topNow));
  await p.fill("#ask", "SAP FI/CO Senior, 12 Jahre, S/4HANA, 70 % remote, Köln, 1.100 €"); await p.press("#ask", "Enter"); await p.waitForTimeout(300);
  await p.click("#next"); await p.waitForURL(/registrieren/);
  await register("berater", "Tina Vorschau", "t1-prefill@test.de");
  check("T1-4 Text aus der Vorschau landet im Profil", (await p.inputValue("#cv-text")).includes("FI/CO Senior"));
  await logout();
  await p.goto(B + "suchauftrag.html");
  const ld = await p.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent)));
  const faq = ld.flatMap((x) => x["@graph"] || [x]).find((x) => x["@type"] === "FAQPage");
  check("T1-5 Suchauftrag: JSON-LD enthält alle sichtbaren Fragen", faq && faq.mainEntity.length === (await p.locator("#fragen details, details").count()));
  await p.fill("#f-name", "T1 Test"); await p.fill("#f-firma", "Test GmbH"); await p.fill("#f-mail", "t1@test.de"); await p.fill("#f-rolle", "SAP MM Inhouse Köln"); await p.check("#f-ok");
  await p.click("#req button[type=submit]"); await p.fill("#f-name", ""); await p.click("#req button[type=submit]");
  check("T1-6 Alte Bestätigung verschwindet bei neuem Fehler", !(await p.isVisible("#req-done")));
  await p.goto(B + "registrieren.html?modus=login"); await login("anna@firma.test");

  /* ---------- Teamtest T2: Registrierung ---------- */
  await logout();
  // T2-4: abgebrochener Deep Link darf eine spätere normale Anmeldung nicht umleiten
  await p.goto(B + "app.html#/projekt/" + pid); await p.waitForURL(/registrieren/);
  await p.goto(B + "registrieren.html?modus=login");
  await p.fill("#f-mail", "anna@firma.test"); await p.fill("#f-pass", "geheim123"); await p.press("#f-pass", "Enter");
  await p.waitForURL(/app\.html/); await p.waitForTimeout(700);
  check("T2-4 Veralteter Deep Link leitet nicht um", !p.url().includes("#/projekt/"), p.url());
  await logout();
  await p.goto(B + "registrieren.html");
  // T2-1: Fokus ins erste fehlerhafte Feld, Fehlertext verknüpft
  await p.fill("#f-mail", "t2@test.de"); await p.fill("#f-pass", "geheim123"); await p.check("#f-consent");
  await p.click("#submit");
  check("T2-1 Fokus springt ins fehlerhafte Feld", (await p.evaluate(() => document.activeElement.id)) === "f-name");
  check("T2-1 Fehlertext ist dem Feld zugeordnet", (await p.getAttribute("#f-name", "aria-describedby")) === "e-name");
  // T2-2: Moduswechsel räumt alte Meldungen ab
  await p.fill("#f-pass", "kurz"); await p.click("#submit"); await p.click("#tab-log");
  check("T2-2 Moduswechsel löscht alte Feldfehler", (await p.textContent("#e-pass")) === "" && (await p.getAttribute("#f-name", "aria-invalid")) !== "true");
  // T2-3: Firmen-Hinweis verschwindet beim Rollenwechsel
  await p.goto(B + "registrieren.html?typ=unternehmen");
  await p.fill("#f-name", "Test Person"); await p.fill("#f-mail", "t2b@test.de"); await p.fill("#f-pass", "geheim123"); await p.check("#f-consent");
  await p.click("#submit");
  const firmaFocus = await p.evaluate(() => document.activeElement.id);
  await p.click(".role[data-role=berater]");
  check("T2-3 Firmen-Hinweis verschwindet beim Rollenwechsel", firmaFocus === "f-firma" && !(await p.textContent("#note")).includes("Firmennamen"));

  /* ---------- Teamtest T3, T4, T5: App, frischer Browser ---------- */
  {
    const c2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const t = await c2.newPage();
    t.on("pageerror", (e) => errors.push(e.message));
    t.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const reg = async (role, name, mail, firma) => {
      if (t.url().startsWith(B)) await t.evaluate(() => { try { const d = JSON.parse(localStorage.vlori_testmodus_v1); d.session = null; localStorage.vlori_testmodus_v1 = JSON.stringify(d); } catch (e) {} });
      await t.goto(B + "registrieren.html?typ=" + role); if (firma) await t.fill("#f-firma", firma);
      await t.fill("#f-name", name); await t.fill("#f-mail", mail); await t.fill("#f-pass", "geheim123"); await t.check("#f-consent");
      await t.press("#f-pass", "Enter"); await t.waitForURL(/app\.html/); await t.waitForTimeout(600);
    };
    const out = async () => { await t.evaluate(() => { const d = JSON.parse(localStorage.vlori_testmodus_v1); d.session = null; localStorage.vlori_testmodus_v1 = JSON.stringify(d); }); };
    const as = async (mail) => { await out(); await t.goto(B + "registrieren.html?modus=login"); await t.fill("#f-mail", mail); await t.fill("#f-pass", "geheim123"); await t.press("#f-pass", "Enter"); await t.waitForURL(/app\.html/); await t.waitForTimeout(600); };
    const store = () => t.evaluate(() => JSON.parse(localStorage.vlori_testmodus_v1));
    const fillProject = async (rate) => {
      await t.fill("#p-title", "SAP MM Rollout Teamtest"); await t.selectOption("#p-client", "endkunde"); await t.selectOption("#p-role", "berater");
      await t.click('[data-pick=mods] [data-key="MM"]'); await t.fill("#p-rate", rate); await t.fill("#p-desc", "Rollout eines MM-Templates in drei Werken, Team mit fünf Personen.");
    };

    await reg("unternehmen", "Udo Firma", "t4-firma@test.de", "Alt GmbH");
    // T4-4 + T4-5 / T5-2: unsinniges Budget abgelehnt, Fokus und Markierung am Feld
    await fillProject("5"); await t.click("#pform [type=submit]"); await t.waitForTimeout(300);
    check("T4-4 Budget unter 100 € wird abgelehnt", t.url().includes("#/neu") && (await t.textContent("#e-rate")).length > 0);
    check("T4-5 Fokus und aria-invalid am fehlerhaften Feld", (await t.evaluate(() => document.activeElement.id)) === "p-rate" && (await t.getAttribute("#p-rate", "aria-invalid")) === "true" && (await t.getAttribute("#p-rate", "aria-describedby")) === "e-rate");
    await t.fill("#p-rate", "1000"); await t.click("#pform [type=submit]"); await t.waitForTimeout(800);
    const tp = (t.url().split("/projekt/")[1] || "").split("?")[0];
    const created = (await store()).projects.find((x) => x.id === tp).created_at;
    // T4-1: Bearbeiten behält das Anlagedatum
    await t.goto(B + "app.html#/projekt/" + tp + "/bearbeiten"); await t.waitForTimeout(500);
    await t.fill("#p-title", "SAP MM Rollout Teamtest neu"); await t.click("#pform [type=submit]"); await t.waitForTimeout(800);
    check("T4-1 Bearbeiten behält das Anlagedatum", (await store()).projects.find((x) => x.id === tp).created_at === created);
    // 13 passende Berater direkt in den Testspeicher legen (T4-2)
    await t.evaluate(() => {
      const d = JSON.parse(localStorage.vlori_testmodus_v1);
      for (let i = 0; i < 13; i++) d.profiles.push({ id: "seed" + i, role: "berater", name: "Seed Person" + i, modules: ["MM"], roles: ["berater"], rate: 900, visible: true });
      localStorage.vlori_testmodus_v1 = JSON.stringify(d);
    });
    await t.goto(B + "app.html#/projekt/" + tp); await t.reload(); await t.waitForTimeout(800);
    check("T4-2 Bis zu zehn passende Berater", (await t.locator("[data-act=invite]").count()) === 10, String(await t.locator("[data-act=invite]").count()));
    // T4-6: fünftes Häkchen wird abgewiesen, Knopf zählt richtig
    const cbs = t.locator("[data-cmp]");
    for (let i = 0; i < 5; i++) await cbs.nth(i).click();
    check("T4-6 Vergleich zählt höchstens vier", (await t.textContent("#cmp-btn")).trim() === "Vergleichen (4)");
    check("T5-13 Vergleichs-Häkchen mit 44 px Ziel", (await t.$eval("label:has(> [data-cmp])", (e) => e.getBoundingClientRect().height)) >= 44);
    // T4-7: neuer Firmenname landet im Projekt
    await t.goto(B + "app.html#/profil"); await t.waitForTimeout(400);
    await t.fill("#f-company", "Neu AG"); await t.click("#prof [type=submit]"); await t.waitForTimeout(800);
    check("T4-7 Firmenname wird ins Projekt übernommen", (await store()).projects.find((x) => x.id === tp).company === "Neu AG");
    check("T3-9 Unternehmensprofil markiert Konto", (await t.locator('.tabbar a[aria-current="page"]').getAttribute("href")) === "#/konto");

    await reg("berater", "Anna Bauer", "t3-anna@test.de");
    await t.check("#f-anon"); await t.fill("#f-rate", "-50"); await t.click("#prof [type=submit]"); await t.waitForTimeout(300);
    check("T3-4 Negativer Tagessatz wird abgelehnt", (await t.textContent("#e-rate")).length > 0 && (await t.evaluate(() => document.activeElement.id)) === "f-rate");
    await t.fill("#f-rate", "900"); await t.click('[data-pick=mods] [data-key="MM"]'); await t.click("#prof [type=submit]"); await t.waitForTimeout(500);
    // T5-1: Skip-Link bleibt auf der Route
    await t.goto(B + "app.html#/konto"); await t.waitForTimeout(400);
    await t.focus("#skip");
    check("T5-1 Skip-Link ist sichtbar", (await t.evaluate(() => document.activeElement.getBoundingClientRect().width)) > 40);
    await t.keyboard.press("Enter"); await t.waitForTimeout(300);
    check("T5-1 Skip-Link wechselt die Route nicht", t.url().endsWith("#/konto") && (await t.evaluate(() => document.activeElement.id)) === "view");
    check("T5-7 Tab-Leiste mit ausreichendem Kontrast", (await t.$eval('.tabbar a:not([aria-current])', (e) => getComputedStyle(e).color)) === "rgb(110, 110, 115)");
    // T3-1: zweiter Tab sieht die Anfrage aus dem ersten
    const t2 = await c2.newPage();
    await t.goto(B + "app.html#/projekt/" + tp); await t2.goto(B + "app.html#/projekt/" + tp); await t.waitForTimeout(600); await t2.waitForTimeout(600);
    await t.click("[data-act=interest]"); await t.waitForTimeout(200);
    check("T3-2 Fenster verspricht keine E-Mail vor der Freigabe", !(await t.textContent(".sheet")).includes("und Ihre E-Mail-Adresse."));
    await t.fill("#i-msg", "ERSTE"); await t.click("#i-send"); await t.waitForTimeout(600);
    await t2.click("[data-act=interest]"); await t2.waitForTimeout(200); await t2.fill("#i-msg", "ZWEITE"); await t2.click("#i-send"); await t2.waitForTimeout(600);
    const ints = (await store()).interests.filter((x) => x.project_id === tp && x.initiator === "berater");
    check("T3-1 Zwei Tabs: keine doppelte Anfrage, nichts überschrieben", ints.length === 1 && ints[0].message === "ERSTE", ints.map((x) => x.message).join());
    check("T3-5 Fehler bleibt im offenen Fenster sichtbar", (await t2.isVisible("#i-err")) && (await t2.inputValue("#i-msg")) === "ZWEITE");
    await t2.close();
    // T3-9: Projektdetail markiert „Projekte“
    check("T3-9 Projektdetail markiert Projekte", (await t.locator('.tabbar a[aria-current="page"]').getAttribute("href")) === "#/projekte");
    // T3-11 / T5-6: Fokus bleibt nach Filter auf dem Filter
    await t.goto(B + "app.html#/projekte"); await t.waitForTimeout(500);
    await t.focus('[data-filter="all"]'); await t.keyboard.press("Enter"); await t.waitForTimeout(500);
    check("T3-11 Filter behält den Fokus", (await t.evaluate(() => document.activeElement.dataset.filter)) === "all");
    check("T5-11 Projektkarten mit h2 nach h1", (await t.locator(".pcard h3").count()) === 0 && (await t.locator(".pcard h2").count()) > 0);
    // T3-8: leeres Datum gibt Rückmeldung
    await t.goto(B + "app.html#/"); await t.waitForTimeout(500);
    await t.click('[data-days="pick"]'); await t.waitForTimeout(200); await t.fill("#av-date", ""); await t.click("#av-ok");
    check("T3-8 Leeres Datum: Hinweis im Fenster", (await t.textContent("#av-err")).length > 0); await t.keyboard.press("Escape");
    // T5-3: Fokus nie unter der Tab-Leiste
    await t.goto(B + "app.html#/profil"); await t.waitForTimeout(500);
    let hidden = 0;
    for (let i = 0; i < 45; i++) {
      await t.keyboard.press("Tab");
      hidden += await t.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.height && (r.bottom > innerHeight - 64 || r.top < 52) ? 1 : 0; });
    }
    check("T5-3 Fokus nie unter Tab-Leiste oder Kopfzeile", hidden === 0, String(hidden));

    // T4-3: Übersicht des Unternehmens zeigt anonyme Initialen einmal maskiert
    await as("t4-firma@test.de");
    await t.goto(B + "app.html#/"); await t.waitForTimeout(600);
    const homeText = await t.textContent("#view");
    check("T4-3 Anonymer Name in der Übersicht richtig", homeText.includes("Berater/in A. B.") && !homeText.includes("B. A. B."));
    // T3-3: besetztes Projekt nimmt keine Anfragen
    await t.goto(B + "app.html#/projekt/" + tp); await t.waitForTimeout(600); await t.click("[data-act=toggle]"); await t.waitForTimeout(400); await t.click("#fw-ok"); await t.waitForTimeout(600);
    await reg("berater", "Carl Spät", "t3-carl@test.de");
    await t.goto(B + "app.html#/projekt/" + tp); await t.waitForTimeout(600);
    check("T3-3 Besetztes Projekt ohne Interesse-Knopf", (await t.locator("[data-act=interest]").count()) === 0);
    await c2.close();
  }
  /* ---------- Teamtest T6: Grenzfälle ---------- */
  {
    const c3 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const t = await c3.newPage();
    t.on("pageerror", (e) => errors.push(e.message));
    t.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const reg = async (role, name, mail, firma) => {
      if (t.url().startsWith(B)) await t.evaluate(() => { try { const d = JSON.parse(localStorage.vlori_testmodus_v1); d.session = null; localStorage.vlori_testmodus_v1 = JSON.stringify(d); } catch (e) {} });
      await t.goto(B + "registrieren.html?typ=" + role); if (firma) await t.fill("#f-firma", firma);
      await t.fill("#f-name", name); await t.fill("#f-mail", mail); await t.fill("#f-pass", "geheim123"); await t.check("#f-consent");
      await t.press("#f-pass", "Enter"); await t.waitForURL(/app\.html/); await t.waitForTimeout(600);
    };
    // Anonyme Beraterin mit Namen in der Überschrift
    await reg("berater", "Maria Musterfrau", "t6-maria@test.de");
    await t.fill("#f-head", "Maria Musterfrau – SAP MM Beraterin"); await t.click('[data-pick=mods] [data-key="MM"]'); await t.check("#f-anon");
    await t.click("#prof [type=submit]"); await t.waitForTimeout(500);
    await reg("unternehmen", "Udo Lang", "t6-firma@test.de", "Lang GmbH");
    await t.fill("#p-paste", "SAP MM Berater, Start 01.03., 9 Monate, Einsatzort: Köln");
    await t.click("#p-parse"); await t.waitForTimeout(300);
    check("T6-11 Startdatum ohne Jahr und Ort erkannt", /^\d{4}-03-01$/.test(await t.inputValue("#p-start")) && (await t.inputValue("#p-loc")) === "Köln");
    const longWord = "SAP-S/4HANA-Materialwirtschaftsberatungsprojektverantwortliche";
    await t.fill("#p-title", longWord); await t.selectOption("#p-client", "endkunde"); await t.selectOption("#p-role", "berater");
    await t.fill("#p-rate", "1000"); await t.fill("#p-desc", "https://example.com/" + "sehr-langer-pfad-ohne-leerzeichen-".repeat(6));
    await t.click("#pform [type=submit]"); await t.waitForTimeout(800);
    const pid6 = (t.url().split("/projekt/")[1] || "").split("?")[0];
    let wide = 0;
    for (const r of ["#/", "#/projekte", "#/projekt/" + pid6]) {
      await t.goto(B + "app.html" + r); await t.reload(); await t.waitForTimeout(500);
      wide = Math.max(wide, await t.evaluate(() => document.documentElement.scrollWidth));
    }
    check("T6-1 Lange Wörter: kein seitliches Scrollen", wide <= 390, String(wide));
    check("T6-7 Anonyme Überschrift ohne Namen", !(await t.textContent("#view")).includes("Musterfrau"));
    // T6-9 / T6-8: Doppelklicks
    await t.evaluate(() => { const b = document.querySelector("[data-act=invite]"); b.click(); b.click(); });
    await t.waitForTimeout(300);
    check("T6-9 Doppelklick öffnet nur ein Fenster", (await t.locator(".scrim").count()) === 1);
    await t.fill("#v-msg", "Hallo"); await t.click("#v-send"); await t.waitForTimeout(800);
    await t.evaluate(() => { const b = document.querySelector("[data-act=toggle]"); b.click(); b.click(); });
    await t.waitForTimeout(500);
    check("Besetzen fragt nach, mit wem", (await t.locator(".scrim").count()) === 1 && (await t.locator('input[name="fw"]').count()) >= 1);
    await t.evaluate(() => { const b = document.querySelector("#fw-ok"); b.click(); b.click(); });
    await t.waitForTimeout(800);
    const st = await t.evaluate((id) => JSON.parse(localStorage.vlori_testmodus_v1).projects.find((x) => x.id === id).status, pid6);
    check("T6-8 Doppelklick auf „Als besetzt markieren“ schaltet nur einmal", st === "besetzt", st);
    check("Besetztes Projekt bietet kein Einladen an", (await t.locator("[data-act=invite]").count()) === 0);
    // T6-12: Export für Unternehmen enthält die Anfragen
    await t.goto(B + "app.html#/konto"); await t.waitForTimeout(400);
    const [dl] = await Promise.all([t.waitForEvent("download"), t.click("[data-act=export]")]);
    const json = JSON.parse(require("fs").readFileSync(await dl.path(), "utf8"));
    check("T6-12 Datenexport des Unternehmens enthält Anfragen", json.anfragen.length === 1 && json.anfragen[0].message === "Hallo");
    // T6-2: gesperrter Speicher
    const c4 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await c4.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException("voll", "QuotaExceededError"); }; });
    const u = await c4.newPage();
    await u.goto(B + "registrieren.html"); await u.waitForTimeout(300);
    const n1 = await u.textContent("#note");
    await u.fill("#f-name", "Kein Speicher"); await u.fill("#f-mail", "t6-voll@test.de"); await u.fill("#f-pass", "geheim123"); await u.check("#f-consent");
    await u.press("#f-pass", "Enter"); await u.waitForTimeout(800);
    check("T6-2 Gesperrter Speicher: klare Meldung, kein stiller Datenverlust", /nichts speichern/.test(n1) && u.url().includes("registrieren") && /nichts speichern/.test(await u.textContent("#note")));
    await c4.close(); await c3.close();
  }

  /* ---------- Sicherheitsteam: CSP und PDF-Import ---------- */
  {
    const c6 = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const t = await c6.newPage();
    const cspErrors = [];
    t.on("console", (m) => /Content Security Policy|Refused to/.test(m.text()) && cspErrors.push(m.text()));
    t.on("pageerror", (e) => errors.push(e.message));
    // PDF erzeugen und über den Import lesen (pdf.js 6 aus vendor/, ohne eval)
    const pdfPage = await c6.newPage();
    await pdfPage.setContent("<h1>Lebenslauf</h1><p>SAP FI/CO Beraterin, S/4HANA, Tagessatz 1.050 EUR</p>");
    const pdfPath = require("path").join(require("os").tmpdir(), "vlori-cv-test.pdf");
    await pdfPage.pdf({ path: pdfPath }); await pdfPage.close();
    await t.goto(B + "registrieren.html");
    await t.fill("#f-name", "Pia Pdf"); await t.fill("#f-mail", "sec-pdf@test.de"); await t.fill("#f-pass", "geheim123"); await t.check("#f-consent");
    await t.press("#f-pass", "Enter"); await t.waitForURL(/app\.html/); await t.waitForTimeout(700);
    await t.setInputFiles("#cv-file", pdfPath); await t.waitForTimeout(2500);
    check("S3-1 PDF-Import mit pdf.js 6 unter CSP", /S\/4HANA/.test(await t.inputValue("#cv-text")) && (await t.locator('[data-pick=mods] [data-key="FI"][aria-pressed=true]').count()) === 1);
    check("S3-1 pdf.js-Version behebt CVE-2024-4367", await t.evaluate(() => import("./vendor/pdf.min.mjs").then((m) => m.version)).then((v) => Number(v.split(".")[0]) >= 5));
    // Eingeschleuster Inline-Code wird von der CSP geblockt
    const ran = await t.evaluate(() => { window.__pwned = false; const s = document.createElement("script"); s.textContent = "window.__pwned = true"; document.body.appendChild(s); return window.__pwned; });
    check("S3-2 CSP blockt eingeschleusten Inline-Code", ran === false && cspErrors.some((x) => /Refused|Content Security/.test(x)));
    for (const f of ["index.html", "registrieren.html", "app.html", "suchauftrag.html", "datenschutz.html"]) {
      const n = await (async () => { const before = cspErrors.length; await t.goto(B + f); await t.waitForTimeout(400); return cspErrors.length - before; })();
      if (n) errors.push("CSP-Verstoß auf " + f);
    }
    await c6.close();
  }

  /* ---------- Produktteam: neue Funktionen für Berater und Projektgeber ---------- */
  {
    const c5 = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const t = await c5.newPage();
    t.on("pageerror", (e) => errors.push(e.message));
    t.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const reg = async (role, name, mail, firma) => {
      if (t.url().startsWith(B)) await t.evaluate(() => { try { const d = JSON.parse(localStorage.vlori_testmodus_v1); d.session = null; localStorage.vlori_testmodus_v1 = JSON.stringify(d); } catch (e) {} });
      await t.goto(B + "registrieren.html?typ=" + role); if (firma) await t.fill("#f-firma", firma);
      await t.fill("#f-name", name); await t.fill("#f-mail", mail); await t.fill("#f-pass", "geheim123"); await t.check("#f-consent");
      await t.press("#f-pass", "Enter"); await t.waitForURL(/app\.html/); await t.waitForTimeout(600);
    };
    const as = async (mail) => {
      await t.evaluate(() => { const d = JSON.parse(localStorage.vlori_testmodus_v1); d.session = null; localStorage.vlori_testmodus_v1 = JSON.stringify(d); });
      await t.goto(B + "registrieren.html?modus=login"); await t.fill("#f-mail", mail); await t.fill("#f-pass", "geheim123"); await t.press("#f-pass", "Enter"); await t.waitForURL(/app\.html/); await t.waitForTimeout(600);
    };
    // Projektgeber: Ausschreibung mit Stundensatz, ohne Auftraggeber
    await reg("unternehmen", "Pia Geber", "pt-firma@test.de", "Geber AG");
    await t.fill("#p-paste", "SAP MM Berater (m/w/d) für S/4HANA\nStundensatz bis 120 €/h, Start 01.03.2027, 80 % Auslastung, Einsatzort: Köln");
    await t.click("#p-parse"); await t.waitForTimeout(300);
    check("P2-1 Stundensatz wird in Tagessatz umgerechnet", (await t.inputValue("#p-rate")) === "960" && /Stunde/.test(await t.textContent("#rate-hint")));
    check("P2-5 Nicht erkannte Pflichtfelder werden genannt", /Nicht erkannt: .*Auftraggeber/.test(await t.textContent("#view")));
    check("P2-6 (m/w/d) nicht im Titel", (await t.inputValue("#p-title")) === "SAP MM Berater für S/4HANA");
    await t.selectOption("#p-client", "endkunde"); await t.fill("#p-rate", "150");
    await t.fill("#p-desc", "Einführung von S/4HANA MM in zwei Werken mit Rollout-Team.");
    await t.click("#pform [type=submit]"); await t.waitForTimeout(400);
    check("P2-1 Budget unter 300 € wird hinterfragt", (await t.locator("#lr-fix").count()) === 1);
    await t.click("#lr-fix"); await t.waitForTimeout(400); await t.fill("#p-rate", "1000");
    await t.click("#pform [type=submit]"); await t.waitForTimeout(800);
    const pp = (t.url().split("/projekt/")[1] || "").split("?")[0];
    // Berater mit fast leerem Profil
    await reg("berater", "Lena Leer", "pt-lena@test.de");
    await t.selectOption("#f-role1", "berater");
    check("P5-8 Hauptrolle als eigenes Feld", (await t.locator("#f-role2").count()) === 1);
    for (const k of ["s4", "cloud", "ecc", "migration"]) await t.click('[data-pick=rels] [data-key="' + k + '"]');
    check("P5-8 Höchstens drei Releases", (await t.locator('[data-pick=rels] [aria-pressed=true]').count()) === 3);
    await t.click('[data-pick=rels] [data-key="cloud"]'); await t.click('[data-pick=rels] [data-key="migration"]');
    // P1-1: ungespeicherte Änderungen
    check("P1-1 Speichern-Leiste nach Änderung", await t.locator(".savebar.on").isVisible());
    await t.click('.tabbar a[href="#/projekte"]'); await t.waitForTimeout(400);
    check("P1-1 Rückfrage vor dem Verwerfen", (await t.locator("#d-stay").count()) === 1 && t.url().includes("#/profil"));
    await t.click("#d-stay"); await t.waitForTimeout(350);
    await t.click('[data-pick=mods] [data-key="MM"]'); await t.click("#prof [type=submit]"); await t.waitForTimeout(800);
    check("P1-2 Nächster Schritt nach dem Speichern", /offene[sn]? Projekt/.test(await t.textContent("#saved-next")));
    // P1-4, P1-5, P4-7 im Projekt
    await t.goto(B + "app.html#/projekt/" + pp); await t.reload(); await t.waitForTimeout(700);
    check("P1-4 Fehlende Angabe mit Link zum Profilfeld", (await t.locator('.reasons a[href^="#/profil?feld="]').count()) >= 1);
    check("P4-7 Aktion mobil in Daumenreichweite", await t.locator(".ctabar").isVisible());
    await t.click(".ctabar [data-act=interest]"); await t.waitForTimeout(300);
    check("P1-5 Hinweis bei fast leerem Profil", await t.locator("#i-thin").isVisible());
    await t.click("#i-send"); await t.waitForTimeout(700);
    check("P1-3 So geht es weiter nach der Anfrage", (await t.locator("ol.steps li").count()) === 3);
    await t.goto(B + "app.html#/"); await t.waitForTimeout(600);
    check("P1-11 Übersicht zeigt den Stand der Anfrage", /Wartet auf Antwort/.test(await t.textContent("#view")));
    check("P5-6 So steigt Ihr Score mit Link zum Feld", /So steigt Ihr Score/.test(await t.textContent("#view")) && (await t.locator('a[href^="#/profil?feld="]').count()) >= 1);
    // Unternehmen: Kennzahlen, Gründe, Freigabe mit Notiz
    await as("pt-firma@test.de");
    await t.goto(B + "app.html#/projekte"); await t.waitForTimeout(600);
    check("P2-9 Meine Projekte zeigt, was wartet", /1 wartet auf Sie/.test(await t.textContent("#view")));
    await t.goto(B + "app.html#/projekt/" + pp); await t.waitForTimeout(700);
    check("P2-2 Gründe zum Score sichtbar", (await t.locator("details.why summary").first().textContent()).startsWith("Warum"));
    await t.click("[data-act=accept]"); await t.waitForTimeout(800);
    check("P2-8 Nach Freigabe: E-Mail schreiben", (await t.locator('a[href^="mailto:"]').first().getAttribute("href")).includes("subject="));
    await t.fill("[data-note]", "Gespräch Dienstag"); await t.locator("[data-note]").blur(); await t.waitForTimeout(500);
    await t.reload(); await t.waitForTimeout(700);
    check("P2-8 Interne Notiz bleibt erhalten", (await t.inputValue("[data-note]")) === "Gespräch Dienstag");
    // Besetzen schließt offene Einladung, Berater sieht „Projekt besetzt“
    await reg("berater", "Kai Kurz", "pt-kai@test.de");
    await t.click('[data-pick=mods] [data-key="MM"]'); await t.click("#prof [type=submit]"); await t.waitForTimeout(500);
    await t.goto(B + "app.html#/projekt/" + pp); await t.reload(); await t.waitForTimeout(600);
    await t.click(".card [data-act=interest]"); await t.waitForTimeout(300); await t.click("#i-send"); await t.waitForTimeout(600);
    await as("pt-firma@test.de");
    await t.goto(B + "app.html#/projekt/" + pp); await t.waitForTimeout(700);
    await t.click('[data-act=decline]'); await t.waitForTimeout(300);
    check("P4-4 Absagen fragt nach", (await t.locator("#dc-ok").count()) === 1); await t.click("[data-close]"); await t.waitForTimeout(350);
    await t.click("[data-act=toggle]"); await t.waitForTimeout(300); await t.click("#fw-ok"); await t.waitForTimeout(800);
    await as("pt-kai@test.de");
    await t.goto(B + "app.html#/projekt/" + pp); await t.waitForTimeout(700);
    check("P3-2 Antwortverhalten des Unternehmens sichtbar", /Antwortverhalten/.test(await t.textContent("#view")));
        check("P2-4 Besetzen schließt offene Anfragen", /Projekt besetzt/.test(await t.textContent("#view")) && (await t.locator("#similar").count()) === 1);
    await c5.close();
  }

  await p.goto(B + "registrieren.html?modus=login"); await p.waitForTimeout(300);
  await p.fill("#f-mail", "irgendwer@test.de"); await p.click("#forgot"); await p.waitForTimeout(300);
  check("P4-10 Passwort vergessen mit ehrlichem Hinweis im Testmodus", /Testmodus/.test(await p.textContent("#note")));
  await p.goto(B + "registrieren.html"); await p.waitForTimeout(300);
  check("T5-8 Links im Einwilligungstext unterstrichen", (await p.$eval(".consent a", (e) => getComputedStyle(e).textDecorationLine)) === "underline");

  /* ---------- Desktop und reduzierte Bewegung ---------- */
  await p.setViewportSize({ width: 1280, height: 860 });
  for (const pg of ["index.html", "app.html#/", "app.html#/projekt/" + pid]) {
    await p.goto(B + pg); await p.waitForTimeout(400);
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    check(`1280 px ${pg.split("#")[0]}: kein seitliches Scrollen`, w <= 1280, String(w));
  }
  const rm = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const q = await rm.newPage();
  for (const pg of ["index.html", "suchauftrag.html"]) {
    await q.goto(B + pg); await q.waitForTimeout(300);
    const hidden = await q.evaluate(() => [...document.querySelectorAll(".reveal")].filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    check(`Reduzierte Bewegung ${pg}: alles sichtbar`, hidden === 0, String(hidden));
  }

  check("Keine Konsolenfehler", !errors.length, errors.join(" | ").slice(0, 300));
  await browser.close();
})()
  .catch((e) => check("Testlauf ohne Abbruch", false, e.message))
  .finally(() => {
    const failed = results.filter((r) => !r.ok);
    for (const r of results) console.log(`${r.ok ? "ok  " : "FEHL"} ${r.name}${r.info && !r.ok ? " · " + r.info : ""}`);
    console.log(`\n${results.length - failed.length} von ${results.length} Prüfungen bestanden`);
    process.exit(failed.length ? 1 : 0);
  });
