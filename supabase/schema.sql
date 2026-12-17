-- vlori: Datenbank für Supabase (kostenloser Tarif reicht).
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen.
-- Zugriffsregeln (RLS): Jede Person sieht und ändert nur, was ihr zusteht.

create extension if not exists pgcrypto;

-- Profile: Berater/in oder Unternehmen. Keine E-Mail-Adressen hier (die stehen nur in auth.users).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('berater', 'unternehmen')),
  name text not null check (char_length(name) between 2 and 120),
  company text default '',
  headline text,
  modules text[] not null default '{}',
  skills text,
  rate integer check (rate is null or rate between 0 and 10000),
  available_from date,
  remote text check (remote is null or remote in ('remote', 'hybrid', 'vor_ort')),
  location text,
  about text check (about is null or char_length(about) <= 2000),
  roles text[] not null default '{}',
  releases text[] not null default '{}',
  languages text[] not null default '{}',
  industries text[] not null default '{}',
  workload_max integer check (workload_max is null or workload_max between 10 and 100),
  visible boolean not null default true,
  anonymous boolean not null default false,
  festanstellung boolean not null default false,
  notify_projects boolean not null default false,
  notify_min_score integer not null default 70 check (notify_min_score between 50 and 95),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users (id) on delete cascade,
  company text not null default '',
  title text not null check (char_length(title) between 5 and 120),
  modules text[] not null default '{}',
  skills text,
  start date,
  duration integer check (duration is null or duration between 1 and 60),
  workload integer check (workload is null or workload between 10 and 100),
  remote text check (remote is null or remote in ('remote', 'hybrid', 'vor_ort')),
  location text,
  rate_max integer check (rate_max is null or rate_max between 0 and 10000),
  description text check (description is null or char_length(description) <= 4000),
  role text check (role is null or role in ('berater', 'entwickler', 'architekt', 'projektleitung', 'support')),
  release text check (release is null or release in ('s4', 'cloud', 'ecc', 'migration')),
  language text default 'de',
  industry text,
  client_type text check (client_type is null or client_type in ('endkunde', 'agentur', 'beratung')),
  status text not null default 'offen' check (status in ('offen', 'besetzt')),
  filled_with uuid references auth.users(id) on delete set null,  -- mit wem besetzt (optional, nur für den Eigentümer)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_status_idx on public.projects (status, created_at desc);

-- Interessen und Einladungen. E-Mail-Adressen stehen erst drin, wenn die jeweilige Person zustimmt.
create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  consultant_id uuid not null references auth.users (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  initiator text not null check (initiator in ('berater', 'unternehmen')),
  status text not null default 'offen' check (status in ('offen', 'angenommen', 'abgelehnt', 'abgelaufen', 'geschlossen')),
  message text check (message is null or char_length(message) <= 600),
  project_title text,
  company_name text,
  consultant_name text,
  consultant_email text,
  company_email text,
  anonymous boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, consultant_id)
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.interests enable row level security;

-- Profile: angemeldete Nutzer sehen sichtbare Berater und Unternehmen; jede/r pflegt nur das eigene.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or role = 'unternehmen');
drop policy if exists profiles_write on public.profiles;
create policy profiles_write on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Projekte: offene sieht jede angemeldete Person, eigene immer; nur Unternehmen legen an.
drop policy if exists projects_read on public.projects;
create policy projects_read on public.projects for select to authenticated
  using (status = 'offen' or owner = auth.uid()
         or exists (select 1 from public.interests i where i.project_id = projects.id and i.consultant_id = auth.uid()));
drop policy if exists projects_insert on public.projects;
create policy projects_insert on public.projects for insert to authenticated
  with check (owner = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'unternehmen'));
drop policy if exists projects_update on public.projects;
create policy projects_update on public.projects for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists projects_delete on public.projects;
create policy projects_delete on public.projects for delete to authenticated using (owner = auth.uid());

-- Interessen: nur die beiden Beteiligten.
drop policy if exists interests_read on public.interests;
create policy interests_read on public.interests for select to authenticated
  using (consultant_id = auth.uid() or owner_id = auth.uid());
drop policy if exists interests_insert on public.interests;
create policy interests_insert on public.interests for insert to authenticated
  with check (
    exists (select 1 from public.projects p where p.id = project_id and p.owner = owner_id and p.status = 'offen')
    and (
      (initiator = 'berater' and consultant_id = auth.uid())
      or (initiator = 'unternehmen' and owner_id = auth.uid())
    )
    and consultant_email is null and company_email is null
  );
drop policy if exists interests_update on public.interests;
create policy interests_update on public.interests for update to authenticated
  using (consultant_id = auth.uid() or owner_id = auth.uid())
  with check (consultant_id = auth.uid() or owner_id = auth.uid());

