-- Waywell core schema. Browsers never touch these tables: only server code
-- (service_role) has grants. RLS stays on with no anon/authenticated policies.
create table public.clinics (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 120),
  town       text not null check (char_length(town) between 2 and 80),
  country    text not null check (char_length(country) between 2 and 60),
  created_at timestamptz not null default now()
);
create unique index clinics_unique_idx on public.clinics (lower(name), lower(town), lower(country));

create table public.notices (
  id         uuid primary key default gen_random_uuid(),
  clinic_id  uuid not null references public.clinics(id) on delete cascade,
  visit_type text not null,
  photo      text,                          -- base64 JPEG, re-encoded in the browser (no GPS data)
  language   text not null default 'en',
  rules      jsonb not null check (jsonb_typeof(rules) = 'array' and jsonb_array_length(rules) between 1 and 15),
  read_by_ai boolean not null default false,
  flags      int not null default 0,
  hidden     boolean not null default false, -- set by a moderator
  created_at timestamptz not null default now()
);
create index notices_clinic_idx on public.notices (clinic_id, visit_type, created_at desc);

create table public.visits (
  id         uuid primary key default gen_random_uuid(),
  clinic_id  uuid not null references public.clinics(id) on delete cascade,
  visit_type text not null,
  seen       boolean not null,
  missing    text check (missing in ('id','copy','card','referral','money','late','wrong_day','full','other')),
  used_card  boolean not null default false,
  created_at timestamptz not null default now(),
  check (seen or missing is not null)
);
create index visits_clinic_idx on public.visits (clinic_id, visit_type, created_at desc);

create table public.translations (
  notice_id uuid not null references public.notices(id) on delete cascade,
  lang      text not null,
  rules     jsonb not null,
  primary key (notice_id, lang)
);

create table public.rate_events (
  id         bigint generated always as identity primary key,
  key        text not null,
  action     text not null,
  created_at timestamptz not null default now()
);
create index rate_events_idx on public.rate_events (action, key, created_at);

alter table public.clinics      enable row level security;
alter table public.notices      enable row level security;
alter table public.visits       enable row level security;
alter table public.translations enable row level security;
alter table public.rate_events  enable row level security;

grant select, insert, update, delete on public.clinics, public.notices, public.visits,
  public.translations, public.rate_events to service_role;

-- True when this caller, and everyone together, are still under the daily limits.
create function public.take_ticket(p_key text, p_action text, p_max int, p_global_max int)
returns boolean language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext(p_action));
  delete from public.rate_events where created_at < now() - interval '2 days';
  if (select count(*) from public.rate_events where action = p_action and key = p_key
        and created_at > now() - interval '1 day') >= p_max then return false; end if;
  if (select count(*) from public.rate_events where action = p_action
        and created_at > now() - interval '1 day') >= p_global_max then return false; end if;
  insert into public.rate_events (key, action) values (p_key, p_action);
  return true;
end $$;

-- Finds or creates the clinic and adds the notice, all or nothing.
create function public.publish_notice(p_clinic uuid, p_name text, p_town text, p_country text,
  p_visit_type text, p_photo text, p_language text, p_rules jsonb, p_ai boolean)
returns uuid language plpgsql set search_path = '' as $$
declare v_clinic uuid := p_clinic;
begin
  if v_clinic is null then
    insert into public.clinics (name, town, country) values (trim(p_name), trim(p_town), trim(p_country))
      on conflict (lower(name), lower(town), lower(country)) do update set name = public.clinics.name
      returning id into v_clinic;
  end if;
  insert into public.notices (clinic_id, visit_type, photo, language, rules, read_by_ai)
    values (v_clinic, p_visit_type, p_photo, p_language, p_rules, p_ai);
  return v_clinic;
end $$;

create function public.flag_notice(p_id uuid) returns void language sql set search_path = ''
  as $$ update public.notices set flags = flags + 1 where id = p_id $$;

create function public.totals() returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'clinics', (select count(*) from public.clinics),
    'notices', (select count(*) from public.notices where not hidden),
    'visits',  (select count(*) from public.visits),
    'seen',    (select count(*) from public.visits where seen),
    'card_visits', (select count(*) from public.visits where used_card),
    'card_seen',   (select count(*) from public.visits where used_card and seen),
    'missing', coalesce((select jsonb_object_agg(missing, n) from
      (select missing, count(*) n from public.visits where not seen group by missing) m), '{}'::jsonb))
$$;

revoke execute on function public.take_ticket(text,text,int,int), public.publish_notice(uuid,text,text,text,text,text,text,jsonb,boolean),
  public.flag_notice(uuid), public.totals() from public, anon, authenticated;
grant execute on function public.take_ticket(text,text,int,int), public.publish_notice(uuid,text,text,text,text,text,text,jsonb,boolean),
  public.flag_notice(uuid), public.totals() to service_role;
