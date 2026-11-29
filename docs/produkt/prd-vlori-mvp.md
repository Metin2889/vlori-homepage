# PRD: vlori MVP, Team-Blaupause und begleitete Besetzung für SAP-Projekte
*Phase 2 · Stand: 29.11.2026 · ECC `plan-prd` · Grundlage: [Product Brief](01-product-brief.md), [Council](02-council-entscheidungen.md), [Recherche](../recherche/00-bericht.md)*
*Ablage in `docs/produkt/` statt `.claude/prds/`, damit alle Projektdokumente beisammen liegen.*

## Problem
Mittelständische Unternehmen müssen bis 2027 bzw. 2030 von SAP ECC auf S/4HANA umstellen. Die passenden Teams stellen sie meist zum ersten Mal auf. Sie wissen oft nicht, **welche Rollen** in **welcher Phase** mit **welcher Qualifikation** nötig sind, und besetzen nach Verfügbarkeit statt nach Bauplan. Die Folge sind überzogene Budgets und Zeitpläne. SAP-Fachleute wiederum können ihre Qualifikation kaum glaubwürdig belegen.

## Evidence
- Über 60 % der S/4HANA-Transformationen weichen bei Budget, Zeit oder Qualität ab, im Schnitt **+30 % Laufzeit**. **3/4** der Führungskräfte sagen, die Besetzung bekomme vorab zu wenig Aufmerksamkeit (Horváth 2025, 200 Unternehmen).
- 54 % sind noch auf ECC, nur 37 % migrieren bis 2027. Als Grund wird der Fachkräftemangel genannt (DSAG 2026).
- Keine der zehn großen Recruiting-Plattformen bietet eine Team-Blaupause ([Feature-Matrix](../recherche/01-recruiting-plattformen.md)).
- **Annahme, noch zu prüfen über Interviews:** Projektgeber zahlen für eine Blaupause plus Shortlist. Methode: 3 bis 5 Pilotprojekte.
- **Annahme, noch zu prüfen über 3 Gespräche mit Einkaufsleiter/innen:** Projektgeber können Freelancer ohne einen Vertragspartner beauftragen.

## Users
- **Primär:** IT-Leitung oder SAP-Programmleitung im Mittelstand (800 bis 3.000 Mitarbeitende). Auslöser: Das Budget für die S/4HANA-Transformation ist freigegeben. Persona „Katrin“.
- **Sekundär:** Freelance-SAP-Fachleute mit Zertifikaten. Persona „Markus“.
- **Intern:** Das vlori-Team prüft Zertifikate und begleitet die Besetzung.
- **Nicht für:** Festanstellungen, Nicht-SAP-Projekte, große Systemintegratoren als Projektgeber, SAP selbst.

## Hypothese
Wir glauben, dass eine **begründete Team-Blaupause nach SAP Activate mit einer Shortlist geprüfter Fachleute** das **Fehlbesetzungsproblem vor Projektstart** für **IT-Leitungen im Mittelstand** löst.
Wir wissen, dass wir richtig liegen, wenn **mindestens 3 von 5 Pilotkunden eine Pauschale zahlen und mindestens 1 Rolle je Projekt über vlori besetzen.**

## Success Metrics
| Kennzahl | Ziel | Messung |
|---|---|---|
| **Pilotkunden, die zahlen** | ≥ 3 von 5 | Rechnungen |
| **Rollen je Pilotprojekt, die über vlori besetzt werden** | ≥ 1 (Ziel 3) | Projektgeber markiert die Rolle als „besetzt über vlori“ |
| Zeit von der Projektbeschreibung bis zur Kurz-Blaupause | < 10 min | Zeitstempel |
| Projektgeber, die die Blaupause als „hilfreich“ bewerten (Frage nach Ansicht) | ≥ 70 % | Ein-Klick-Umfrage |
| Antwortquote der Fachleute auf Anfragen | ≥ 50 % | Ereignisse |
| Zertifikate, die innerhalb von 2 Werktagen geprüft werden | ≥ 90 % | Prüf-Warteschlange |
| Höhe der Pauschale | TBD, mit Pilotkunden testen | Interviews |

## Scope