-- Schutz: Nur die jeweils andere Seite darf annehmen oder ablehnen; E-Mails setzt niemand selbst.
create or replace function public.interests_guard() returns trigger language plpgsql as $$
begin
  if new.project_id <> old.project_id or new.consultant_id <> old.consultant_id or new.owner_id <> old.owner_id
     or new.initiator <> old.initiator or new.anonymous <> old.anonymous then
    raise exception 'Nicht erlaubt';
  end if;
  if new.consultant_email is distinct from old.consultant_email or new.company_email is distinct from old.company_email
     or new.consultant_name is distinct from old.consultant_name then
    raise exception 'Nicht erlaubt';
  end if;
  if new.status <> old.status then
    if old.status <> 'offen' then raise exception 'Bereits entschieden'; end if;
    -- Ablauf setzt nur der tägliche Lauf (expire_interests, ohne angemeldeten Nutzer)
    if new.status = 'abgelaufen' then
      if auth.uid() is not null then raise exception 'Nicht erlaubt'; end if;
      return new;
    end if;
    -- Geschlossen wird eine offene Anfrage nur, wenn ihr Projekt besetzt ist (Trigger projects_close)
    if new.status = 'geschlossen' then
      if (select status from public.projects where id = new.project_id) <> 'besetzt' then raise exception 'Nicht erlaubt'; end if;
      return new;
    end if;
    if old.initiator = 'berater' and auth.uid() <> old.owner_id then raise exception 'Nicht erlaubt'; end if;
    if old.initiator = 'unternehmen' and auth.uid() <> old.consultant_id then raise exception 'Nicht erlaubt'; end if;
  end if;
  return new;
end $$;
drop trigger if exists interests_guard on public.interests;
create trigger interests_guard before update on public.interests for each row execute function public.interests_guard();

-- Bei Zustimmung: Kontakt und echten Namen eintragen (läuft nach dem Schutz, Namen alphabetisch).
create or replace function public.interests_reveal() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'angenommen' and old.status <> 'angenommen' then
    new.consultant_email := (select email from auth.users where id = new.consultant_id);
    new.company_email := (select email from auth.users where id = new.owner_id);
    new.consultant_name := coalesce((select name from public.profiles where id = new.consultant_id), new.consultant_name);
  end if;
  return new;
end $$;
drop trigger if exists interests_reveal on public.interests;
create trigger interests_reveal before update on public.interests for each row execute function public.interests_reveal();

-- Projekt besetzt: offene Anfragen und Einladungen werden geschlossen (statt später "keine Antwort")
create or replace function public.projects_close() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'besetzt' and old.status = 'offen' then
    update public.interests set status = 'geschlossen', updated_at = now() where project_id = new.id and status = 'offen';
  end if;
  return null;
end $$;
drop trigger if exists projects_close on public.projects;
create trigger projects_close after update of status on public.projects for each row execute function public.projects_close();

-- Interne Notizen des Unternehmens zu einer Anfrage: nur der Eigentümer liest und schreibt sie.
create table if not exists public.owner_notes (
  interest_id uuid primary key references public.interests(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  note text not null default '' check (char_length(note) <= 2000),
  updated_at timestamptz not null default now()
);
alter table public.owner_notes enable row level security;
drop policy if exists owner_notes_rw on public.owner_notes;
create policy owner_notes_rw on public.owner_notes for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and exists (select 1 from public.interests i where i.id = interest_id and i.owner_id = auth.uid()));

-- Verfügbarkeit bestätigt am (Berater klickt „Stimmt noch“); alte, unbestätigte Angaben zählen im Score nicht voll
alter table public.profiles add column if not exists availability_confirmed_at timestamptz;
-- Antwortzeitpunkt für die Antwortquote der Unternehmen
alter table public.interests add column if not exists answered_at timestamptz;
create or replace function public.interests_answered() returns trigger language plpgsql as $$
begin
  if new.status <> old.status and old.status = 'offen' and new.status in ('angenommen', 'abgelehnt', 'geschlossen') then new.answered_at := now(); end if;
  return new;
end $$;
drop trigger if exists interests_answered on public.interests;
create trigger interests_answered before update on public.interests for each row execute function public.interests_answered();

-- Antwortverhalten eines Unternehmens, nur als Stufe und erst ab fünf Anfragen (letzte 180 Tage).
-- Gibt keine einzelnen Anfragen heraus; Berater sehen so, ob sich eine Anfrage lohnt.
create or replace function public.response_stats(owner uuid) returns json
language sql stable security definer set search_path = public as $$
  with x as (
    select status, answered_at, created_at from public.interests
    where owner_id = owner and initiator = 'berater' and created_at > now() - interval '180 days' and status <> 'offen'
  )
  select case when count(*) < 5 then json_build_object('n', count(*), 'tier', 'neu')
    else json_build_object('n', count(*),
      'tier', case when avg((status in ('angenommen','abgelehnt','geschlossen'))::int) >= 0.8 then 'hoch'
                   when avg((status in ('angenommen','abgelehnt','geschlossen'))::int) >= 0.5 then 'mittel' else 'niedrig' end,
      'fast', coalesce(percentile_cont(0.5) within group (order by extract(epoch from answered_at - created_at)) filter (where answered_at is not null) <= 2 * 86400, false))
  end from x
$$;
grant execute on function public.response_stats(uuid) to authenticated;

