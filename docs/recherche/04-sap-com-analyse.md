# Analyse sap.com: Was vlori übernehmen kann
*Stand: 29.11.2026 | Grundlage: Live-Aufruf von sap.com/germany im eingebauten Browser (nicht notwendige Cookies abgelehnt), SAP-Design-System-Doku | Vertrauen: hoch für das Beobachtete, mittel für Rückschlüsse auf die Technik*

## Kurzfassung
- **sap.com ist eine Content-Marketing-Seite auf Adobe Experience Manager (AEM)**, nicht auf UI5. Das zeigen die Skripte (`granite`, `clientlibs`, jQuery). Das Webdesign-System heißt intern **„UDEx“** (CSS-Variablen `--udexSpacer*`, `--udexColor*`, `--udexTypography*`) und nutzt zusätzlich Fiori-Theme-Variablen (`--sapTextColor`, `--sapShell_Background`).
- **Schrift:** „72 Brand“ / „72 Brand Variable“, H1 56 px, Gewicht 500, Fließtext 15 px in Dunkelgrau (`rgb(84,84,84)`). „72 Brand“ ist eine SAP-Hausschrift und **nicht frei nutzbar**. vlori braucht eine eigene, ähnlich sachliche Schrift.
- **Aufbau:** Hero mit Verlauf (Blau → Violett) und Produktbild → Kundenberichte als große Bildkarten → Logo-Leiste → Produktbereiche als Kacheln → Plattform in drei Spalten → Partner → Neuigkeiten. **Belege vor Behauptungen:** Gleich nach dem Hero kommen echte Kundenberichte mit Namen.
- **Ton:** Sie-Form, Nutzen zuerst, kurze Imperative auf Buttons („Kundenbericht lesen“, „Potenzielle Partner finden“).
- **Wie SAP vlori bauen würde:** Die Marketingseite in einem CMS mit Web-Design-System, die eigentliche Anwendung (Profil, Projekt-Assistent, Teamverwaltung) in **Fiori-Stil mit UI5 Web Components und Horizon-Theme**. Das ist eine Ableitung, keine Aussage von SAP.

## 1. Beobachteter Aufbau der Startseite

| # | Sektion | Inhalt | Lehre für vlori |
|---|---------|--------|-----------------|
| 0 | Kopfleiste | Logo, Produkte, Branchen, Transformation und Support, Aus- und Weiterbildung, Community, Partner, Info · rechts „Entdecke SAP“, Suche, Konto, Land | Wenige, klare Hauptpunkte. Konto und Land rechts. |
| 1 | Hero | Verlauf Blau → Violett, H1 in zwei Zeilen, ein Absatz, **ein** Button, Produktbildschirm mit Personenfoto | Eine Botschaft, ein Button. Das Produkt zeigen, nicht Dekoration. |
| 2 | Kundenstimmen | „Geschätzt von kleinen und großen Unternehmen“ + Karussell mit **echten** Kundenberichten (Reinhausen, KAESER, Mahindra, PwC …) | Vertrauen durch Namen und konkrete Ergebnisse. |
| 3 | Logo-Leiste | Kundenlogos | Erst zeigen, wenn es echte Kunden gibt. |
| 4 | Produkt-Teaser | Joule Work mit Bildschirmfoto | Kernfunktion einzeln erklären |
| 5 | Bereiche | 7 Kacheln (Finanzen, Ausgaben, Lieferkette, Personal, CX, Industry AI, ERP), je ein Satz + „Mehr erfahren“ | Gut übertragbar auf SAP-Module bzw. Rollen |
| 6 | Plattform | 3 Spalten: Erstellung / Kontext / Steuerung, jeweils mit Produktnamen | Struktur für „So funktioniert vlori“ |
| 7 | Partner | Partnerlösungen, Partner finden, Partner werden | Entspricht Projektgeber / Fachkraft / Mitmachen |
| 8 | Neuigkeiten | Pressemitteilungen, Events, Analysten-Auszeichnung | Später: Events, Fachbeiträge |
| 9 | Kontakt | schwebender Button „Kontakt“, Footer mit Telefonnummer Deutschland | Ein echter Ansprechpartner schafft Vertrauen |

