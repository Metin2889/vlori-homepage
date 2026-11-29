# Architekturüberblick vlori (MVP)
*Phase 3 · Stand: 29.11.2026 · ECC `blueprint`/`architect` · gilt unter der Annahme, dass [ADR-0001](../adr/0001-stack.md) angenommen wird*

## 1. Bausteine

```
                        vlori.de (eine Next.js-App, EU-Hosting)
 ┌────────────────────────────────────────────────────────────────────────────┐
 │  Öffentlich (statisch)        │  App /app (angemeldet)       │  Admin /admin│
 │  - Start Unternehmen          │  - Projekt-Assistent         │  - Prüf-     │
 │  - Start Fachleute            │  - Blaupause (+ PDF)         │    Warteschl.│
 │  - So funktioniert's, FAQ     │  - Profil + Zertifikate      │  - Freischal-│
 │  - Recht, KI-Hinweis          │  - Shortlist + Anfragen      │    tung      │
 │                               │  - Teamübersicht             │  - Protokoll │
 ├───────────────────────────────┴──────────────────────────────┴──────────────┤
 │  Fachlogik (reines TypeScript, ohne Framework, voll unit-getestet)          │
 │   ┌───────────────┐  ┌──────────────────┐  ┌──────────────┐  ┌───────────┐  │
 │   │ Projekt-       │  │ Team-Regelwerk   │  │ Shortlist-   │  │ Zertifikat│  │
 │   │ Erfassung      │→ │ (Rollen×Phasen,  │→ │ Filter       │  │ Prüfung   │  │
 │   │ (LLM-Adapter)  │  │ versioniert)     │  │ (SQL, keine  │  │ (Adapter: │  │
 │   └───────────────┘  └──────────────────┘  │ Punktzahl)   │  │ Hand/Cred-│  │
 │          │ Audit-Log ◄───────┘              └──────────────┘  │ ly später)│  │
 ├──────────┼───────────────────────────────────────────────────────────────────┤
 │  Adapter: │ LLM (Bedrock EU / Mistral) · E-Mail · PDF (Chromium) · Credly   │
 ├───────────┴──────────────────────────────────────────────────────────────────┤
 │  Postgres (EU, Managed, tägliche Backups)                                   │
 └────────────────────────────────────────────────────────────────────────────┘
```

**Grundregel:** Die Fachlogik kennt weder Next.js noch Datenbank noch LLM, sie arbeitet über Schnittstellen (hexagonal). So bleiben Regelwerk und Filter vollständig testbar, und LLM oder Credly lassen sich austauschen.

## 2. Ablauf Team-Blaupause

1. Der Projektgeber beschreibt das Projekt als Freitext.
2. **LLM-Adapter** → strukturierte `Projektangaben`: Ausgangssystem, Zielsystem, Bereitstellung, Module, Zeitraum, Standorte, internes Team. Das Ergebnis wird **schemageprüft**. Fehlende Felder führen zu **Rückfragen**, höchstens N Runden.
3. **Regelwerk** (deterministisch, versioniert) → `Projekttyp` → Rollen je Activate-Phase, Seniorität, Zertifikatscodes, „oft vergessen“-Hinweise mit **fest hinterlegten Begründungstexten**.
4. **Audit-Log** speichert Eingabe, extrahierte Angaben, Prompt-Version, Regelwerk-Version und Ergebnis.
5. Die Kurzfassung wird sofort angezeigt. Die vollständige Fassung schaltet ein Admin frei.
6. **Shortlist je Rolle:** SQL-Filter über die Pflichtkriterien, sortiert nach Verfügbarkeit. Angezeigt wird, welche Kriterien erfüllt sind und welche nicht.

Das LLM **ordnet nur zu**. Es entscheidet nichts über Rollen und bewertet keine Personen.

## 3. Datenmodell (Entwurf)

| Tabelle | Wichtige Felder | Hinweis |
|---|---|---|
| `nutzer` | id, e-mail, rolle (unternehmen / fachkraft / admin), erstellt | Anmeldung über Bibliothek |
| `organisation` | id, name, branche, größe | Projektgeber-Firma |
| `fachkraft_profil` | nutzer_id, titel, rollen[], module[], verfügbar_ab, remote/vor-ort/region, tagessatz_von/bis, sprachen[], sichtbar | **Keine** Altersangaben, keine Berufsjahre (AGG) |
| `projekterfahrung` | profil_id, rolle, projekttyp, module[], zeitraum, kunde_anonym | Ersetzt „Jahre Erfahrung“ |
| `zertifikat_eintrag` | profil_id, code (aus JSON), credly_url, stufe (0–3), geprüft_am, geprüft_von, gültig_bis | Stufe 3 erst nach dem MVP |
| `projekt` | id, organisation_id, freitext, angaben (JSON, schemageprüft), status | |
| `blaupause` | id, projekt_id, regelwerk_version, ergebnis (JSON), freigeschaltet, freigeschaltet_von | Versioniert |
| `blaupause_rolle` | blaupause_id, rolle, phasen[], seniorität, zertifikate[], pflichtkriterien (JSON), status (offen / angefragt / zugesagt / intern / vlori) | Grundlage der Teamübersicht |
| `anfrage` | id, blaupause_rolle_id, profil_id, nachricht, antwort (ja/nein), antwort_text, zeitstempel | |
| `audit_log` | id, art, bezug_id, eingabe, prompt_version, regelwerk_version, ausgabe, zeitstempel | Aufbewahrungsfrist festlegen |
| `manueller_schritt` | id, art, bezug_id, dauer_min, notiz | Für „ab der 3. Wiederholung automatisieren“ |

## 4. Zuordnung der ECC-Werkzeuge in Phase 5

| Baustein | ECC |
|---|---|
| Regelwerk, Filter | `tdd-workflow`, `typescript-patterns`, `hexagonal-architecture` |
| LLM-Adapter | `cost-aware-llm-pipeline`, `prompt-caching-strategy`, `eval-harness`, `ai-regression-testing` |
| Datenbank | `postgres-patterns`, `database-migrations`, Agent `database-reviewer` |
| Seiten, UI | `design-system`, `frontend-patterns`, `frontend-a11y`, `seo` |
| Prüfung | Agenten `code-reviewer`, `security-reviewer`, `typescript-reviewer`, `e2e-testing`, `quality-gate` |

## 5. Offen
- Konkreten EU-Hoster und Kosten vergleichen (nach Annahme des ADR)
- Prototyp für UI5 Web Components im App-Bereich ja/nein (Phase 4)
- Aufbewahrungsfristen für Audit-Log und Profile (Datenschutz)
