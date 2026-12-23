-- Job matching (docs/PROJECT-NOTES.md, "Job matching"). Free service: finds job ads on Platsbanken that fit a CV.
--   job_users:   one row per person: email, the profile the AI read from the CV, and the filters. The CV itself is never stored.
--   job_matches: the ads that were selected for a person (max 5 a day) and what the person did with them.
--   job_seen:    ad ids that were already compared with this person's profile, so the AI is not paid twice.
-- Only the server (service_role) may read or write. RLS on, no policies, no grants for anon/authenticated.

create table if not exists public.job_users (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  email           text not null check (char_length(email) between 3 and 254 and email = lower(email)),
  locale          text not null check (locale in ('sv', 'en')),
  explain_lang    text not null check (explain_lang in ('sv', 'en', 'fa', 'ar', 'ckb')),
  profile         jsonb not null,
  filters         jsonb not null,
  consent_at      timestamptz not null default now(),
  link_version    integer not null default 1,   -- raise it to make old personal links stop working
  link_sent_at    timestamptz,
  confirmed_at    timestamptz,                  -- set when the person presses Start on the personal page
  active          boolean not null default true,
  last_seen_at    timestamptz not null default now(),
  run_started_at  timestamptz,
  last_run_day    date,                         -- Swedish day of the last finished run
  last_success_at timestamptz
);
create unique index if not exists job_users_email_key on public.job_users (email);

create table if not exists public.job_matches (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.job_users (id) on delete cascade,
  ad_id      text not null check (char_length(ad_id) <= 100),
  day        date not null,
  score      smallint not null check (score between 1 and 10),
  headline   text not null,
  employer   text not null default '',
  place      text not null default '',
  reason     text not null default '',
  gap        text not null default '',
  swedish    text not null default 'unclear' check (swedish in ('fluent', 'basic', 'english_ok', 'unclear')),
  workplace  text not null default 'unclear' check (workplace in ('onsite', 'hybrid', 'remote', 'unclear')),
  deadline   date,
  url        text not null check (url like 'https://%'),
  status     text not null default 'new' check (status in ('new', 'applied', 'not_relevant')),
  created_at timestamptz not null default now(),
  unique (user_id, ad_id)
);
create index if not exists job_matches_user_day_idx on public.job_matches (user_id, day desc);

create table if not exists public.job_seen (
  user_id uuid not null references public.job_users (id) on delete cascade,
  ad_id   text not null,
  seen_at timestamptz not null default now(),
  primary key (user_id, ad_id)
);
create index if not exists job_seen_seen_at_idx on public.job_seen (seen_at);

alter table public.job_users enable row level security;
alter table public.job_matches enable row level security;
alter table public.job_seen enable row level security;
revoke all on table public.job_users, public.job_matches, public.job_seen from anon, authenticated;
grant select, insert, update, delete on table public.job_users, public.job_matches, public.job_seen to service_role;

-- Starts one run for one person. True only for the first caller, so two runs can never overlap.
--   p_day null: the first run, from the Start button. Allowed until one run has succeeded.
--   p_day set:  the daily run. Allowed once per Swedish day.
create or replace function public.job_claim_run(p_user_id uuid, p_day date)
returns boolean
language sql
set search_path = ''
as $$
  with up as (
    update public.job_users as u
    set run_started_at = now(), confirmed_at = coalesce(u.confirmed_at, now())
    where u.id = p_user_id
      and u.active
      and (u.run_started_at is null or u.run_started_at < now() - interval '6 minutes')
      and case when p_day is null then u.last_success_at is null
               else u.confirmed_at is not null and u.last_run_day is distinct from p_day end
    returning 1
  )
  select exists (select 1 from up);
$$;
revoke all on function public.job_claim_run(uuid, date) from public, anon, authenticated;
grant execute on function public.job_claim_run(uuid, date) to service_role;

-- Retention (privacy text). Runs every night at 03:40 UTC.
--   not confirmed within 2 days: deleted. Not opened for 6 months: deleted. Matches: 6 months. Seen ids: 60 days.
select cron.schedule(
  'delete-old-job-matching-data',
  '40 3 * * *',
  $$ delete from public.job_users where confirmed_at is null and created_at < now() - interval '2 days';
     delete from public.job_users where last_seen_at < now() - interval '6 months';
     delete from public.job_matches where created_at < now() - interval '6 months';
     delete from public.job_seen where seen_at < now() - interval '60 days' $$
);
