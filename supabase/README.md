# vlori: Anmeldung und Datenbank einrichten

Die Seiten laufen ohne Server. Für echte Konten braucht es einen kostenlosen Supabase-Account.
Solange nichts eingetragen ist, läuft alles im **Testmodus**: Konten und Daten bleiben nur im Browser.

## 1. Supabase-Projekt (kostenlos)
1. Auf supabase.com ein Projekt anlegen (Region: Frankfurt, `eu-central-1`).
2. **SQL Editor** öffnen, den Inhalt von `schema.sql` einfügen und ausführen.
3. Unter **Project Settings → API** die *Project URL* und den *anon public* Key kopieren
   und in `startseite/vlori.js` oben bei `VLORI_CONFIG` eintragen.
4. Unter **Authentication → URL Configuration** die Adresse der Seite eintragen
   (Site URL) und `https://DEINE-DOMAIN/app.html` als Redirect URL erlauben.

## 2. Anmeldung mit Google (kostenlos)
Google Cloud Console → APIs & Dienste → Anmeldedaten → OAuth-Client-ID (Webanwendung).
Als Weiterleitungs-URI die Callback-Adresse eintragen, die Supabase unter
Authentication → Providers → Google anzeigt. Client-ID und Secret dort in Supabase eintragen.

## 3. Anmeldung mit Microsoft (kostenlos)
Azure-Portal → App-Registrierungen → Neue Registrierung, Kontotyp „Alle Microsoft-Konten“.
Redirect-URI: wieder die Callback-Adresse aus Supabase (Provider „Azure“). Client-ID und Secret in Supabase eintragen.

## 4. Anmeldung mit Apple (kostenpflichtig)
Braucht das Apple Developer Program (ca. 99 $ pro Jahr): Services ID, Key und Team-ID anlegen
und in Supabase beim Provider „Apple“ eintragen. Bis dahin zeigt der Apple-Button einen Hinweis.

Geheimnisse (Client Secrets) gehören nur in Supabase, nie in diese Dateien.

## 5. E-Mail-Benachrichtigungen (kostenlos bis 3.000 Mails im Monat bei Resend)
Die Edge Function `functions/notify` verschickt:

| Anlass | Empfänger |
| --- | --- |
| Neue Anfrage eines Beraters | Unternehmen |
| Einladung eines Unternehmens | Berater/in |
| Kontakt freigegeben | beide, jeweils mit der Adresse der anderen Seite |
| Absage | die anfragende Seite |
| Einen Werktag vor Fristende | die Seite, die noch antworten muss |
| Frist abgelaufen | die anfragende Seite |
| Neues Projekt ab dem eigenen Mindest-Score | Berater/innen mit eingeschaltetem Projekt-Alarm |

Jede Mail geht höchstens einmal raus (Tabelle `notifications_log`).

1. Bei resend.com ein Konto anlegen, die eigene Domain bestätigen (DNS-Einträge), einen API-Key erzeugen.
   Mit Resend einen Vertrag zur Auftragsverarbeitung abschließen. Open- und Click-Tracking der Domain ausgeschaltet lassen
   (die Datenschutzerklärung sagt: keine Zählpixel, keine Klickverfolgung).
2. Supabase CLI installieren, dann im Ordner dieses Repos:
   ```
   supabase link --project-ref DEIN-PROJEKT
   supabase secrets set WEBHOOK_SECRET=eine-lange-zufaellige-zeichenkette \
     RESEND_API_KEY=re_... MAIL_FROM="vlori <benachrichtigung@DEINE-DOMAIN>" APP_URL=https://DEINE-DOMAIN
   supabase functions deploy notify --no-verify-jwt
   ```
   `--no-verify-jwt`, weil die Funktion stattdessen den Header `x-vlori-secret` prüft.
   Ohne `RESEND_API_KEY` läuft sie als Probelauf und schreibt nur ins Protokoll.
3. **Database → Webhooks** zweimal anlegen, Typ „Supabase Edge Functions“, Funktion `notify`,
   HTTP-Header `x-vlori-secret` mit demselben Geheimnis:
   - Tabelle `interests`, Ereignisse Insert und Update
   - Tabelle `projects`, Ereignis Insert
4. Täglicher Lauf für Erinnerungen: unter **Database → Extensions** `pg_cron` und `pg_net` einschalten,
   dann im SQL Editor das Geheimnis im Vault ablegen (so steht es nicht im Klartext in `cron.job`)
   und den Job anlegen (Projekt-Ref einsetzen):
   ```sql
   select vault.create_secret('GLEICHER-WERT-WIE-WEBHOOK_SECRET', 'vlori_webhook');
   ```
   ```sql
   select cron.schedule('vlori-erinnerungen', '0 7 * * 1-5', $$
     select net.http_post(
       url := 'https://DEIN-PROJEKT.supabase.co/functions/v1/notify?job=reminders',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-vlori-secret',
         (select decrypted_secret from vault.decrypted_secrets where name = 'vlori_webhook')),
       body := '{}'::jsonb)
   $$);
   ```
   `0 7 * * 1-5` ist werktags 7 Uhr UTC, also 8 Uhr in Deutschland (im Sommer 9 Uhr).

