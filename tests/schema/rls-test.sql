-- vlori: Zugriffsregeln prüfen. Jeder Verstoß bricht mit einem Fehler ab.
\set ON_ERROR_STOP on
grant select, insert, update, delete on public.profiles, public.projects, public.interests, public.notifications_log, public.client_errors, public.owner_notes to authenticated, service_role;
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
