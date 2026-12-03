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
