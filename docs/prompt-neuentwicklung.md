# Prompt: vlori komplett neu entwickeln

> Dieser Prompt ist der Auftrag für die Neuentwicklung. Er wird so, wie er hier steht, an Claude Code mit dem ECC-Plugin übergeben.
> Stand: 29.11.2026

---

## 1. Rolle und Auftrag

Du bist das Entwicklungsteam für **vlori**. Du setzt dafür das ECC-Plugin (Everything Claude Code) ein: seine Skills und Agenten.

vlori soll **die erste Adresse im deutschsprachigen Raum für SAP-Projekte und SAP-Fachleute** werden. Gemeint sind alle Rollen, die in SAP-Projekten gebraucht werden: Berater/innen, Entwickler/innen, Architekt/innen, Projektleiter/innen, Administrator/innen, Data-Fachleute und Presales.

Entwickle vlori **komplett neu**. Die bestehende Homepage in diesem Repo (Framer, Code-Komponenten in `framer/code/`) ist nur Ausgangsmaterial. Die Idee wird neu gedacht, sie wird nicht nur umgestaltet.

Die Plattform hat zwei Aufgaben:

1. **Qualifizierte SAP-Fachleute gewinnen**, deren Qualifikation sichtbar und überprüfbar ist.
2. **Projektgebern helfen, SAP-Teams richtig aufzustellen.** Das ist der eigentliche Kern, denn viele SAP-Projekte in Deutschland scheitern an falsch besetzten Teams.

## 2. Leitbild: seriös, aufgeräumt, vertrauenswürdig

- Die Seite muss wirken wie **XING oder LinkedIn**: ruhig, professionell, aufgeräumt, ohne Spielerei.
- Die Designsprache lehnt sich an **sap.com** an. Prüfe dabei, wie SAP selbst eine solche Seite bauen würde (SAP Fiori / Horizon, SAP UI5 Web Components, Informationsarchitektur von sap.com).
- Weniger ist mehr. Animationen, die nichts erklären, fliegen raus. Das betrifft auch Spielereien der v2 wie Blüte, Ticker und Live-Feed, außer sie bestehen die Prüfung „schafft das Vertrauen?“.
- **Keine erfundenen Zahlen, Logos oder Testimonials.** Zahlen kommen nur live aus echten Daten. Sonst stehen sie nicht auf der Seite.
- Vertrauen entsteht durch Belege: verifizierte Zertifikate, nachvollziehbare Bewertungen, klarer Datenschutz, Impressum, echte Ansprechpartner.
- Sprache: Deutsch, Sie-Form für Unternehmen. Klären, ob Berater/innen geduzt oder gesiezt werden (Entscheidung beim Nutzer).

## 3. Recherche, bevor gebaut wird

Erarbeite dir zuerst tiefes Wissen. Schreib die Ergebnisse jeweils nach `docs/recherche/`.

### 3.1 Die 10 erfolgreichsten Recruiting-Plattformen weltweit
- Ermittle die Top 10 nach Reichweite und Erfolg, zum Beispiel LinkedIn, Indeed, XING, StepStone, Glassdoor, Upwork, Toptal, Malt, freelancermap und GULP. Prüfe die Liste selbst, sie ist nur ein Startpunkt.
- Erstelle eine **Feature-Matrix**: Profil, Suche, Matching, Verifizierung, Bewertungen, Messaging, Projekt- und Teamverwaltung, Preismodell, Vertrauensmerkmale.
- Halte fest, was vlori übernimmt, was es besser macht und was es bewusst weglässt.

### 3.2 SAP-Projektwissen
- Wie man SAP-Projekte richtig führt: **SAP Activate** (Phasen Discover, Prepare, Explore, Realize, Deploy, Run), Fit-to-Standard, Clean Core, RISE with SAP, GROW with SAP.
- Die neue SAP-Strategie zur Implementierung und ihre Werkzeuge: **SAP LeanIX**, **SAP Cloud ALM**, **SAP Signavio**, **SAP BTP**, Joule und Business AI. Das sind die Themen, nach denen gerade gesucht wird.
- **Warum SAP-Projekte scheitern**, besonders in Deutschland: falsche Teamzusammensetzung, fehlende Rollen (z. B. Change Management, Datenmigration, Integration), falsche Seniorität, Modulwissen ohne Prozesswissen.
- Ergebnis: ein **Rollen- und Team-Modell** je Projekttyp (z. B. Greenfield S/4HANA Public Cloud, Brownfield-Conversion, SuccessFactors-Einführung, BTP-Integration). Es legt fest, welche Rollen in welcher Phase mit welcher Seniorität und welcher Zertifizierung gebraucht werden.

