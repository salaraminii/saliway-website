-- Consultation requests from the website form (client-brief.md, section 12).
-- Store only these fields, plus the page language.
-- Run in a Supabase project in an EU region (GDPR, brief section 11).

create table if not exists public.consultation_requests (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 200),
  email        text not null check (char_length(email) between 3 and 254),
  company      text check (company is null or char_length(company) <= 200),
  company_size text check (company_size is null or company_size in ('1', '2–9', '10–49', '50+')),
  message      text not null check (char_length(message) between 1 and 5000),
  consent      boolean not null check (consent = true),
  locale       text not null check (locale in ('sv', 'en'))
);

-- Row Level Security on, with no policies: the browser (anon / authenticated roles)
-- can neither read nor write. The website server writes with the service role key.
alter table public.consultation_requests enable row level security;
revoke all on table public.consultation_requests from anon, authenticated;
-- Newer Supabase projects may not grant table access automatically. The server only inserts.
grant insert on table public.consultation_requests to service_role;

-- Retention: see 20261115000000_retention.sql (12 months).