### MVP
**A. Öffentliche Seiten (Marketing)**
1. Startseite für Unternehmen: Problem, Methode, Ablauf, Ansprechpartner, Button „Staffing-Check starten“
2. Startseite für SAP-Fachleute: geprüftes Profil, passende Projekte, kostenlos, Button „Profil anlegen“
3. So funktioniert's, FAQ, Impressum, Datenschutz, AGB, KI-Transparenzhinweis, SAP-Hinweis
4. Leitbild: seriös und aufgeräumt, Sie-Form, eigener Blauton, keine erfundenen Zahlen ([sap.com-Analyse](../recherche/04-sap-com-analyse.md))

**B. Projekt-Assistent → Team-Blaupause (Projektgeber)**
1. Projekt in eigenen Worten beschreiben
2. Die KI stellt Rückfragen (Ausgangs- und Zielsystem, Scope/Module, Zeitplan, internes Team, Standorte). Die genauen Pflichtfragen kommen aus dem Fragebogen, Frage 16.
3. **Kurz-Blaupause (kostenlos):** Projekttyp, Rollen je Activate-Phase, oft vergessene Rollen, jeweils mit Begründung
4. **Vollständige Blaupause (gegen Pauschale, Freischaltung von Hand):** zusätzlich Seniorität, passende Zertifikatscodes, Lücken im internen Team, Shortlist je Rolle
5. Grundlage ist das Regelwerk aus [Team-Modell](../recherche/02-sap-projektwissen.md) §3. Die KI ordnet zu, das Regelwerk entscheidet.
6. Ergebnis als PDF exportierbar

**C. Profil SAP-Fachkraft**
1. Rolle(n), Module, Projekterfahrung je Rolle (Anzahl Projekte und Projekttypen statt Berufsjahre, wegen AGG), Verfügbarkeit ab, Remote/Vor-Ort/Region, Tagessatz-Spanne, Sprachen
2. Zertifikate aus der offiziellen Liste (101 Codes, Suche nach Code oder Titel), dazu einen Credly-Link je Zertifikat
3. Vertrauensstufe 0 bis 2 mit Prüf- und Ablaufdatum ([Verifizierung](../recherche/03-credly-verifizierung.md))
4. Sichtbarkeit: Das Profil sehen nur angemeldete Projektgeber. Optional gibt es einen teilbaren Nachweis-Link.

**D. Shortlist und Anfrage**
1. Je Rolle eine **regelbasierte** Liste: nur Profile, die alle Pflichtkriterien erfüllen
2. Die Begründung ist die **Liste der erfüllten und nicht erfüllten Kriterien**, ohne Text von einem Sprachmodell
3. Neutrale Sortierung (Verfügbarkeit), umstellbar. Keine Punktzahl, kein bezahltes Ranking.
4. Anfrage an die Fachkraft mit Projektkurzbeschreibung. Antwort: Interesse ja/nein plus Nachricht.

**E. Teamübersicht (Projektgeber)**
1. Rollen × Phasen mit Status: offen / angefragt / zugesagt / intern besetzt / besetzt über vlori
2. Internes Team als Platzhalter eintragen (keine Einladung im MVP)

**F. Intern (vlori-Team)**
1. Prüf-Warteschlange für Zertifikate: Badge-Link öffnen, Name und Titel abgleichen, Stufe setzen
2. Freischaltung der vollständigen Blaupause nach Zahlungseingang
3. Protokoll manueller Schritte (zur späteren Automatisierung)

### Out of scope
- **Festanstellungen**: Entscheidung vom 29.11.2026
- **KI-Bewertung von Personen**: Council-Entscheidung, AI Act und AGG
- **Erfolgsprovision, Premium-Profile, Abos**: Council-Entscheidung
- **Abrechnung und Verträge über die Plattform**: abhängig von der Vertragsfrage, siehe Open Questions
- **Automatische Credly-Prüfung**: wartet auf die Antwort von Credly
- **Bewertungen, Projektbestätigung (Stufe 3)**: erst nach den ersten abgeschlossenen Projekten
- **Cloud-ALM-Export, Tagessatz-Radar, Firmenprofile, Englisch**: nach dem MVP
- **Öffentliche Projektbörse**: nach den Pilotprojekten. Im MVP gibt es nur Anfragen aus der Shortlist.
- **Blüte, Ticker, Live-Feed, Spielwiese der v2**: passt nicht zum Leitbild