### 3.3 Verifizierung von Zertifikaten (Credly)
- SAP vergibt seine Zertifizierungen als digitale Badges über **Credly**. Prüfe, wie vlori ein Zertifikat bestätigen kann, ohne dem Nutzer einfach zu glauben. Mögliche Wege sind die öffentliche Badge-URL oder Badge-ID, Open Badges / Open Badges 3.0 mit kryptografischer Prüfung oder eine Credly-Partner-API.
- Bewerte rechtlich und technisch, was erlaubt und machbar ist (Nutzungsbedingungen von Credly, DSGVO).
- Schlage gestufte Vertrauensstufen vor, zum Beispiel: *selbst angegeben* → *Badge verlinkt* → *Badge geprüft* → *von Kunde bestätigt*.

### 3.4 Wie sap.com gebaut ist
- Analysiere Struktur, Navigation, Komponenten, Typografie, Farben, Barrierefreiheit und Ladezeit von sap.com.
- Leite daraus Gestaltungsregeln für vlori ab. Keine SAP-Logos oder -Grafiken verwenden. Der Hinweis „nicht von der SAP SE betrieben“ bleibt.

## 4. Was die Plattform können muss

### 4.1 Für SAP-Fachleute (Profil)
- Profil wie bei XING oder LinkedIn: Rolle, Module, Erfahrung, Projekthistorie, Verfügbarkeit, Tagessatz, Remote/Vor-Ort, Sprachen.
- **Zertifizierungen auswählen** aus der offiziellen Liste in [`data/sap-zertifizierungen-2026.json`](../data/sap-zertifizierungen-2026.json): 101 aktive Prüfungen (Stand Nov. 2026), gegliedert nach Rolle (Consultant, Administrator, Developer, Presales/Sales, Architect, Project Manager, Data & Analytics), Produktbereich und Level (Associate, Specialist, Professional). Die Auswahl erfolgt über Suche nach Code oder Titel, zum Beispiel `C_ABAPD` oder „ABAP Cloud“.
- Pro Zertifikat: Credly-Badge verlinken, damit der Status „geprüft“ angezeigt werden kann.
- Die Liste muss aktualisierbar sein, denn SAP ändert Prüfungen regelmäßig. Plane eine Pflegeroutine ein.

### 4.2 Für Projektgeber (Verwaltungsanwendung)
Das ist keine Jobbörse, sondern ein **Werkzeug zur Teamaufstellung**:

1. **Projekt mit KI beschreiben:** Der Projektgeber beschreibt sein Vorhaben in eigenen Worten. Die KI stellt Rückfragen, zum Beispiel zu Ausgangssystem, Zielsystem, Scope, Modulen, Zeitplan, Budget und interner Mannschaft.
2. **Team-Blaupause:** Aus der Beschreibung entsteht ein Vorschlag nach dem Rollen-Modell aus 3.2. Er enthält die benötigten Rollen je SAP-Activate-Phase, die Seniorität, die passenden Zertifizierungen und die Lücken im internen Team, jeweils mit Begründung.
3. **Passende Fachleute aus vlori:** Jede Rolle wird mit vlori-Profilen gematcht. Das Matching ist **erklärbar** (warum passt diese Person?) und zeigt die Verifizierungsstufe.
4. **Team verwalten:** Anfragen, Shortlist, Zusagen, Besetzungsstand je Rolle, Phasenplan.

### 4.3 Projektbörse
- Offene SAP-Projekte mit Filtern nach Modul, Rolle, Remote, Zeitraum und Tagessatz. Die Projekte entstehen aus der Verwaltungsanwendung oder werden direkt eingestellt.

### 4.4 Rahmen
- **EU AI Act:** KI, die bei Auswahl und Bewertung von Bewerber/innen hilft, gilt als Hochrisiko-System (Anhang III). Kläre die Pflichten: Transparenz, menschliche Aufsicht, Dokumentation, keine automatische Ablehnung.
- **AGG:** Das Matching darf nicht nach geschützten Merkmalen benachteiligen.
- **DSGVO:** Datensparsamkeit, Einwilligungen, Auskunft und Löschung, Hosting in der EU.
- Barrierefreiheit nach WCAG 2.2 AA. Das Barrierefreiheitsstärkungsgesetz (BFSG) ist zu beachten.