-- Beraterliste für Unternehmen: gibt es bewusst nicht. Unternehmen lesen keine Beraterprofile;
-- die Rangliste für ein eigenes Projekt liefert die Edge Function "match" (nur Top 10, maskiert).
drop view if exists public.consultant_directory;

-- Konto löschen (DSGVO): entfernt alle eigenen Daten und das Login.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- Versandprotokoll der Benachrichtigungen: jede Mail höchstens einmal.
-- Nur die Edge Function (Service-Rolle) liest und schreibt; für Nutzer gibt es keine Regel.
create table if not exists public.notifications_log (
  key text primary key,
  sent_at timestamptz not null default now()
);
alter table public.notifications_log enable row level security;

-- ---------------------------------------------------------------------------
-- Antwortfrist: fünf Werktage (Mo–Fr, deutsche Zeit), gleiche Regel wie V.deadline in vlori.js.
create or replace function public.add_workdays(start_at timestamptz, days integer) returns timestamptz
language plpgsql immutable as $$
declare t timestamp := start_at at time zone 'Europe/Berlin'; n integer := 0;
begin
  while n < days loop
    t := t + interval '1 day';
    if extract(isodow from t) < 6 then n := n + 1; end if;
  end loop;
  return t at time zone 'Europe/Berlin';
end $$;

-- Setzt offene Anfragen nach Fristende auf "abgelaufen". Aufruf täglich (Edge Function notify).
create or replace function public.expire_interests() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.interests set status = 'abgelaufen', updated_at = now()
  where status = 'offen' and public.add_workdays(created_at, 5) < now();
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.expire_interests() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Schutz vor Missbrauch: Tageslimits je Konto (großzügig für echte Nutzung, eng für Spam).
create or replace function public.rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare n integer; lim integer; who uuid := auth.uid();
begin
  if who is null then return new; end if;
  -- Zeitpunkt und Anfangsstatus bestimmt die Datenbank, nicht der Nutzer
  new.created_at := now();
  if tg_table_name = 'interests' then new.status := 'offen'; end if;
  if tg_table_name = 'projects' then
    lim := 10;
    select count(*) into n from public.projects where owner = who and created_at > now() - interval '1 day';
  elsif new.initiator = 'berater' then
    lim := 30;
    select count(*) into n from public.interests where consultant_id = who and initiator = 'berater' and created_at > now() - interval '1 day';
  else
    lim := 50;
    select count(*) into n from public.interests where owner_id = who and initiator = 'unternehmen' and created_at > now() - interval '1 day';
  end if;
  if n >= lim then
    raise exception 'Tageslimit erreicht (% pro Tag). Bitte morgen weitermachen.', lim using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists projects_rate_limit on public.projects;
create trigger projects_rate_limit before insert on public.projects for each row execute function public.rate_limit();
drop trigger if exists interests_rate_limit on public.interests;
create trigger interests_rate_limit before insert on public.interests for each row execute function public.rate_limit();

-- ---------------------------------------------------------------------------
-- Projekte: Firmenname immer aus dem Profil des Eigentümers; Anlagedatum und Eigentümer fest.
create or replace function public.projects_company() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- Anlagedatum und Eigentümer lassen sich nachträglich nicht ändern (sonst ließe sich das Tageslimit umgehen)
  if tg_op = 'UPDATE' then new.created_at := old.created_at; new.owner := old.owner; end if;
  new.company := coalesce((select company from public.profiles where id = new.owner), new.company, '');
  return new;
end $$;
drop trigger if exists projects_company on public.projects;
create trigger projects_company before insert or update on public.projects for each row execute function public.projects_company();
create or replace function public.profiles_company_sync() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.projects set company = coalesce(new.company, '') where owner = new.id and company is distinct from coalesce(new.company, '');
  return null;
end $$;
drop trigger if exists profiles_company_sync on public.profiles;
create trigger profiles_company_sync after update of company on public.profiles for each row execute function public.profiles_company_sync();

-- ---------------------------------------------------------------------------
-- Fehlerprotokoll aus dem Browser: nur schreiben, nicht lesen (lesen nur im Supabase-Dashboard).
create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  page text check (char_length(page) <= 300),
  message text not null check (char_length(message) <= 1000),
  stack text check (char_length(stack) <= 4000),
  user_agent text check (char_length(user_agent) <= 300)
);
alter table public.client_errors enable row level security;
drop policy if exists client_errors_insert on public.client_errors;
create policy client_errors_insert on public.client_errors for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
-- Höchstens 20 Meldungen pro Minute insgesamt, damit niemand die Tabelle flutet.
create or replace function public.client_errors_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.client_errors where created_at > now() - interval '1 minute') >= 20 then
    return null;
  end if;
  return new;
end $$;
drop trigger if exists client_errors_limit on public.client_errors;
create trigger client_errors_limit before insert on public.client_errors for each row execute function public.client_errors_limit();
-- Alte Meldungen nach 30 Tagen löschen (Aufruf täglich mit expire_interests).
create or replace function public.prune_client_errors() returns void
language sql security definer set search_path = public as $$
  delete from public.client_errors where created_at < now() - interval '30 days';
$$;
revoke all on function public.prune_client_errors() from public, anon, authenticated;