## 2. Gestaltungsregeln (Design-System, Doku)
- **Horizon** ist das aktuelle Fiori-Theme mit hellen, dunklen und zwei kontrastreichen Varianten, ausgelegt auf die WCAG-Kontrastempfehlungen ([SAP Design System](https://www.sap.com/design-system/fiori-design-web/v1-151/discover/sap-design-system/sap-fiori)).
- **Typografie:** Fallback-Stack 72 → Arial → Helvetica. Überschriften in Bold bzw. Black, Zeilenhöhe 1,5 für Fließtext ([Typography – Horizon](https://www.sap.com/design-system/fiori-design-web/v1-151/foundations/visual/typography/typography-horizon)). „72 Brand“ ist ausdrücklich für Marketing gedacht, nicht für Produkte.
- **Design Tokens** für Farben, Typografie, Schatten und Abstände kommen aus einem zentralen Repository. Themes werden nicht gemischt ([Visual Design Foundations](https://www.sap.com/design-system/fiori-design-web/v1-142/foundations/visual/look-feel-and-wording)).
- **Barrierefreiheit** ist ein Grundpfeiler. Die Schrift ist für Bildschirme optimiert.
- **UI5 Web Components** übernehmen Horizon per Theme-ID ([SAP Blog](https://blogs.sap.com/2021/11/17/saps-ui-technologies-supporting-the-new-horizon-visual-theme-of-sap-fiori/)). Damit lässt sich eine App im Look echter SAP-Software bauen. Für eine SAP-Zielgruppe ist das vertraut.

## 3. Regeln für vlori (Vorschlag)
1. **Zwei Ebenen trennen:** Die Marketingseite ist ruhig und redaktionell, im Stil von sap.com. Die Anwendung ist Fiori-artig (Horizon, UI5 Web Components), denn SAP-Leute kennen sie aus dem Alltag.
2. **Eine Botschaft pro Sektion, ein Button.**
3. **Belege direkt nach dem Hero:** Erst echte Fälle, Stimmen und geprüfte Zahlen. Solange es keine gibt: Methode und Prüfverfahren zeigen statt erfundener Erfolge.
4. **Schrift:** Eine eigene, freie und sachliche Schrift (z. B. Inter oder IBM Plex Sans), **nicht 72**. In Phase 4 entscheiden.
5. **Farbe:** Blau als Vertrauensfarbe bleibt. Den Verlauf nur im Hero einsetzen, sonst Weiß und helles Grau. Kein SAP-Blau 1:1 kopieren, um Verwechslung mit SAP zu vermeiden. **Rechtlich ist das ein Punkt:** vlori darf nicht wie eine SAP-Seite wirken.
6. **Navigation:** maximal 5 bis 6 Punkte, zum Beispiel Für Unternehmen · Für SAP-Fachleute · Projekte · So funktioniert's · Wissen. Rechts Anmelden und Registrieren.
7. **Fester Kontakt-Button** und Telefonnummer oder Ansprechperson im Footer.

## 4. Bezug zur bisherigen vlori-Seite
Die v2 hat bereits Navy-Hero, `#0070F2`, Utility-Leiste und Kachel-Raster. Was im Vergleich zu sap.com fehlt oder stört:
- **Zu viele verspielte Elemente** (Blüte, Ticker, Live-Feed, Spielwiese). sap.com zeigt eine Kernfunktion pro Abschnitt.
- **Beispielzahlen und Beispieldaten** (Radar, Feed). sap.com zeigt nur echte Fälle.
- `#0070F2` ist exakt SAP-Blau. Wegen der Verwechslungsgefahr sollte der Ton angepasst werden.

## Quellen
1. sap.com/germany, Live-Aufruf am 29.11.2026 (Text, Screenshots, berechnete Styles, geladene Skripte)
2. [SAP Design System: SAP Fiori](https://www.sap.com/design-system/fiori-design-web/v1-151/discover/sap-design-system/sap-fiori)
3. [Typography – Horizon](https://www.sap.com/design-system/fiori-design-web/v1-151/foundations/visual/typography/typography-horizon)
4. [Visual Design Foundations](https://www.sap.com/design-system/fiori-design-web/v1-142/foundations/visual/look-feel-and-wording)
5. [SAP Blog: UI-Technologien für Horizon](https://blogs.sap.com/2021/11/17/saps-ui-technologies-supporting-the-new-horizon-visual-theme-of-sap-fiori/)
6. [Medium/SAP Design: A New Horizon](https://medium.com/sap-design/a-new-horizon-for-saps-design-system-ed0e31abdc34)