## Delivery Milestones
| # | Meilenstein | Ergebnis für Nutzer/innen | Status | Plan |
|---|---|---|---|---|
| 0 | **Validierung** | 3 Gespräche mit Einkaufsleiter/innen und 3 bis 5 Fragebögen der Projektleiter liegen vor. Vertragsmodell entschieden. | pending | Aufgabe des Nutzers |
| 1 | **Neue öffentliche Seiten** | Seriöse Startseiten für Unternehmen und Fachleute. Kontakt „Staffing-Check“ ist möglich. | pending | — |
| 2 | **Profil + Zertifikate** | Fachleute legen ein Profil an und reichen Zertifikate ein. Das vlori-Team prüft. | pending | — |
| 3 | **Projekt-Assistent + Blaupause** | Projektgeber erhalten in < 10 min eine Kurz-Blaupause. Die vollständige Version wird freigeschaltet. | pending | — |
| 4 | **Shortlist + Anfrage** | Je Rolle eine regelbasierte Liste. Projektgeber fragen an, Fachleute antworten. | pending | — |
| 5 | **Teamübersicht** | Besetzungsstand je Rolle und Phase auf einen Blick | pending | — |
| 6 | **Pilotbetrieb** | 3 bis 5 Pilotprojekte laufen, Kennzahlen werden erhoben | pending | — |

Meilenstein 1 kann sofort beginnen, weil er nicht von der Vertragsfrage abhängt.

## Open Questions
- [ ] **Vertragsmodell:** Beauftragen Projektgeber Freelancer direkt, oder braucht vlori einen Partner (Personaldienstleister, Employer-of-Record), der den Vertrag hält? *Das ist entscheidend für das Geschäft. Klärung über Einkaufsleiter/innen, Entscheidung beim Nutzer.*
- [ ] Höhe der Pauschale und was sie genau umfasst
- [ ] Stimmt das Rollen-Modell? (Fragebogen an die Projektleiter)
- [ ] Rechtsprüfung: AI Act bei regelbasiertem Filter, zulässige AGG-Kriterien, Vermittlungsbewilligung CH/AT, AÜG und Scheinselbstständigkeit
- [ ] Antwort von Credly (Partnerzugang ja/nein)
- [ ] Wird die bestehende Floot-App (`app.vlori.de`) weitergenutzt oder abgelöst? (Phase 3, Stack-ADR)
- [ ] Gibt es schon Nutzer/innen oder Daten in der Floot-App, die übernommen werden müssen?

## Risks
| Risiko | Wahrscheinlichkeit | Wirkung | Gegenmaßnahme |
|---|:--:|:--:|---|
| Einkauf verlangt einen Vertragspartner (Scheinselbstständigkeit, AÜG) | hoch | hoch | Meilenstein 0 vor dem Bau. Partnermodell prüfen. |
| Das Netzwerk besteht eher aus Anbietern als aus Budgetverantwortlichen | mittel | hoch | Gezielt IT-Leitungen ansprechen, Projektleiter als Türöffner nutzen |
| Die Blaupause wird gratis genutzt und woanders besetzt | hoch | mittel | Kurzversion gratis, Shortlist und Details nur gegen Pauschale |
| Der Gründer wird zum Engpass (Concierge) | hoch | mittel | Manuelle Schritte protokollieren und ab der dritten Wiederholung automatisieren |
| Das Rollen-Modell ist fachlich falsch | mittel | hoch | Fragebogen, Pilotfeedback, das Regelwerk bleibt änderbar |
| Regelfilter benachteiligt mittelbar (AGG) | mittel | hoch | Projekterfahrung statt Berufsjahre, Rechtsprüfung der Kriterien |
| Verwechslung mit SAP | niedrig | hoch | Eigener Blauton, keine SAP-Logos, Hinweis im Footer |

---
*Status: DRAFT. Enthält nur Anforderungen. Die Umsetzungsplanung folgt nach Freigabe und dem Stack-ADR (Phase 3) mit ECC `plan`.*
