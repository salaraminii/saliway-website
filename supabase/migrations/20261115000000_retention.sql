-- Retention rule (privacy policy): a request is deleted 12 months after it was sent.
-- Source: client-brief.md section 12 proposal, adopted on 2026-11-15.
-- Runs every night at 03:00 UTC with pg_cron (Supabase: Database -> Extensions -> pg_cron).

create extension if not exists pg_cron;

select cron.schedule(
  'delete-old-consultation-requests',
  '0 3 * * *',
  $$ delete from public.consultation_requests where created_at < now() - interval '12 months' $$
);