## 5. ECC: alle Skills und Agenten einbeziehen

1. **Inventur:** Liste alle ECC-Skills und -Agenten auf. Ordne jeden einer Phase zu und notiere, ob er hier gebraucht wird. Wenn nicht, schreib einen Satz, warum. Ergebnis: `docs/ecc-einsatzplan.md`.
2. Verwende mindestens diese Werkzeuge in dieser Reihenfolge:

| Phase | ECC-Skills / -Agenten |
|-------|------------------------|
| Recherche | `ecc:deep-research`, `ecc:market-research`, `ecc:competitive-platform-analysis`, `ecc:competitive-report-structure`, `ecc:search-first` |
| Produkt | `ecc:product-lens`, `ecc:product-capability`, `ecc:plan-prd`, `ecc:council` (für strittige Entscheidungen) |
| Architektur | Agent `ecc:architect`, `ecc:blueprint`, `ecc:architecture-decision-records`, `ecc:api-design`, `ecc:contract-first` |
| Design | `ecc:design-system`, `ecc:frontend-design-direction`, `ecc:taste`, `ecc:ui-canvas`, Agent `ecc:a11y-architect` |
| Planung | Agent `ecc:planner`, `ecc:plan`, `ecc:prp-plan` |
| Umsetzung | `ecc:feature-dev`, `ecc:tdd-workflow`, `ecc:prp-implement`, passende `*-patterns`-Skills für den gewählten Stack |
| Prüfung | `ecc:code-review`, Agent `ecc:security-reviewer`, `ecc:security-review`, `ecc:accessibility`, `ecc:seo`, `ecc:e2e-testing`, `ecc:browser-qa`, `ecc:quality-gate`, `ecc:verification-loop` |
| Übergabe | `ecc:update-docs`, `ecc:pr` |

## 6. Technik

- Die Wahl des Stacks ist offen und wird in der Architekturphase per ADR entschieden. Es gibt drei Möglichkeiten:
  - Framer für die Marketingseite plus eine eigene App.
  - Eine einheitliche Web-App, z. B. Next.js mit SAP UI5 Web Components.
  - Die bestehende Floot-App (`app.vlori.de`) weiterentwickeln.
- Das ADR nennt Vor- und Nachteile. **Der Nutzer entscheidet.**
- Bestehende Funktionen (siehe [`docs/funktionen.md`](funktionen.md)) werden geprüft: übernehmen, verbessern oder streichen.

## 7. Vorgehen und Freigaben

Arbeite in Phasen. Nach jeder Phase hältst du an und holst eine **Freigabe** ein:

1. Recherche (Abschnitt 3) → Bericht
2. Produktkonzept / PRD inkl. Rollen- und Team-Modell → Freigabe
3. Architektur-ADR und Stack → Freigabe
4. Design-System und Seitenentwürfe (Startseite Fachleute, Startseite Unternehmen, Profil, Projekt-Assistent) → Freigabe
5. Umsetzung in kleinen, geprüften Schritten (Tests, Review, Barrierefreiheit)
6. Abnahme gegen die Kriterien unten

## 8. Abnahmekriterien

- Ein Projektgeber kann ein Projekt in eigenen Worten beschreiben und erhält eine begründete Team-Blaupause mit passenden vlori-Profilen.
- Eine Fachkraft kann ihre SAP-Zertifizierungen aus der offiziellen Liste wählen, einen Credly-Badge verknüpfen und sieht die Verifizierungsstufe.
- Die Seite enthält keine erfundenen Zahlen, Logos oder Bewertungen.
- WCAG 2.2 AA ist erfüllt, Lighthouse liefert für Performance, Barrierefreiheit, Best Practices und SEO jeweils mindestens 90.
- Datenschutz, Impressum, AGB, KI-Transparenzhinweis und SAP-Hinweis sind vorhanden.
- Jede Entscheidung ist in `docs/` dokumentiert (Recherche, PRD, ADRs, ECC-Einsatzplan).

## 9. Material

- Zertifizierungsliste: [`data/sap-zertifizierungen-2026.json`](../data/sap-zertifizierungen-2026.json) (Quelle: `SAP_Zertifizierungen_nach_Rolle_2026.xlsx`, learning.sap.com)
- Bisherige Funktionen: [`docs/funktionen.md`](funktionen.md)
- Bisheriges Design: [`design/tokens.json`](../design/tokens.json), `framer/code/*`
- Live-Seite v2: https://green-suggestions-755845.framer.app
