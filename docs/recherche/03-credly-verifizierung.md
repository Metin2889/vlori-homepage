# Verifizierung von SAP-Zertifikaten über Credly
*Stand: 29.11.2026 | Quellen: 12 | Vertrauen: hoch, dass SAP über Credly ausstellt. Mittel bei den technischen Prüfwegen, rechtlich ist ein Punkt offen.*

## Kurzfassung
- **SAP stellt jede Zertifizierung als Credly-Badge aus.** Jeder echte Badge hat eine Validierungsseite auf credly.com. Ein Badge ohne diesen Link ist laut SAP kein gültiges SAP-Zertifikat ([SAP Learning FAQ](https://learning.sap.com/helpcenter/digital-badges), [SAP-PDF](https://cdn.training.sap.com/cdn/pdf/Digital%20Badge%20%EB%B0%9C%EA%B8%89%20%EC%95%88%EB%82%B4.pdf/KR/KO)).
- **Die offizielle Credly-API ist für Aussteller gedacht** (also SAP), nicht für Dritte wie vlori. Sie enthält ein Feld `badge_url`, den „öffentlichen Link zur Verifizierung“. Einen eigenen Prüf-Endpunkt für Dritte haben wir nicht gefunden ([Credly API Docs](https://docs.credly.com/browse/reference/get_v1-organizations-organization-id-badges)).
- **Automatisches Auslesen ist rechtlich heikel.** Die Credly/Pearson-API-Bedingungen verbieten, Inhalte durch „scraping, crawling, spidering“ außerhalb der APIs zu beschaffen ([Credly API Terms, Abschn. 3(a)(12)](https://info.credly.com/api-terms-of-service)). Ob das auch für das Aufrufen öffentlicher Badge-Seiten gilt, sagen die Bedingungen nicht ausdrücklich. **Das muss vor dem Bau juristisch geklärt oder mit Credly abgestimmt werden.**
- **Empfehlung:** Starten mit dem Link, den die Person selbst einreicht, plus menschlicher Prüfung. Parallel eine Partnerschaft mit Credly/Pearson anfragen. Automatisches Prüfen erst, wenn es erlaubt ist.

## 1. Wie SAP-Badges funktionieren
- Ausstellung nach bestandener, beaufsichtigter Prüfung. Der Badge kommt an die E-Mail-Adresse, die auf SAP Learning hinterlegt ist ([SAP Learning FAQ](https://learning.sap.com/helpcenter/digital-badges)).
- Jeder Badge hat eine eigene URL der Form `credly.com/badges/{badge-id}` ([Beispiel](https://credly.com/badges/f6e3c7ca-452b-4c55-b256-b1c563d3bccc)).
- **Einige Badges laufen ab** oder müssen durch jährliche Assessments aktuell gehalten werden ([Credly SAP-Badge-Seite](https://www.credly.com/org/sap/badge/sap-certified-specialist-implementation-consultant-)). → vlori muss das **Ablaufdatum** anzeigen und regelmäßig neu prüfen.
- SAP gibt auch **„Record of Project Experience“**-Badges aus, also Nachweise von Projekterfahrung, nicht nur Prüfungen ([Credly](https://www.credly.com/org/sap/badge/record-of-project-experience-in-sap-s-4hana-cloud-p)). Für vlori ist das besonders wertvoll und sollte mit erfasst werden.
- SAP gilt als „Top Credly Elite Issuer“ ([Credly](https://info.credly.com/sap-top-credly-elite-issuer-2024)).

## 2. Mögliche Prüfwege

| Weg | Wie | Zuverlässig | Rechtlich | Aufwand |
|-----|-----|:--:|:--:|:--:|
| **A. Link + menschliche Prüfung** | Person reicht die Badge-URL ein, das vlori-Team öffnet sie und vergleicht Name, Zertifikat und Gültigkeit | hoch | unkritisch (normales Ansehen) | Personal |
| **B. Automatisch: öffentliche Badge-Seite auslesen** | Server ruft die Badge-Seite ab und gleicht Name und Titel ab | mittel (Seite wird clientseitig gerendert, Daten nur in Meta-Tags, [GitHub-PR](https://github.com/infinitica-org/HireKiwi/pull/456)) | **unklar**, siehe API-Bedingungen | gering |
| **C. Open-Badges-Assertion** | Gehostete Open-Badges-v2-Assertion je Badge prüfen (inkl. Widerruf und Ablauf) | hoch (Standard) | wahrscheinlich ok, aber nicht bestätigt | mittel |
| **D. Partnerschaft Credly/Pearson** | Offizieller Datenzugang mit Einwilligung der Person | sehr hoch | geregelt per Vertrag | Verhandlung |
| **E. Öffentliche `badges.json` des Profils** | undokumentierter Endpunkt | gering (kann sich jederzeit ändern) | unklar | gering |

Zu C: Eine Drittquelle beschreibt öffentliche Open-Badges-Endpunkte bei Credly ([api-evangelist](https://github.com/api-evangelist/credly)). In der offiziellen Doku haben wir das **nicht bestätigt** gefunden, und Open Badges 3.0 wird dort nicht erwähnt.

## 3. Vertrauensstufen für vlori (Vorschlag)

| Stufe | Bedeutung | Anzeige |
|-------|-----------|---------|
| 0 · **Selbst angegeben** | Aus der Liste gewählt, kein Nachweis | grau, „nicht geprüft“ |
| 1 · **Badge verlinkt** | Credly-URL hinterlegt, noch nicht geprüft | Link sichtbar |
| 2 · **Badge geprüft** | Name, Zertifikat und Gültigkeit stimmen (Weg A oder C) | Haken + Prüfdatum + Ablaufdatum |
| 3 · **Projekt bestätigt** | Ein Projektgeber auf vlori bestätigt den Einsatz in einem echten Projekt | eigenes Abzeichen |

Regeln:
- **Der Name muss passen.** Der Name auf dem Badge wird mit dem verifizierten Profilnamen verglichen.
- **Abgelaufene Badges** fallen automatisch auf Stufe 1 zurück.
- **Codes abgleichen:** Der Badge-Titel wird der Liste in `data/sap-zertifizierungen-2026.json` zugeordnet. Ältere Zertifikate, die nicht mehr in der Liste stehen, werden als „historisch“ angezeigt und nicht verworfen.
- Im Matching zählen nur Stufen ab 2 voll.

## 4. Datenschutz
- Die Badge-URL enthält personenbezogene Daten. Nötig sind eine Einwilligung, ein Zweck (Qualifikationsnachweis) und eine Löschung, wenn das Profil gelöscht wird.
- Laut Credly-Bedingungen dürfen API-Daten verbundener Nutzer/innen nur intern genutzt und nicht an Dritte weitergegeben werden ([Credly Workforce Addendum](https://info.credly.com/workforce-service-addendum)). Das ist relevant für Weg D.

## 5. Offene Punkte für Phase 2
1. **Rechtsprüfung:** Ist es mit den Credly-Bedingungen vereinbar, öffentliche Badge-Seiten automatisch abzurufen (Weg B) oder Open-Badges-Assertions zu prüfen (Weg C)?
2. **Credly/Pearson anschreiben**, um nach einem Partnerzugang für Verifizierung mit Einwilligung zu fragen. Das ist eine Entscheidung des Nutzers, und er schreibt selbst.
3. Prüfen, ob SAP selbst einen Prüfweg anbietet, z. B. über SAP Learning.
4. Weitere Nachweise einplanen: Badges anderer Aussteller (PMI, Scrum.org, AWS), ebenfalls oft auf Credly.

## Quellen
1. [SAP Learning: Digital Badges FAQ](https://learning.sap.com/helpcenter/digital-badges)
2. [SAP Learning: Getting certified FAQ](https://learning.sap.com/helpcenter/certification-support/getting-certified)
3. [SAP-PDF: Digital Badge (Validierungslink)](https://cdn.training.sap.com/cdn/pdf/Digital%20Badge%20%EB%B0%9C%EA%B8%89%20%EC%95%88%EB%82%B4.pdf/KR/KO)
4. [Credly: SAP Certified Project Manager, SAP Activate](https://www.credly.com/org/sap/badge/sap-certified-project-manager-sap-activate)
5. [Credly: SAP Certified Back-End Developer, ABAP Cloud](https://www.credly.com/org/sap/badge/sap-certified-back-end-developer-abap-cloud)
6. [Credly: Record of Project Experience S/4HANA Cloud](https://www.credly.com/org/sap/badge/record-of-project-experience-in-sap-s-4hana-cloud-p)
7. [Credly: SAP als Top Elite Issuer](https://info.credly.com/sap-top-credly-elite-issuer-2024)
8. [Credly API Terms of Service (v2.1)](https://info.credly.com/api-terms-of-service)
9. [Credly API: Issued Badges](https://docs.credly.com/browse/reference/get_v1-organizations-organization-id-badges)
10. [Credly Workforce Service Addendum](https://info.credly.com/workforce-service-addendum)
11. [GitHub: Credly-Badges über Meta-Tags prüfen (HireKiwi PR)](https://github.com/infinitica-org/HireKiwi/pull/456)
12. [API Evangelist: Credly-API-Profil (Drittquelle)](https://github.com/api-evangelist/credly)

## Methodik
3 Suchanfragen. Gelesen wurden die Credly-API-Bedingungen und die Referenz zu „Issued Badges“ (über web-fetch). Die Bedingungen sind Version 2.1 vom Juli 2023. Es gibt keine Rechtsberatung, die Bewertung ist technisch.
