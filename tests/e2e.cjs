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
