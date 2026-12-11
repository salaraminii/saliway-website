-- Phase 2 of Sali (client decisions 2026-12-11): Sali in Telegram and the Morning report.
--   telegram_conversations: one Telegram Conversation per chat, deleted one day after the last message (privacy text).
--   chat_daily_stats:       numbers per Swedish day and channel (no text, no IP, no Telegram id), kept 12 months.
--   report_log:             the days a Morning report was sent, so it is sent once.
-- Only the server (service_role) may read or write. RLS on, no policies, no grants for anon/authenticated.

create table if not exists public.telegram_conversations (
  chat_id bigint primary key,
  messages jsonb not null default '[]'::jsonb,
  booking_shown boolean not null default false,
  last_update_id bigint not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists telegram_conversations_updated_at_idx on public.telegram_conversations (updated_at);

create table if not exists public.chat_daily_stats (
  day date not null,
  channel text not null check (channel in ('web', 'telegram')),
  conversations integer not null default 0,
  messages integer not null default 0,
  bookings integer not null default 0,
  limit_hits integer not null default 0,
  primary key (day, channel)
);

create table if not exists public.report_log (
  day date primary key,
  sent_at timestamptz not null default now()
);

alter table public.telegram_conversations enable row level security;
alter table public.chat_daily_stats enable row level security;
alter table public.report_log enable row level security;
revoke all on table public.telegram_conversations, public.chat_daily_stats, public.report_log from anon, authenticated;
grant select, insert, update, delete on table public.telegram_conversations, public.chat_daily_stats, public.report_log to service_role;

-- Telegram may deliver an update twice. True only the first time (and creates the row on the first message).
-- An old row (over one day) starts again empty, so nothing older than a day is ever reused.
create or replace function public.telegram_claim_update(p_chat_id bigint, p_update_id bigint)
returns boolean
language sql
set search_path = ''
as $$
  with up as (
    insert into public.telegram_conversations as c (chat_id, last_update_id)
    values (p_chat_id, p_update_id)
    on conflict (chat_id) do update
      set last_update_id = excluded.last_update_id,
          messages = case when c.updated_at < now() - interval '1 day' then '[]'::jsonb else c.messages end,
          booking_shown = case when c.updated_at < now() - interval '1 day' then false else c.booking_shown end
      where c.last_update_id < excluded.last_update_id
    returning 1
  )
  select exists (select 1 from up);
$$;

-- Adds to one day's numbers.
create or replace function public.chat_count(
  p_day date, p_channel text, p_conversations integer, p_messages integer, p_bookings integer, p_limit_hits integer
)
returns void
language sql
set search_path = ''
as $$
  insert into public.chat_daily_stats as s (day, channel, conversations, messages, bookings, limit_hits)
  values (p_day, p_channel, greatest(p_conversations, 0), greatest(p_messages, 0), greatest(p_bookings, 0), greatest(p_limit_hits, 0))
  on conflict (day, channel) do update set
    conversations = s.conversations + excluded.conversations,
    messages = s.messages + excluded.messages,
    bookings = s.bookings + excluded.bookings,
    limit_hits = s.limit_hits + excluded.limit_hits;
$$;

-- Consultation requests sent on one Swedish day (a count only).
create or replace function public.report_requests_on(p_day date)
returns bigint
language sql
stable
set search_path = ''
as $$
  select count(*) from public.consultation_requests
  where created_at >= (p_day::timestamp at time zone 'Europe/Stockholm')
    and created_at < ((p_day + 1)::timestamp at time zone 'Europe/Stockholm');
$$;

-- True only for the first caller of the day.
create or replace function public.report_claim(p_day date)
returns boolean
language sql
set search_path = ''
as $$
  with ins as (
    insert into public.report_log (day) values (p_day) on conflict (day) do nothing returning 1
  )
  select exists (select 1 from ins);
$$;

revoke all on function public.telegram_claim_update(bigint, bigint) from public, anon, authenticated;
revoke all on function public.chat_count(date, text, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.report_requests_on(date) from public, anon, authenticated;
revoke all on function public.report_claim(date) from public, anon, authenticated;
grant execute on function public.telegram_claim_update(bigint, bigint) to service_role;
grant execute on function public.chat_count(date, text, integer, integer, integer, integer) to service_role;
grant execute on function public.report_requests_on(date) to service_role;
grant execute on function public.report_claim(date) to service_role;

-- Telegram Conversations: deleted one day after the last message. Runs every hour at :20.
select cron.schedule(
  'delete-old-telegram-conversations',
  '20 * * * *',
  $$ delete from public.telegram_conversations where updated_at < now() - interval '1 day' $$
);

-- Daily numbers and report log: kept 12 months, like Consultation requests. Runs every night at 03:30 UTC.
select cron.schedule(
  'delete-old-chat-stats',
  '30 3 * * *',
  $$ delete from public.chat_daily_stats where day < current_date - interval '12 months';
     delete from public.report_log where day < current_date - interval '12 months' $$
);
