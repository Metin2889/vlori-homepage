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
   dann im SQL Editor (Projekt-Ref und Geheimnis einsetzen):
   ```sql
   select cron.schedule('vlori-erinnerungen', '0 7 * * 1-5', $$
     select net.http_post(
       url := 'https://DEIN-PROJEKT.supabase.co/functions/v1/notify?job=reminders',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-vlori-secret', 'eine-lange-zufaellige-zeichenkette'),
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

