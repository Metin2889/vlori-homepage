# Phase 1: Recherche-Bericht
*Stand: 29.11.2026 · Grundlage: [Prompt](../prompt-neuentwicklung.md), Abschnitt 3 und 5*

## Ergebnis in fünf Sätzen
1. **Die Lücke ist real.** Keine der großen Plattformen (LinkedIn, XING, StepStone, Upwork, Toptal, Malt, freelancermap) stellt **SAP-Teams nach Methode** auf. Alle vermitteln Einzelpersonen.
2. **Genau dort scheitern SAP-Projekte.** Drei Viertel der Führungskräfte sagen, dass Auswahl und Verfügbarkeit von Projektleitung und Team zu wenig Aufmerksamkeit bekommen. Über 60 % der S/4HANA-Projekte verfehlen Budget, Zeit oder Qualität (Horváth 2025).
3. **Der Druck steigt.** Die ECC-Wartung endet 2027, aber nur 37 % migrieren rechtzeitig. Als Grund nennen sie den Fachkräftemangel (DSAG 2026).
4. **Vertrauen lässt sich belegen:** SAP stellt jede Zertifizierung als Credly-Badge aus. vlori kann Zertifikate in Stufen prüfen. Ob automatisches Auslesen erlaubt ist, muss rechtlich geklärt werden, deshalb startet vlori mit menschlicher Prüfung.
5. **sap.com zeigt den Ton:** eine Botschaft pro Abschnitt, echte Kundenfälle direkt nach dem Hero, ruhige Typografie. Die Anwendung selbst sollte sich wie Fiori anfühlen (Horizon, UI5 Web Components).

## Teilberichte
| # | Thema | Datei | Kernaussage |
|---|-------|-------|-------------|
| 1 | Top-10 Recruiting-Plattformen | [01-recruiting-plattformen.md](01-recruiting-plattformen.md) | Feature-Matrix: vlori gewinnt mit SAP-Taxonomie, geprüften Zertifikaten, Team-Blaupause und erklärbarem Matching |
| 2 | SAP-Projektwissen | [02-sap-projektwissen.md](02-sap-projektwissen.md) | Activate-Phasen, Clean Core, LeanIX/Signavio/WalkMe, Ursachen des Scheiterns, **Rollen- und Team-Modell** mit Zertifikatscodes |
| 3 | Credly-Verifizierung | [03-credly-verifizierung.md](03-credly-verifizierung.md) | 4 Vertrauensstufen. Start mit Link plus menschlicher Prüfung, API-Bedingungen verbieten Scraping |
| 4 | sap.com | [04-sap-com-analyse.md](04-sap-com-analyse.md) | Aufbau, Ton und Technik (AEM, Design-System „UDEx“, Schrift 72 Brand, nicht frei nutzbar) |
| 5 | ECC-Einsatzplan | [../ecc-einsatzplan.md](../ecc-einsatzplan.md) | 499 Werkzeuge inventarisiert, 132 fest eingeplant |

## Entscheidungen (getroffen am 29.11.2026)
| # | Frage | Entscheidung |
|---|-------|--------------|
| 1 | Zielgruppe zum Start | **Erst Projekte** (Freelance/Projektbesetzung). Festanstellung folgt später. |
| 2 | Ansprache der Fachleute | **Sie**. Unternehmen werden ohnehin gesiezt. |
| 3 | Credly | **Anfrage wird gestellt.** Entwurf: [../entwuerfe/credly-anfrage.md](../entwuerfe/credly-anfrage.md). Bis zur Antwort werden Badges von Hand geprüft. |
| 4 | Farbe | **Eigener Blauton** statt SAP-Blau `#0070F2`. Wird in Phase 4 festgelegt. |
| 5 | Prüfung des Team-Modells | **3 bis 5 SAP-Projektleiter/innen aus deinem Netzwerk.** Fragebogen: [../entwuerfe/fragebogen-team-modell.md](../entwuerfe/fragebogen-team-modell.md) |

## Grenzen dieser Recherche
- Firecrawl und Exa waren nicht verbunden. Grundlage waren Websuche, einzelne Volltexte (Credly-Bedingungen) und ein Live-Aufruf von sap.com.
- Traffic-Zahlen der Plattformen sind Schätzungen von Drittanbietern.
- Das Team-Modell ist aus SAP-Learning-Material abgeleitet und noch nicht von Praktiker/innen geprüft.
- Es gibt keine Rechtsberatung, offen sind insbesondere Credly-Bedingungen, EU AI Act und AGG.

## Nächste Phase
**Phase 2: Produktkonzept (PRD)** mit `ecc:product-lens`, `ecc:plan-prd` und `ecc:council`. Es umfasst Personas, Kernabläufe (Profil anlegen, Projekt beschreiben → Team-Blaupause → Matching → Teamverwaltung), MVP-Schnitt und Erfolgskennzahlen.
