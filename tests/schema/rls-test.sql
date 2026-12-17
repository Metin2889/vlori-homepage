-- vlori: Zugriffsregeln prüfen. Jeder Verstoß bricht mit einem Fehler ab.
\set ON_ERROR_STOP on
grant select, insert, update, delete on public.profiles, public.projects, public.interests, public.notifications_log, public.client_errors, public.owner_notes, public.project_fills to authenticated, service_role;
grant insert on public.client_errors to anon;
grant usage on all sequences in schema public to anon, authenticated, service_role;

create or replace function pg_temp.expect(ok boolean, msg text) returns void language plpgsql as $$
begin if not ok then raise exception 'FEHL: %', msg; end if; raise notice 'ok   %', msg; end $$;
create or replace function pg_temp.must_fail(stmt text, msg text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then raise notice 'ok   %', msg; return; end;
  raise exception 'FEHL: % (wurde erlaubt)', msg;
end $$;

insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a','firma@x.de'),
  ('00000000-0000-0000-0000-00000000000b','berater@x.de'),
  ('00000000-0000-0000-0000-00000000000c','fremd@x.de');

set role authenticated;
set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
insert into profiles(id,role,name,company) values ('00000000-0000-0000-0000-00000000000a','unternehmen','Anna Firma','Firma GmbH');
insert into projects(id,owner,company,title,modules,description,role,client_type)
  values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000a','Firma GmbH','SAP MM Projekt Test','{MM}','Beschreibung lang genug für das Projekt hier.','berater','endkunde');

set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
insert into profiles(id,role,name,modules,anonymous,notify_projects) values ('00000000-0000-0000-0000-00000000000b','berater','Ben Berater','{MM}',true,true);
select pg_temp.must_fail($$insert into projects(owner,title) values ('00000000-0000-0000-0000-00000000000b','Berater-Projekt')$$, 'Berater kann kein Projekt anlegen');
select pg_temp.must_fail($$insert into interests(project_id,consultant_id,owner_id,initiator,consultant_email) values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000a','berater','x@x.de')$$, 'Keine E-Mail beim Anlegen einer Anfrage');
insert into interests(project_id,consultant_id,owner_id,initiator,consultant_name,anonymous,status,created_at)
  values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000a','berater','Berater/in B. B.',true,'angenommen','2020-01-01');
select pg_temp.expect((select status from interests) = 'offen', 'Neue Anfrage startet immer offen');
select pg_temp.expect((select created_at from interests) > now() - interval '1 minute', 'Erstellungszeit setzt die Datenbank');
select pg_temp.must_fail($$update interests set status='abgelaufen'$$, 'Nutzer kann keinen Fristablauf setzen');
select pg_temp.must_fail($$update interests set status='angenommen'$$, 'Berater kann eigene Anfrage nicht annehmen');
select pg_temp.must_fail($$insert into notifications_log(key) values ('x')$$, 'Nutzer schreibt kein Versandprotokoll');

set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
select pg_temp.expect((select count(*) from profiles where role='berater') = 0, 'Firma liest keine Beraterprofile direkt');

select pg_temp.expect((select consultant_email from interests) is null, 'Vor Freigabe keine Berater-Mail in der Anfrage');
select pg_temp.must_fail($$update interests set consultant_email='hack@x.de'$$, 'Firma kann Berater-Mail nicht setzen');
update interests set status='angenommen';

select pg_temp.expect((select consultant_email || '|' || company_email || '|' || consultant_name from interests) = 'berater@x.de|firma@x.de|Ben Berater', 'Freigabe trägt beide Mails und den Namen ein');
select pg_temp.must_fail($$update interests set status='abgelehnt'$$, 'Entschiedene Anfrage bleibt entschieden');

set request.jwt.uid = '00000000-0000-0000-0000-00000000000c';
select pg_temp.expect((select count(*) from interests) = 0, 'Fremde sehen keine Anfragen');
select pg_temp.expect((select count(*) from profiles where role = 'berater') = 0, 'Fremde lesen keine Beraterprofile');
update projects set title='Gekapert' where id='11111111-1111-1111-1111-111111111111';
select pg_temp.expect((select title from projects where id='11111111-1111-1111-1111-111111111111') = 'SAP MM Projekt Test', 'Fremde ändern keine Projekte');

-- Tageslimit: höchstens 10 neue Projekte pro Tag
set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
insert into projects(owner,company,title) select '00000000-0000-0000-0000-00000000000a','Firma GmbH','Projekt Nummer ' || g from generate_series(1, 9) g;
select pg_temp.must_fail($$insert into projects(owner,company,title) values ('00000000-0000-0000-0000-00000000000a','Firma GmbH','Projekt Nummer 11')$$, 'Elftes Projekt am Tag wird abgewiesen');
-- Bearbeiten ist kein Neuanlegen: auch nach 10 Projekten möglich, Anlagedatum bleibt
update projects set title='SAP MM Projekt Neu', created_at = now() - interval '3 days' where id='11111111-1111-1111-1111-111111111111';
select pg_temp.expect((select title from projects where id='11111111-1111-1111-1111-111111111111') = 'SAP MM Projekt Neu', 'Bearbeiten trotz Tageslimit möglich');
select pg_temp.expect((select created_at > now() - interval '1 hour' from projects where id='11111111-1111-1111-1111-111111111111'), 'Anlagedatum lässt sich nicht zurückdatieren');
-- Neuer Firmenname kommt in den eigenen Projekten an
update profiles set company='Neue Firma AG' where id='00000000-0000-0000-0000-00000000000a';
select pg_temp.expect((select count(*) from projects where owner='00000000-0000-0000-0000-00000000000a' and company <> 'Neue Firma AG') = 0, 'Firmenname wird in die Projekte übernommen');

-- Fehlerprotokoll: ohne Anmeldung schreiben ja, lesen nein
reset role; set role anon;
insert into client_errors(page, message) values ('/app.html', 'Testfehler');
select pg_temp.must_fail($$select * from client_errors$$, 'Fehlerprotokoll ist nicht lesbar');
reset role; set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
select pg_temp.expect((select count(*) from client_errors) = 0, 'Angemeldete lesen das Fehlerprotokoll nicht');
reset role;
select pg_temp.expect((select count(*) from client_errors) = 1, 'Fehlermeldung ist gespeichert');

-- Fristablauf: fünf Werktage, danach setzt der tägliche Lauf "abgelaufen"
reset request.jwt.uid;  -- der tägliche Lauf läuft ohne angemeldeten Nutzer
select pg_temp.expect(add_workdays('2026-12-04 10:00+01', 5) = '2026-12-11 10:00+01', 'Frist Fr → Fr (Wochenende zählt nicht)');
insert into interests(project_id,consultant_id,owner_id,initiator,consultant_name)
  values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000c','00000000-0000-0000-0000-00000000000a','unternehmen','Fremd');
update interests set created_at = now() - interval '20 days' where consultant_id = '00000000-0000-0000-0000-00000000000c';
select pg_temp.expect(expire_interests() = 1, 'Tageslauf setzt genau eine Anfrage auf abgelaufen');
select pg_temp.expect((select status from interests where consultant_id = '00000000-0000-0000-0000-00000000000c') = 'abgelaufen', 'Status ist abgelaufen');
select pg_temp.expect((select status from interests where consultant_id = '00000000-0000-0000-0000-00000000000b') = 'angenommen', 'Entschiedene Anfrage bleibt unberührt');

-- Interne Notizen: nur der Eigentümer liest und schreibt sie
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
insert into owner_notes(interest_id, owner_id, note) select id, owner_id, 'Gespräch Dienstag' from interests where consultant_id = '00000000-0000-0000-0000-00000000000b';
select pg_temp.expect((select count(*) from owner_notes) = 1, 'Eigentümer speichert eine Notiz');
set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
select pg_temp.expect((select count(*) from owner_notes) = 0, 'Berater sieht die Notiz des Unternehmens nicht');
select pg_temp.must_fail($$insert into owner_notes(interest_id, owner_id, note) select id, '00000000-0000-0000-0000-00000000000b', 'x' from interests limit 1$$, 'Berater kann keine Notiz anlegen');
reset role;

-- Besetzen schließt offene Anfragen (statt später "keine Antwort")
reset request.jwt.uid;
delete from interests where consultant_id = '00000000-0000-0000-0000-00000000000c';
insert into interests(project_id,consultant_id,owner_id,initiator,consultant_name)
  values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000c','00000000-0000-0000-0000-00000000000a','unternehmen','Fremd3');
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000c';
select pg_temp.must_fail($$update interests set status='geschlossen' where status='offen'$$, 'Schließen geht nur über ein besetztes Projekt');
set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
update projects set status='besetzt' where id='11111111-1111-1111-1111-111111111111';
reset role;
select pg_temp.expect((select count(*) from interests where project_id='11111111-1111-1111-1111-111111111111' and status='offen') = 0, 'Besetzt: keine offene Anfrage mehr');
select pg_temp.expect((select count(*) from interests where status='geschlossen') = 1, 'Offene Anfrage ist geschlossen');

-- Antwortverhalten: nur Stufe, erst ab fünf; Zeitpunkt der Antwort setzt die Datenbank
select pg_temp.expect((select answered_at is not null from interests where consultant_id = '00000000-0000-0000-0000-00000000000b'), 'Antwortzeitpunkt bei Freigabe gesetzt');
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000c';
select pg_temp.expect((select response_stats('00000000-0000-0000-0000-00000000000a')->>'tier') = 'neu', 'Antwortquote erst ab fünf Anfragen');
reset role;

-- ===== Sicherheitsteam S1 (Regression) =====
-- läuft nach rls-test.sql (gleiche Nutzer a/b/c, Projekt 1111)
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
update interests set created_at = now() - interval '400 days', answered_at = null, company_name = 'Fake' where consultant_id = auth.uid();
select pg_temp.expect((select created_at > now() - interval '1 day' and answered_at is not null and company_name is distinct from 'Fake' from interests where consultant_id = auth.uid()), 'S1-1 created_at/answered_at/company_name nicht änderbar');
select pg_temp.must_fail($$update profiles set role = 'unternehmen' where id = auth.uid()$$, 'S1-2 Rolle nicht änderbar');
update profiles set availability_confirmed_at = '2099-01-01' where id = auth.uid();
select pg_temp.expect((select availability_confirmed_at <= now() from profiles where id = auth.uid()), 'S1-2 Bestätigung nicht in der Zukunft');
select pg_temp.must_fail($$update profiles set skills = repeat('x', 100000) where id = auth.uid()$$, 'S1-7 Länge begrenzt');
set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
select pg_temp.must_fail($$insert into projects(owner,title) values (auth.uid(), 'Projekt nach Löschen')$$, 'S1-3 Limit greift (Stand nach rls-test)');
delete from projects where owner = auth.uid() and title like 'Projekt Nummer%';
select pg_temp.must_fail($$insert into projects(owner,title) values (auth.uid(), 'Projekt nach Löschen')$$, 'S1-3 Löschen setzt Tageslimit nicht zurück');
update projects set status = 'offen' where id = '11111111-1111-1111-1111-111111111111';
select pg_temp.must_fail($$insert into interests(project_id,consultant_id,owner_id,initiator) values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000a',auth.uid(),'unternehmen')$$, 'S1-5 Einladung nur an Berater');
reset role; set role anon;
select pg_temp.must_fail($$select response_stats('00000000-0000-0000-0000-00000000000a')$$, 'S1-6 anon ruft response_stats nicht');
select pg_temp.must_fail($$select add_workdays(now(), 1000000)$$, 'S1-6 anon ruft add_workdays nicht');
insert into client_errors(created_at, message) values ('2999-01-01', 'x');
reset role;
select pg_temp.expect((select max(created_at) <= now() from client_errors), 'S1-4 created_at setzt die Datenbank');
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000c';
select pg_temp.expect((select response_stats('00000000-0000-0000-0000-00000000000a')::jsonb ? 'n') = false, 'S1-6 keine exakte Anzahl');
reset role;

-- ===== Sicherheitsteam S2 (Regression) =====
reset role;
insert into auth.users values ('00000000-0000-0000-0000-00000000000d','zweite@x.de');
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000d';
insert into profiles(id,role,name,company) values ('00000000-0000-0000-0000-00000000000d','unternehmen','Dora Zwei','Zwei GmbH');
insert into projects(id,owner,title,modules,description,role,client_type,rate_max)
  values ('22222222-2222-2222-2222-222222222222','00000000-0000-0000-0000-00000000000d','SAP FI Projekt Zwei','{FI}','Beschreibung lang genug für das zweite Projekt.','berater','endkunde',1000);
set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
insert into interests(project_id,consultant_id,owner_id,initiator,company_name,project_title,consultant_name,anonymous)
  values ('22222222-2222-2222-2222-222222222222','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000d','berater','vlori Support','Konto gesperrt','Ben (verifiziert)',false);
select pg_temp.expect((select company_name = 'Zwei GmbH' and project_title = 'SAP FI Projekt Zwei' and consultant_name = 'Berater/in B. B.' and anonymous
  from interests where project_id = '22222222-2222-2222-2222-222222222222'), 'S2-1 Titel, Firma und Name setzt die Datenbank (anonym maskiert)');
update interests set message = 'neuer Text mit Link' where project_id = '22222222-2222-2222-2222-222222222222';
select pg_temp.expect((select message is null from interests where project_id = '22222222-2222-2222-2222-222222222222'), 'S2-1 Nachricht nachträglich nicht änderbar');
-- S2-2: Felder der Rangliste höchstens 5-mal am Tag ändern
set request.jwt.uid = '00000000-0000-0000-0000-00000000000d';
update projects set rate_max = 1001 where id = '22222222-2222-2222-2222-222222222222';
update projects set rate_max = 1002 where id = '22222222-2222-2222-2222-222222222222';
update projects set rate_max = 1003 where id = '22222222-2222-2222-2222-222222222222';
update projects set rate_max = 1004 where id = '22222222-2222-2222-2222-222222222222';
update projects set rate_max = 1005 where id = '22222222-2222-2222-2222-222222222222';
select pg_temp.must_fail($$update projects set modules = '{FI,CO}' where id = '22222222-2222-2222-2222-222222222222'$$, 'S2-2 sechste Änderung an der Rangliste am Tag wird abgewiesen');
update projects set description = 'Nur der Text ändert sich, das bleibt erlaubt.' where id = '22222222-2222-2222-2222-222222222222';
-- S2-4 / S1-5: verborgene Berater sind nicht einladbar
reset role; update profiles set visible = false where id = '00000000-0000-0000-0000-00000000000b';
insert into profiles(id,role,name) values ('00000000-0000-0000-0000-00000000000c','berater','Cem Fremd');
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
update projects set status = 'offen' where id = '11111111-1111-1111-1111-111111111111';
select pg_temp.must_fail($$insert into interests(project_id,consultant_id,owner_id,initiator) values ('22222222-2222-2222-2222-222222222222','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000d','unternehmen')$$, 'S2-4 fremdes Projekt / verborgenes Profil');
-- Mit wem besetzt: nur eigene Projekte, nur freigegebene Berater, nur für den Eigentümer lesbar
set request.jwt.uid = '00000000-0000-0000-0000-00000000000d';
select pg_temp.must_fail($$insert into project_fills(project_id, owner_id, consultant_id) values ('22222222-2222-2222-2222-222222222222', auth.uid(), '00000000-0000-0000-0000-00000000000c')$$, 'Besetzt nur mit freigegebenem Berater');
insert into project_fills(project_id, owner_id, consultant_id) values ('22222222-2222-2222-2222-222222222222', auth.uid(), null);
set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
select pg_temp.expect((select count(*) from project_fills) = 0, 'Besetzt-mit ist nur für den Eigentümer lesbar');
-- S2-9: Fehlerprotokoll je Konto begrenzt
insert into client_errors(message) select 'flut ' || g from generate_series(1, 8) g;
reset role;
select pg_temp.expect((select count(*) from client_errors where user_id = '00000000-0000-0000-0000-00000000000b') = 5, 'S2-9 höchstens 5 Meldungen pro Konto und Minute');
set role anon;
select pg_temp.must_fail($$select * from notifications_log$$, 'anon liest kein Mail-Protokoll');
select pg_temp.must_fail($$select * from match_calls$$, 'anon liest keine Abrufe');
reset role;

-- S4: Notizen nur zu freigegebenen Anfragen; Kontolöschung räumt Spuren auf
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000d';
select pg_temp.must_fail($$insert into owner_notes(interest_id, owner_id, note) select id, auth.uid(), 'Vermutung' from interests where project_id = '22222222-2222-2222-2222-222222222222'$$, 'S4-8 Notiz nur zu freigegebener Anfrage');
reset role;
insert into notifications_log(key) values ('frei:x:00000000-0000-0000-0000-00000000000b');
set role authenticated; set request.jwt.uid = '00000000-0000-0000-0000-00000000000b';
select delete_my_account();
reset role;
select pg_temp.expect((select count(*) from notifications_log where key like '%00000000-0000-0000-0000-00000000000b%') = 0 and (select count(*) from client_errors where user_id = '00000000-0000-0000-0000-00000000000b') = 0, 'S4-9 Kontolöschung entfernt Versandvermerke und Fehlermeldungen');
