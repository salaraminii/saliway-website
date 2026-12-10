-- Guards for Sali, the chat assistant (GLOSSARY.md). Numbers only: no message text, no plain IP address.
--   chat_ip_usage:   messages per hashed IP per day (limit 60). Rows older than one day are deleted.
--   chat_spend:      AI cost per month in micro-dollars (cap 10 USD).
-- Only the server (service_role) may read or write. RLS on, no policies, no grants for anon/authenticated.

create table if not exists public.chat_ip_usage (
  ip_hash text not null,
  day date not null default (now() at time zone 'utc')::date,
  count integer not null default 0,
  primary key (ip_hash, day)
);

create table if not exists public.chat_spend (
  month text primary key,          -- 'YYYY-MM' (UTC)
  micro_usd bigint not null default 0
);

alter table public.chat_ip_usage enable row level security;
alter table public.chat_spend enable row level security;
revoke all on table public.chat_ip_usage, public.chat_spend from anon, authenticated;
grant select, insert, update, delete on table public.chat_ip_usage, public.chat_spend to service_role;

-- Counts one message for this IP today. Returns false (and does not count) when the limit is reached.
-- One statement, so two parallel requests cannot both pass the last free slot.
create or replace function public.chat_take_ip_slot(p_ip_hash text, p_limit integer)
returns boolean
language sql
set search_path = ''
as $$
  with up as (
    insert into public.chat_ip_usage as u (ip_hash, day, count)
    values (p_ip_hash, (now() at time zone 'utc')::date, 1)
    on conflict (ip_hash, day) do update
      set count = u.count + 1
      where u.count < p_limit
    returning 1
  )
  select exists (select 1 from up);
$$;

-- Adds the cost of one answer to this month.
create or replace function public.chat_add_spend(p_month text, p_micro_usd bigint)
returns void
language sql
set search_path = ''
as $$
  insert into public.chat_spend as s (month, micro_usd)
  values (p_month, greatest(p_micro_usd, 0))
  on conflict (month) do update set micro_usd = s.micro_usd + greatest(excluded.micro_usd, 0);
$$;

revoke all on function public.chat_take_ip_slot(text, integer) from public, anon, authenticated;
revoke all on function public.chat_add_spend(text, bigint) from public, anon, authenticated;
grant execute on function public.chat_take_ip_slot(text, integer) to service_role;
grant execute on function public.chat_add_spend(text, bigint) to service_role;

-- Hashed IP counts are kept for one day only (privacy text). Runs every night at 03:10 UTC.
select cron.schedule(
  'delete-old-chat-ip-usage',
  '10 3 * * *',
  $$ delete from public.chat_ip_usage where day < (now() at time zone 'utc')::date $$
);
