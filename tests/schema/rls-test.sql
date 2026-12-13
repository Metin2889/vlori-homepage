-- vlori: Zugriffsregeln prüfen. Jeder Verstoß bricht mit einem Fehler ab.
\set ON_ERROR_STOP on
grant select, insert, update, delete on public.profiles, public.projects, public.interests, public.notifications_log to authenticated, service_role;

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
insert into interests(project_id,consultant_id,owner_id,initiator,consultant_name,anonymous)
  values ('11111111-1111-1111-1111-111111111111','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000a','berater','Berater/in B. B.',true);
select pg_temp.must_fail($$update interests set status='angenommen'$$, 'Berater kann eigene Anfrage nicht annehmen');
select pg_temp.must_fail($$insert into notifications_log(key) values ('x')$$, 'Nutzer schreibt kein Versandprotokoll');

set request.jwt.uid = '00000000-0000-0000-0000-00000000000a';
select pg_temp.expect((select count(*) from profiles where role='berater') = 0, 'Firma liest keine Beraterprofile direkt');
select pg_temp.expect((select name from consultant_directory) = 'Berater/in B. B.', 'Verzeichnis zeigt anonymen Berater maskiert');
select pg_temp.expect((select consultant_email from interests) is null, 'Vor Freigabe keine Berater-Mail in der Anfrage');
select pg_temp.must_fail($$update interests set consultant_email='hack@x.de'$$, 'Firma kann Berater-Mail nicht setzen');
update interests set status='angenommen';
select pg_temp.expect((select name from consultant_directory) = 'Ben Berater', 'Nach Freigabe echter Name im Verzeichnis');
select pg_temp.expect((select consultant_email || '|' || company_email || '|' || consultant_name from interests) = 'berater@x.de|firma@x.de|Ben Berater', 'Freigabe trägt beide Mails und den Namen ein');
select pg_temp.must_fail($$update interests set status='abgelehnt'$$, 'Entschiedene Anfrage bleibt entschieden');

set request.jwt.uid = '00000000-0000-0000-0000-00000000000c';
select pg_temp.expect((select count(*) from interests) = 0, 'Fremde sehen keine Anfragen');
select pg_temp.expect((select name from consultant_directory) = 'Berater/in B. B.', 'Für Fremde bleibt der Berater anonym');
update projects set title='Gekapert' where id='11111111-1111-1111-1111-111111111111';
select pg_temp.expect((select title from projects where id='11111111-1111-1111-1111-111111111111') = 'SAP MM Projekt Test', 'Fremde ändern keine Projekte');

reset role; set role anon;
select pg_temp.must_fail($$select * from consultant_directory$$, 'Ohne Anmeldung kein Zugriff aufs Verzeichnis');
reset role;
