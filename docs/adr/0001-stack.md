# ADR-0001: Technik-Stack für vlori

**Datum:** 29.11.2026
**Status:** angenommen am 29.11.2026 (Option C, Entscheidung des Nutzers)
**Beteiligt:** Nutzer (Entscheidung), Claude Code mit ECC-Agent `architect` (Bewertung)

## Kontext
Die [PRD](../produkt/prd-vlori-mvp.md) verlangt öffentliche Marketingseiten (SEO, Lighthouse ≥ 90, WCAG 2.2 AA) und eine angemeldete Anwendung. Die Anwendung umfasst den Projekt-Assistenten mit LLM und Regelwerk, PDF-Export, Profile mit 101 Zertifikaten, eine interne Prüf-Warteschlange, die regelbasierte Shortlist mit Anfragen, die Teamübersicht und einen Admin-Bereich. Es geht um personenbezogene Daten, deshalb gelten DSGVO und Hosting in der EU als Pflicht. Der EU AI Act und das AGG verlangen ein Audit-Protokoll für Blaupausen und schließen eine KI-Bewertung von Personen aus. Entwickelt wird vom Gründer mit Claude Code im ECC-Ablauf (TDD, E2E, Reviews per Pull Request).

**Bestand:**
- **Framer-Seite v2:** Marketing mit 8 verspielten Code-Komponenten, die laut neuer Designrichtung größtenteils wegfallen. Framer ist US-SaaS.
- **Floot-App:** etwa 60 Endpunkte, darunter Matching, KI-Projektentwurf, Community und Events. Postgres, eigene Anmeldung. **Nicht veröffentlicht**, die Datenbank enthält nur Beispieldaten (25 Nutzer, 18 Projekte), geprüft am 29.11.2026. Die Hosting-Region ist nicht belegt.

## Entscheidung (Vorschlag)
**Eine einheitliche Web-App für Marketing und Anwendung:** Next.js (App Router) mit TypeScript, Postgres und Hosting bei einem EU-Anbieter. Framer und Floot werden abgelöst. Floot dient als **Spezifikation**, nicht als Codebasis.

| Baustein | Wahl | Begründung |
|---|---|---|
| Framework | Next.js App Router, TypeScript strict | Marketing statisch (SSG) für SEO und Lighthouse, App unter `/app`. Stack, den Claude Code am sichersten beherrscht. |
| Datenbank | Postgres + Drizzle ORM, versionierte Migrationen | Typsicher, gut testbar |
| Hosting | EU-Anbieter mit AVV, z. B. Hetzner, IONOS oder Scaleway, mit Managed Postgres und Backups | DSGVO. Bewusst **nicht** Vercel (US-Konzern, CLOUD Act). |
| Anmeldung | Bewährte Bibliothek (z. B. Better Auth), Sitzungen in der eigenen DB, Rollen Unternehmen / Fachkraft / Admin | Keine eigene Krypto |
| LLM | Claude über AWS Bedrock in der EU-Region (Frankfurt) oder Mistral (FR) | EU-Verarbeitung. **Verfügbarkeit der Modelle in der EU-Region vor dem Bau prüfen.** |
| Blaupause | LLM liefert nur strukturierte Daten (Schema-geprüft), **Zuordnung im Regelwerk als getesteter Code**. Audit-Log: Eingabe, Prompt-Version, Regelwerk-Version, Ergebnis | Nachvollziehbar, AI Act |
| Shortlist | Reine SQL-Filter, keine Punktzahl | Council-Entscheidung |
| Zertifikate | `data/sap-zertifizierungen-2026.json`. Prüfung als austauschbarer Baustein (heute Handprüfung, später Credly-API) | Credly-Antwort offen |
| PDF | HTML-Vorlage, serverseitig mit Chromium (Playwright) gerendert | Gleiche Komponenten wie die Seite |
| UI | Eigenes Design-System (Tokens). Im App-Bereich **optional** UI5 Web Components (Horizon, mit eigener Markenfarbe). Vorher Prototyp. | Vertraut für SAP-Leute, aber nicht wie ein SAP-Produkt |
| Qualität | Vitest (TDD), Playwright + axe (E2E und Barrierefreiheit), Lighthouse-CI, GitHub Actions | ECC-Ablauf |
| Betrieb | Fehler-Monitoring mit EU-Region, Uptime-Monitoring, tägliche Backups | Eine Person betreibt das System |

