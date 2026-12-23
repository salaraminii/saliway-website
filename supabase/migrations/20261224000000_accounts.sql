-- Accounts (docs/PROJECT-NOTES.md, "Accounts"). A person signs in with a code by email: no password is stored.
-- An account is one row in job_users. It can exist before there is a CV.
-- Only adds things, so the website that is live while this runs keeps working.

alter table public.job_users
  add column if not exists name text not null default '' check (char_length(name) <= 80),
  add column if not exists mail_every text not null default 'day' check (mail_every in ('day', 'week', 'never')),
  add column if not exists last_mail_day date,       -- for "once a week"
  add column if not exists extra_run_day date,       -- "search now" after a changed search, once per day
  add column if not exists cv_updated_at timestamptz default now(); -- null = no CV yet
update public.job_users set cv_updated_at = created_at;

-- Jobs: more steps than "applied", an own note, the day of the application, and jobs that the person adds.
alter table public.job_matches
  add column if not exists note text not null default '' check (char_length(note) <= 1000),
  add column if not exists applied_on date,
  add column if not exists own boolean not null default false;
-- Jobs that were marked before this day existed: the day when we found them (the service is one day old).
update public.job_matches set applied_on = day where status = 'applied' and applied_on is null;
alter table public.job_matches alter column score drop not null; -- an own job has no score
alter table public.job_matches drop constraint if exists job_matches_url_check;
alter table public.job_matches add constraint job_matches_url_check check (url like 'https://%' or (own and url = ''));
alter table public.job_matches drop constraint if exists job_matches_status_check;
alter table public.job_matches add constraint job_matches_status_check
  check (status in ('new', 'saved', 'applied', 'interview', 'offer', 'rejected', 'not_relevant'));

-- Sign-in codes. The email address and the code are stored only as keyed hashes. One code per address.
create table if not exists public.account_codes (
  email_hash text primary key,
  code_hash  text not null,
  attempts   smallint not null default 0,
  sent_at    timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Signed-in browsers. The cookie holds a random value; only its hash is stored.
create table if not exists public.account_sessions (
  token_hash   text primary key,
  user_id      uuid not null references public.job_users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz not null default now(),
  expires_at   timestamptz not null
);
create index if not exists account_sessions_user_idx on public.account_sessions (user_id);

alter table public.account_codes enable row level security;
alter table public.account_sessions enable row level security;
revoke all on table public.account_codes, public.account_sessions from anon, authenticated;
grant select, insert, update, delete on table public.account_codes, public.account_sessions to service_role;

-- Saves a new code for ten minutes. False when the last one is less than a minute old: then the old code still works.
create or replace function public.account_put_code(p_email_hash text, p_code_hash text)
returns boolean
language sql
set search_path = ''
as $$
  with put as (
    insert into public.account_codes as c (email_hash, code_hash, expires_at)
    values (p_email_hash, p_code_hash, now() + interval '10 minutes')
    on conflict (email_hash) do update
      set code_hash = excluded.code_hash, attempts = 0, sent_at = now(), expires_at = excluded.expires_at
      where c.sent_at < now() - interval '60 seconds'
    returning 1
  )
  select exists (select 1 from put);
$$;

-- True only once, for the right code. Five wrong tries end the code. The row lock makes each try count.
create or replace function public.account_try_code(p_email_hash text, p_code_hash text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_hash text;
begin
  update public.account_codes
    set attempts = attempts + 1
    where email_hash = p_email_hash and expires_at > now() and attempts < 5
    returning code_hash into v_hash;
  if v_hash is null or v_hash <> p_code_hash then
    return false;
  end if;
  delete from public.account_codes where email_hash = p_email_hash;
  return true;
end;
$$;

-- "Search now": one extra run per Swedish day, for a person who already had a first run.
create or replace function public.job_claim_extra_run(p_user_id uuid, p_day date)
returns boolean
language sql
set search_path = ''
as $$
  with up as (
    update public.job_users as u
    set run_started_at = now(), extra_run_day = p_day
    where u.id = p_user_id
      and u.active
      and u.last_success_at is not null
      and u.extra_run_day is distinct from p_day
      and (u.run_started_at is null or u.run_started_at < now() - interval '6 minutes')
    returning 1
  )
  select exists (select 1 from up);
$$;

revoke all on function public.account_put_code(text, text) from public, anon, authenticated;
revoke all on function public.account_try_code(text, text) from public, anon, authenticated;
revoke all on function public.job_claim_extra_run(uuid, date) from public, anon, authenticated;
grant execute on function public.account_put_code(text, text) to service_role;
grant execute on function public.account_try_code(text, text) to service_role;
grant execute on function public.job_claim_extra_run(uuid, date) to service_role;

-- Every night at 03:50 UTC: old codes and old sign-ins.
select cron.schedule(
  'delete-old-account-data',
  '50 3 * * *',
  $$ delete from public.account_codes where expires_at < now();
     delete from public.account_sessions where expires_at < now() $$
);
