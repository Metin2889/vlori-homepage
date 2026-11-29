# SAP-Projektwissen: Vorgehen, Scheitern, Team-Modell
*Stand: 29.11.2026 | Quellen: 18 | Vertrauen: hoch für Studienzahlen (Horváth, DSAG, ISG), mittel für das Team-Modell (abgeleitet aus SAP-Learning-Material und Praxisquellen)*

## Kurzfassung
- **Der Markt drängt:** Die Standardwartung für SAP ECC endet Ende 2027. Laut DSAG-Investitionsreport 2026 setzen noch **54 %** der Unternehmen ECC oder die Business Suite ein. Nur **37 %** wollen bis Ende 2027 migrieren, **49 %** verlängern die Wartung bis 2030. Als Grund nennen sie ausdrücklich den **Fachkräftemangel** ([The Register](https://www.theregister.com/2026/02/27/dsag_ecc_sap/), [Computerwoche](https://www.computerwoche.de/article/4138321/wirtschaftlicher-druck-macht-sap-anwender-pragmatischer.html)).
- **Projekte laufen aus dem Ruder:** Bei über 60 % der S/4HANA-Transformationen weichen Budget, Zeitplan oder Ergebnisqualität ab. Sie dauern im Schnitt **30 % länger**, und unter 10 % der Unternehmen mit abgeschlossener Umstellung haben den Zeitplan gehalten ([Horváth 2025](https://www.horvath-partners.com/en/press/detail/study-shows-sap-s-4hana-transformations-rarely-go-as-planned-60-percent-exceed-budget-and-schedule-two-thirds-dissatisfied-with-result-quality), [heise](https://heise.de/-10325977)).
- **Die Ursache ist die Besetzung:** **Drei Viertel** der befragten Führungskräfte sagen, dass Auswahl und Verfügbarkeit von Projektleitung und Team im Vorfeld nicht genug Aufmerksamkeit bekommen haben. Der Studienleiter sieht viele Probleme in einem **falschen Programm-Setup** ([Computerwoche](https://www.computerwoche.de/article/3851434/sap-anwender-kampfen-mit-s4-hana-migration.html), [netzwoche](https://www.netzwoche.ch/news/2025-03-25/6-von-10-s4hana-transformationen-verfehlen-budget-oder-zeitplan)).
- **Das bestätigt die These von vlori:** Ein Werkzeug, das Teams *vor dem Start* nach Methode richtig aufstellt, setzt genau an der meistgenannten Ursache an.

## 1. Wie SAP-Projekte heute geführt werden

### 1.1 SAP Activate
Sechs Phasen ([SAP](https://www.sap.com/products/erp/activate-methodology.html), [LeverX](https://leverx.com/blog/what-is-sap-activate)):

| Phase | Inhalt | Typische Ergebnisse |
|-------|--------|---------------------|
| **Discover** | Wert, Scope, Business Case | Zielbild, Lösungsauswahl, grobe Roadmap |
| **Prepare** | Plan, Team, Governance, Systeme | Projektplan, Team besetzt, Kick-off |
| **Explore** | **Fit-to-Standard**-Workshops | Delta-Backlog, Lösungsdesign |
| **Realize** | Konfiguration, Erweiterungen, Datenmigration, Tests in Sprints | Getestete Lösung, migrierte Daten |
| **Deploy** | Cutover, Schulung, Go-live | Produktivsystem |
| **Run** | Betrieb, Verbesserung | Hypercare, kontinuierliche Innovation |

Für vlori ist entscheidend: **Das Team wird in *Prepare* festgelegt, gebraucht wird es aber phasenweise unterschiedlich.** Fit-to-Standard-Workshops leiten Konfigurationsexpert/innen der Fachbereiche zusammen mit Key Usern des Kunden ([SAP Learning](https://learning.sap.com/courses/implementing-sap-s-4hana-cloud-public-edition/discussing-roles-and-responsibilities)).

### 1.2 SAP Cloud ALM
Wer in Cloud ALM ein Projekt anlegt, wählt eine Activate-Roadmap. Cloud ALM lädt dann Phasen, Deliverables, Aufgaben und Prozessmodelle, und **Aufgaben werden nach Rollen verteilt** ([acbaltica](https://acbaltica.com/press/sap-cloud-alm-for-lifecycle-management/)). Eine Quelle sagt, Cloud ALM sei bei RISE und GROW enthalten, werde aber oft nicht aktiviert. Diese Aussage stammt nur aus einer Quelle und ist ungeprüft.
→ **Idee für vlori:** Die Team-Blaupause in Rollen und Phasen ausgeben, die zu Cloud ALM passen. Ein Export oder eine Integration lässt sich später prüfen.

### 1.3 Clean Core
Erweiterungen werden in vier Stufen eingeordnet ([SAP](https://www.sap.com/uk/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html), [ASUG](https://www.asug.com/insights/sap-updates-clean-core-guidance-to-help-customers-clarify-extensibility-criteria), [news.sap.com](https://news.sap.com/2025/08/extend-sap-s4hana-cloud-right-way-clean-clear/)):
- **A:** ABAP Cloud on-stack oder side-by-side auf **BTP**. Das ist das Ziel für alles Neue.
- **B:** Klassisches ABAP mit stabilen, freigegebenen APIs. Gilt als clean.
- **C:** Greift auf interne Objekte zu. Gilt als bedingt clean, das Risiko liegt bei Upgrades.
- **D:** Klassische Modifikationen. Nicht clean.

→ Für vlori heißt das: **Entwickler/innen werden nach Clean-Core-Kompetenz gesucht.** Gefragt sind ABAP Cloud/RAP (Zertifikat `C_ABAPD`), CAP (`C_CPE`), Integration Suite (`C_CPI`) und SAP Build (`C_LCNC`). Wer nur klassisches ABAP beherrscht, passt immer weniger.

### 1.4 Business Transformation Management: LeanIX, Signavio, WalkMe
SAP bündelt drei Zukäufe zu einer „agent-led toolchain“ ([SAP BTM](https://www.sap.com/products/business-transformation-management.html), [news.sap.com 11/2026](https://news.sap.com/2026/11/successful-sap-transformation-business-processes/)):
- **SAP LeanIX:** Unternehmensarchitektur und Anwendungsportfolio. Welche Systeme gibt es, was wird abgelöst? (Zertifikat `C_LIXEA`)
- **SAP Signavio:** Prozessanalyse und Process Mining. Wie laufen die Prozesse wirklich? (`C_SIGPM`, `C_SIGDA`, `C_SIGBT`)
- **WalkMe:** Digital Adoption. Die Nutzer/innen werden im neuen System geführt. (`C_WME`)

Joule-Agenten sollen zwischen den Werkzeugen Aktionen auslösen. Dazu kommen KI-Agenten für RISE (Altsystem-Analyse, Code-Bereinigung, Tests) ([SAP User Groups](https://events.sap.com/sap-user-groups/en_us/signavio.html)). Die passende Zertifizierung heißt `C_SIGVT` („RISE with SAP Transformation, Agent-Led Toolchain“).
→ **Das sind die neuen Rollen, die Projektgeber oft nicht auf dem Schirm haben:** Enterprise Architect (LeanIX), Process Analyst (Signavio), Adoption Lead (WalkMe). Die Team-Blaupause von vlori sollte sie vorschlagen.

## 2. Warum SAP-Projekte scheitern

| Ursache | Beleg |
|---------|-------|
| Auswahl und Verfügbarkeit von Projektleitung und Team bekommen zu wenig Aufmerksamkeit | 3/4 der Führungskräfte ([Horváth](https://www.horvath-partners.com/en/press/detail/study-shows-sap-s-4hana-transformations-rarely-go-as-planned-60-percent-exceed-budget-and-schedule-two-thirds-dissatisfied-with-result-quality)) |
| Die Projektleitung ist nicht optimal besetzt | 20 % als Problemursache ([Computerwoche](https://www.computerwoche.de/article/3851434/sap-anwender-kampfen-mit-s4-hana-migration.html)) |
| Komplexität und Ressourcen werden unterschätzt, eigene Kompetenz überschätzt | Horváth |
| Falsches Programm-Setup | Horváth, Studienleiter Daxböck |
| Scope wächst, interne Ressourcen fehlen | ~60 % hinter Plan ([ISG via asap.bg](https://www.asap.bg/en-us/about-asap/blog-asap/study-most-sap-migrations-fail-already-in-the-planning-phase)) |
| Unklare Verantwortung zwischen Systemintegrator, SAP und Spezialpartnern | ([intellectt](https://www.intellectt.com/insights/blog/why-most-sap-implementations-fail-and-how-to-fix-them)), Einzelquelle |
| Fachkräftemangel als Grund, die Migration zu verschieben | DSAG 2026 |

**Typische Besetzungsfehler** (aus den Quellen abgeleitet, keine Einzelzahl):
1. Es gibt **keine eigene Rolle für Datenmigration**, obwohl SAP Activate dafür einen ganzen Workstream vorsieht (Data Migration Architect, Developer, Business Data Owner) ([SAP Learning](https://learning.sap.com/courses/discovering-sap-activate-implementation-tools-and-methodology/discovering-the-workstreams)).
2. Es fehlt **Change Management**. SAP hat dafür eine eigene Zertifizierung (`C_OCM`).
3. **Modulberater ohne End-to-End-Prozesswissen** besetzen Querschnittsrollen (vgl. `C_IEE2E`).
4. Integration und Architektur werden nur „nebenbei“ vom erweiterten Team abgedeckt ([SAP Learning](https://learning.sap.com/courses/implementing-sap-s-4hana-cloud-public-edition/describing-key-stakeholders)).
5. Ein **schwacher Data Migration Lead lässt sich teils durch einen starken Master Data Lead ausgleichen**, und umgekehrt. Rollen hängen also voneinander ab ([SAP Blog](https://blogs.sap.com/2022/04/04/sap-s-4hana-data-migration-success/)).

## 3. Rollen- und Team-Modell (Entwurf für vlori)

Grundlage sind die SAP-Activate-Workstreams, die Zertifizierungsliste in `data/sap-zertifizierungen-2026.json` und die Ursachen oben. **Das Modell ist ein Vorschlag und muss in Phase 2 mit SAP-Praktiker/innen geprüft werden.**

### 3.1 Kernrollen und passende Zertifizierungen

| Rolle | Wann gebraucht (Phase) | Passende Zertifizierungen |
|-------|------------------------|---------------------------|
| Programm-/Projektleitung | Discover → Run | `C_ACT`, `E_ACTAI`, `C_S4PM`, `C_S4PM2` |
| Enterprise Architect | Discover, Prepare | `P_SAPEA`, `C_LIXEA` |
| Business Process / Transformation Analyst | Discover, Explore | `C_SIGPM`, `C_SIGBT`, `C_SIGDA` |
| Solution Architect (End-to-End) | Prepare → Deploy | `C_IEE2E`, `E_S4CPE`, `C_S4CPB` |
| Modulberater/in (FI, CO, MM, SD, PP, EWM, TM …) | Explore → Deploy | z. B. `C_TS4FI`, `C_S4CFI`, `C_TS4CO`, `C_TS452`, `C_S4EWM` |
| Entwickler/in Clean Core (ABAP Cloud, CAP) | Realize | `C_ABAPD`, `C_CPE`, `C_LCNC` |
| Integration Architect/Developer | Explore → Deploy | `C_CPI` |
| Fiori/UX | Realize | `C_FIORD`, `C_FIOAD` |
| Datenmigration und Stammdaten | Prepare → Deploy | `C_MDG`, `E_S4CON` (Brownfield) |
| Basis / Technik / Security | Prepare → Run | `C_DBADM`, `C_SEC`, `C_ADBTP` |
| Testmanagement | Realize, Deploy | keine eigene SAP-Zertifizierung, nach Erfahrung bewerten |
| Change Management und Schulung | Prepare → Run | `C_OCM`, `C_WME` |
| RISE / Transformation Lead | Discover → Realize | `C_RISME`, `C_SIGVT`, `C_STC` |
| Daten und Analytics | Realize, Run | `C_SAC`, `C_BW4H`, `C_HAMOD`, `C_BCBDC` |

### 3.2 Blaupausen nach Projekttyp

| Projekttyp | Pflichtrollen | Oft vergessen |
|------------|---------------|---------------|
| **Greenfield S/4HANA Cloud Public** | Projektleitung (Activate), Solution Architect Public, Modulberater nach Scope, Integration, Change | Change Management, Testmanagement, Process Analyst (Signavio) |
| **Greenfield S/4HANA Private / RISE** | wie oben + Basis/Technik, Clean-Core-Entwicklung, RISE-Lead | Enterprise Architect (LeanIX), Datenmigration |
| **Brownfield-Conversion (ECC → S/4HANA)** | Conversion-Spezialist (`E_S4CON`), Basis, Entwicklung (Custom-Code-Bereinigung), Modulberater, Test | Custom-Code-Analyse nach Clean Core, Datenbereinigung, Process Mining vorab |
| **SuccessFactors-Einführung** | Projektleitung, Berater je Modul (`C_THR*`), Integration (EC ↔ Payroll), Datenmigration | Payroll (`C_HRHPC`), Datenschutz/Betriebsrat, Change |
| **BTP-Integration / Erweiterung** | Integration Architect, CAP- oder ABAP-Cloud-Entwicklung, Security | Betriebskonzept, Clean-Core-Governance |

### 3.3 Regeln für die KI-Team-Blaupause (Vorschlag)
1. **Projekttyp erkennen**, und zwar aus Ausgangs- und Zielsystem (ECC → S/4 = Brownfield).
2. **Pflichtrollen** aus der Tabelle vorschlagen, „oft vergessene“ Rollen ausdrücklich nennen und begründen.
3. **Bedarf je Phase** angeben, nicht nur Köpfe. Beispiel: Datenmigration ab Prepare, mit Spitze in Realize.
4. **Interne Mannschaft abfragen** und nur Lücken extern besetzen.
5. **Seniorität** je Rolle angeben. Projektleitung und Architekt brauchen Senior-Level. Hier liegt laut Horváth der Hebel.
6. **Jede Empfehlung begründen** und den Menschen entscheiden lassen (EU AI Act).

## 4. Lücken
- Die TU-Berlin-ERP-Studie 2026 wurde nur im Snippet gesehen und muss gelesen werden.
- Es gibt keine Primärquelle zu einer Änderung an SAP Activate im Jahr 2026.
- Für Testmanagement gibt es keine SAP-Zertifizierung. Hier zählen Erfahrung und Referenzen.
- Das Team-Modell ist abgeleitet. Es muss mit 3 bis 5 erfahrenen SAP-Projektleiter/innen validiert werden (Vorschlag für Phase 2).

## Quellen
1. [Horváth: S/4HANA-Transformationen selten nach Plan](https://www.horvath-partners.com/en/press/detail/study-shows-sap-s-4hana-transformations-rarely-go-as-planned-60-percent-exceed-budget-and-schedule-two-thirds-dissatisfied-with-result-quality)
2. [Computerwoche: SAP-Anwender kämpfen mit S/4HANA-Migration](https://www.computerwoche.de/article/3851434/sap-anwender-kampfen-mit-s4-hana-migration.html)
3. [netzwoche: 6 von 10 Transformationen verfehlen Budget/Zeitplan](https://www.netzwoche.ch/news/2025-03-25/6-von-10-s4hana-transformationen-verfehlen-budget-oder-zeitplan)
4. [heise: Umstellung dauert 30 % länger](https://heise.de/-10325977)
5. [The Register: DSAG, ECC bis 2030](https://www.theregister.com/2026/02/27/dsag_ecc_sap/)
6. [Computerwoche: Wirtschaftlicher Druck macht SAP-Anwender pragmatischer](https://www.computerwoche.de/article/4138321/wirtschaftlicher-druck-macht-sap-anwender-pragmatischer.html)
7. [DSAG Investment Report 2026](https://dsag.de/presse/dsag-investment-report-2026-companies-are-investing-more-selectively-ai-is-becoming-established-cloud-computing-is-being-put-to-the-test/)
8. [asap.bg: ISG-Studie, Planung als Fehlerquelle](https://www.asap.bg/en-us/about-asap/blog-asap/study-most-sap-migrations-fail-already-in-the-planning-phase)
9. [SAP Activate (sap.com)](https://www.sap.com/products/erp/activate-methodology.html)
10. [LeverX: What is SAP Activate](https://leverx.com/blog/what-is-sap-activate)
11. [SAP Learning: Workstreams](https://learning.sap.com/courses/discovering-sap-activate-implementation-tools-and-methodology/discovering-the-workstreams)
12. [SAP Learning: Rollen und Verantwortungen (Public Edition)](https://learning.sap.com/courses/implementing-sap-s-4hana-cloud-public-edition/discussing-roles-and-responsibilities)
13. [acbaltica: Cloud ALM](https://acbaltica.com/press/sap-cloud-alm-for-lifecycle-management/)
14. [SAP: Clean Core Extensibility](https://www.sap.com/uk/documents/2024/09/20aece06-d87e-0010-bca6-c68f7e60039b.html)
15. [ASUG: Clean-Core-Leitlinien aktualisiert](https://www.asug.com/insights/sap-updates-clean-core-guidance-to-help-customers-clarify-extensibility-criteria)
16. [SAP: Business Transformation Management](https://www.sap.com/products/business-transformation-management.html)
17. [SAP News 11/2026: Transformation beginnt bei Prozessen](https://news.sap.com/2026/11/successful-sap-transformation-business-processes/)
18. [SAP Blog: Data Migration Success](https://blogs.sap.com/2022/04/04/sap-s-4hana-data-migration-success/)

## Methodik
7 Suchanfragen (deutsch und englisch). Bevorzugt wurden Primärquellen (Horváth, DSAG, SAP Learning) und Fachpresse (Computerwoche, heise, The Register). Volltexte wurden nicht gelesen, weil Firecrawl und Exa nicht verbunden sind.