## Geprüfte Alternativen

### A: Framer + Floot weiterentwickeln
- **Pro:** Vieles existiert schon. Marketing ist ohne Entwickler änderbar.
- **Contra:** EU-Hosting bei Floot und Framer nicht belegt. Floot hat nur GET/POST und kein Dateisystem, das ist ungeeignet für PDF, Hintergrundjobs und Playwright-CI. Die eigene Anmeldung müsste geprüft werden. Hohe Abhängigkeit vom Anbieter. Ein Großteil der Funktionen (Community, Events, Interview) liegt außerhalb des neuen Umfangs.
- **Warum nicht:** Es fällt beim Pflichtkriterium DSGVO/EU durch und passt nicht zum neuen Produktschnitt.

### B: Framer (Marketing) + eigene App
- **Pro:** Marketingtexte lassen sich ohne Code ändern.
- **Contra:** Zwei Systeme, zwei Design-Systeme, Rechtstexte und Cookie-Einwilligung doppelt. Framer muss in den Datenschutz aufgenommen werden (US-Übermittlung). Die v2-Komponenten fallen ohnehin weg.
- **Warum nicht:** Der Mehraufwand ist größer als der Nutzen, solange Marketingtexte selten geändert werden.

### D: SAP BTP / CAP / UI5 komplett
- **Pro:** Wirkt im SAP-Umfeld glaubwürdig, Fiori ist eingebaut.
- **Contra:** Teuer (BTP-Abos), aufwendig, schwach für SEO, und es wirkt **wie ein SAP-Produkt**. Genau das soll vlori vermeiden.
- **Warum nicht:** Kosten und Markenrisiko. Der Cloud-ALM-Export geht auch per API, ohne BTP.

## Konsequenzen

### Positiv
- Ein Repository, eine Pipeline, ein Design-System, eine Anmeldung
- Volle Kontrolle über Datenhaltung in der EU und über das Audit-Log
- Jede Änderung durchläuft Tests und Review (ECC-Ablauf)
- Keine Bindung an einen Anbieter, das System läuft als Container überall

### Negativ
- **Marketingtexte ändert man im Code** (MDX), nicht in einem visuellen Editor. Ein CMS (EU-gehostet) kommt erst bei Bedarf.
- Betrieb und Updates liegen beim Gründer. Gegenmaßnahme: Managed-Dienste.
- Die Arbeit an der Floot-App wird als Code nicht weiterverwendet. Datenmodell und Regeln werden aber übernommen.
- Die Kosten für Framer und Floot fallen nach der Umstellung weg, dafür kommen Hosting, DB, Bedrock und Monitoring hinzu. **Höhe vor der Entscheidung schätzen.**

### Risiken
| Risiko | Gegenmaßnahme |
|---|---|
| UI5 Web Components: kein serverseitiges Rendern, großes Bundle, zu viel SAP-Optik | Nur im App-Bereich, erst ein Prototyp, Ausweichen auf eigene Komponenten möglich |
| LLM-Qualität und -Kosten | Strenge Schemas, Grenze für Rückfragen, Eval-Tests mit festen Beispielprojekten (ECC `eval-harness`) |
| Framework-Updates | Version pinnen, bewusst aktualisieren |
| Credly-Zugang offen | Prüfung als Adapter, Handprüfung als Standard |

## Umstieg
1. ADR annehmen, Repo-Gerüst mit CI und Tests aufsetzen, Konten mit AVV anlegen (Hosting, LLM, E-Mail). Die Konten legst du selbst an.
2. Aus Floot Datenmodell, Matching-Regeln und KI-Prompts als Spezifikation und Testfälle übernehmen. **Keine Datenmigration**, es sind nur Beispieldaten.
3. Bauen in PRD-Reihenfolge: öffentliche Seiten → Profil und Zertifikate → Assistent und Blaupause → Shortlist und Anfrage → Teamübersicht.
4. Umschalten: Domain auf die neue App, Weiterleitungen von alten URLs. Danach Framer kündigen und das Floot-Projekt archivieren. **Das entscheidest und erledigst du.**
