# Council: drei MVP-Entscheidungen
*Phase 2 · Stand: 29.11.2026 · ECC `council`: Architekt (diese Session) + Skeptiker, Pragmatiker, Kritiker (drei unabhängige Subagenten, nur mit Frage und Kurzkontext)*

**Fragen**
1. Wird Personen-Matching per KI-Bewertung oder per offengelegten Regeln gemacht?
2. Welches Geschäftsmodell gilt im MVP?
3. Welche Marktseite bauen wir zuerst auf?

## Positionen

**Architekt (vorab festgehalten):** Regelbasiertes Matching. Fachleute zahlen nichts, Projektgeber zahlen eine Projektpauschale. **Zuerst die Angebotsseite** mit rund 100 geprüften Profilen.

**Skeptiker:** Personen werden nicht bewertet, die Liste wird neutral sortiert (z. B. nach Verfügbarkeit). Im MVP gibt es noch kein Geschäftsmodell im Produkt: Die ersten 3 bis 5 Kunden zahlen eine Pauschale per Rechnung. **Zuerst die Nachfrage**, und zwar 3 Projekte, die von Hand besetzt werden, mit der Blaupause als Ergebnis.
> Begründung: Die Neuheit ist die Blaupause, nicht das Matching. Profile ohne Projekte veralten in Wochen.

**Pragmatiker:** Regelbasierter Filter, die KI arbeitet nur an der Blaupause. Die Pauschale wird fällig, wenn Blaupause und Shortlist geliefert sind. **Zuerst die Nachfrage**, begrenzt auf das Netzwerk, dann gezielt die passenden Fachleute holen.
> Überraschung: Die **Blaupause ist allein verkaufbar** („Staffing-Check für Ihre S/4HANA-Migration“), bevor es genug Profile gibt.

**Kritiker:** Regelbasiert, und zwar **auch ohne von einem Sprachmodell geschriebene Begründungen je Person**, denn das wäre Personenbewertung durch die Hintertür. Pauschale ja, aber **keine Erfolgsprovision** (Bewilligungspflicht in CH und AT möglich) und **keine Premium-Profile** (bezahltes Ranking verletzt die Neutralität, Offenlegungspflicht nach P2B-Verordnung und UWG). **Zuerst die Nachfrage**, die Fachleute werden pro Projekt kuratiert.
> Warnung: Das AGG gilt auch für Regeln. „Jahre Erfahrung“ kann als **Altersproxy** wirken.

## Ergebnis

- **Konsens (4 von 4):**
  - Kein KI-Scoring von Personen. Die KI arbeitet nur an Projekt und Team-Blaupause.
  - Fachleute zahlen nichts. Projektgeber zahlen eine Pauschale pro Projekt.
  - Keine Erfolgsprovision im MVP.
- **Meine Position hat sich geändert:** Bei der Marktseite waren alle drei externen Stimmen gegen mich. **Nachfrage zuerst**, mit Concierge-Besetzung über das Netzwerk, statt Profile auf Vorrat zu sammeln. Profile werden pro Projekt gezielt gewonnen.
- **Stärkster Einwand (Skeptiker und Kritiker unabhängig voneinander):** **Der eigentliche Gegner ist die Scheinselbstständigkeit, nicht der AI Act.** Konzerne beauftragen SAP-Freelancer oft über GULP und Personaldienstleister, weil diese das Risiko der Statusfeststellung durch die DRV und der verdeckten Arbeitnehmerüberlassung (AÜG) übernehmen. Eine Plattform, die nur Kontakte vermittelt, kann am **Einkauf** scheitern.
- **Prüfung der Fragestellung:** Der Skeptiker stellt die Frage „Marktplatz“ selbst in Frage. Im MVP ist vlori eher **Blaupause plus begleitete Besetzung** als ein Marktplatz.

## Empfehlung

| # | Entscheidung | Konsequenz für das MVP |
|---|--------------|------------------------|
| 1 | **Regelbasiertes Matching** | Pflichtkriterien als Filter (Rolle, Modul, geprüftes Zertifikat, Verfügbarkeit, Remote, Tagessatz). Begründung = **Liste der erfüllten Kriterien**, deterministisch, ohne Text vom Sprachmodell. Sortierung neutral nach Verfügbarkeit, umstellbar. Seniorität wird über **Projekterfahrung in der Rolle** abgebildet, nicht über Lebensjahre oder Berufsjahre. Vor dem Bau rechtlich prüfen. |
| 2 | **Pauschale pro Projekt**, Fachleute kostenlos | Kurz-Blaupause gratis, vollständige Blaupause plus Shortlist gegen Pauschale. Rechnung außerhalb der Plattform. **Die bisherigen „Premium-Profile“ entfallen.** Höhe der Pauschale: TBD, mit den ersten Kunden testen. |
| 3 | **Nachfrage zuerst, Concierge** | 3 bis 5 Pilotprojekte aus dem Netzwerk. Der Gründer besetzt mit Unterstützung der Plattform. Jeder manuelle Schritt wird protokolliert und **automatisiert, sobald er sich dreimal wiederholt**. |
| 4 | **Neu: Vertragsfrage klären** | **Vor dem Bau** mit 3 Einkaufsleiter/innen sprechen: Würden sie Freelancer direkt beauftragen, oder brauchen sie einen Vertragspartner? Optionen: Partnerschaft mit einem Personaldienstleister oder Employer-of-Record, der den Vertrag hält, oder eine Anleitung zur Statusprüfung. **Das muss der Nutzer entscheiden.** |

## Was das am bisherigen Plan ändert
- Im Product Brief wird Funktion 4 „Passende Fachleute mit Begründung“ zu **regelbasiert, Begründung = erfüllte Kriterien**.
- Die alte Paket-Sektion (Basis 0 €, Premium-Profil, Recruiting) **fällt weg**.
- Die Kennzahl „Profile mit geprüftem Zertifikat“ wird zweitrangig. Wichtiger wird: **verkaufte Blaupausen** und **besetzte Rollen in Pilotprojekten**.

## Offene Rechtsfragen (keine Rechtsberatung, Fachanwalt nötig)
1. Gilt der EU AI Act für ein regelbasiertes Filtern? Regelbasierte, deterministische Systeme fallen nach überwiegender Auslegung nicht unter die KI-Definition. **Prüfen.** Zeitplan der Hochrisiko-Pflichten: Er war für August 2026 vorgesehen, eine Verschiebung wurde diskutiert. **Stand prüfen.**
2. AGG: Welche Filterkriterien sind zulässig?
3. Ist eine Arbeitsvermittlung bewilligungspflichtig in CH (AVG/SECO) und AT, wenn dort Projektgeber gewonnen werden?
4. Scheinselbstständigkeit und AÜG: Welche Rolle darf vlori übernehmen, ohne selbst Verleiher zu werden?