### Nach Änderungen am Match Score
Die Funktion rechnet mit derselben Datei wie die Website. Nach jeder Änderung an `startseite/vlori.js`:
```
node tools/sync-core.mjs      # überträgt vlori.js in die Funktion
node tools/test-notify.mjs    # prüft alle Benachrichtigungen ohne Server
supabase functions deploy notify --no-verify-jwt
```

## 6. Matching auf dem Server
Unternehmen lesen keine Beraterprofile direkt. Die Rangliste zu einem eigenen Projekt
(die besten zehn ab Score 50 plus alle Angefragten, anonyme Profile maskiert) liefert die Edge Function `match`:
```
supabase functions deploy match
```
Ohne `--no-verify-jwt`: Supabase prüft das Anmelde-Token, die Funktion prüft, dass das Projekt dem Aufrufer gehört.
Optional `supabase secrets set APP_ORIGIN=https://DEINE-DOMAIN`, damit nur die eigene Seite sie aufrufen darf.

## 7. Schutz vor Missbrauch
- Tageslimits stehen in der Datenbank (Trigger `rate_limit`): 10 Projekte, 30 Anfragen, 50 Einladungen pro Konto und Tag.
- Bot-Schutz bei Registrierung und Anmeldung (kostenlos): bei Cloudflare ein Turnstile-Widget anlegen,
  den **Site Key** in `startseite/vlori.js` bei `turnstileSiteKey` eintragen und den **Secret Key** in Supabase unter
  Authentication → Attack Protection → Captcha (Anbieter Turnstile). Danach den Absatz in der Datenschutzerklärung behalten,
  sonst streichen.

## 8. Fristablauf und Fehlerprotokoll
- Der tägliche Lauf (Abschnitt 5, `?job=reminders`) verschickt Erinnerungen, setzt danach abgelaufene Anfragen
  auf `abgelaufen` (`expire_interests`) und löscht Fehlermeldungen, die älter als 30 Tage sind.
- Fehler aus der App landen in der Tabelle `client_errors`. Lesen im Supabase-Dashboard unter Table Editor.

## 9. Sicherheit vor dem Livegang (Pflicht)

Ergebnis des Sicherheitstests im Dezember 2026. Ohne diese Einstellungen wirken einige Schutzmaßnahmen nicht.

**Supabase → Authentication**
- *Confirm email* einschalten (sonst lassen sich beliebig viele Konten anlegen und Konten erraten).
- Passwort: Mindestlänge 8 und *Leaked password protection* einschalten (die App prüft nur im Browser).
- *Captcha protection* mit Turnstile einschalten und `turnstileSiteKey` in `startseite/vlori.js` setzen.
- *URL Configuration*: Site URL = `https://DOMAIN`, Redirect URLs nur exakt `https://DOMAIN/app.html` (keine Platzhalter mit `*`).
- *Rate Limits* für Anmeldung, Registrierung und Mails nicht erhöhen.
- Projekt in einer EU-Region anlegen (Datenschutzerklärung nennt die EU).

**Edge Functions**
- `APP_ORIGIN` ist Pflicht (`supabase secrets set APP_ORIGIN=https://DOMAIN`); ohne den Wert startet `match` nicht.
- `WEBHOOK_SECRET` mindestens 24 zufällige Zeichen, z. B. `openssl rand -hex 32`. Derselbe Wert im Header der Webhooks und im Vault (siehe oben).
- Geheimnisse jährlich und bei jedem Verdacht erneuern: `WEBHOOK_SECRET` (Webhooks und Vault gleichzeitig), `RESEND_API_KEY`, OAuth-Client-Secrets.

**Website (Hoster)**
- Nur den Ordner `startseite/` veröffentlichen, nie den ganzen Repo-Inhalt (`app/`, `docs/`, `tests/`, `supabase/` gehören nicht auf die Website).
- Jede Seite bringt eine Content-Security-Policy als `<meta>` mit (`node tools/csp.mjs` nach Änderungen an Skripten). Zusätzlich beim Hoster als Header setzen:
  ```
  Strict-Transport-Security: max-age=63072000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), camera=(), microphone=(), payment=()
  X-Frame-Options: DENY
  Content-Security-Policy: frame-ancestors 'none'
  ```
- Dateien `.mjs` müssen als `text/javascript` ausgeliefert werden (GitHub Pages und die meisten Hoster tun das).

**Mail-Domain (Resend)**
- SPF- und DKIM-Einträge aus Resend setzen, dazu `_dmarc` mit `v=DMARC1; p=quarantine; rua=mailto:ADRESSE`.

**Betrieb**
- Backups: prüfen, was der Supabase-Tarif sichert; zusätzlich wöchentlich `supabase db dump` verschlüsselt außerhalb ablegen.
- Notfall: Wer schaltet ab (Edge Functions pausieren, Projekt pausieren), wer erneuert die Geheimnisse; Datenpanne binnen 72 Stunden an die Aufsichtsbehörde melden (Art. 33 DSGVO).
- GitHub: Branch-Schutz für `main` (Prüfung „Tests“ muss grün sein), Dependabot-Alerts, Code Scanning und *Private vulnerability reporting* einschalten (siehe `SECURITY.md`).
