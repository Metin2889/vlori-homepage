# vlori – App-Code (Floot-Export)

Vollständiger Quellcode der vlori-Plattform, exportiert aus Floot (Projektstand vom 29.11.2026, Version `1794869995221`).
Jede Datei wurde gegen die SHA-256-Prüfsumme aus Floot abgeglichen.

| Ordner / Datei | Inhalt |
|---|---|
| `pages/` | Seiten der App (Startseite `_index`, Projekte, Berater, Dashboard, Match Center, Kandidaten, KI-Fachinterview, Nachrichten, Netzwerk, Community, Wissen, Admin …) |
| `components/` | Wiederverwendbare Komponenten (BloomFlower, MatchScore, MatchBreakdown, ProjectCard, ConsultantCard, SiteLayout …) |
| `endpoints/` | Server-Endpunkte (`*_GET.ts` / `*_POST.ts`) mit Zod-Schemas (`*.schema.ts`) |
| `helpers/` | Match Engine (`matchEngine.tsx`), Interview-Logik, Datenbankzugriff (Kysely), Session/Auth, SAP-Katalog |
| `base.css` | Design-Tokens (Kobalt `#1f4fbf`, Newsreader, IBM Plex) |
| `schema.sql` | Datenbankschema (PostgreSQL, nur Struktur, keine Daten) |
| `static/__dev/` | Projektbeschreibung, Designprinzipien, Abhängigkeiten |

Nicht enthalten: die Beispiel-Showcases des Floot-UI-Kits (`*.example.tsx`), Datenbankinhalte, hochgeladene Bilder und Umgebungsvariablen (`JWT_SECRET` u. a.).

Hinweis: Der Code läuft so nur in Floot. Er nutzt Floot-eigene Pakete (`@floot/ai`, `@floot/realtime`) und die Floot-Konventionen für Seiten und Endpunkte. Für einen Betrieb außerhalb von Floot (z. B. Vite + Node + Supabase/Postgres) müssen Routing, Endpunkt-Server, KI-Aufrufe und Realtime ersetzt werden.
