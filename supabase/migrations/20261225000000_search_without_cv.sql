-- Job matching without a CV (client request 2026-12-23): the person chooses job titles and filters.
-- "Can we search for this person?" no longer means "is there a CV?", but "is there at least one job title?".
-- The database works it out, so it can never differ from the profile. Safe to run before the deployment: it only adds a column.
alter table public.job_users
  add column if not exists has_search boolean
  generated always as ((profile -> 'titles' -> 0) is not null or (profile -> 'ownTitles' -> 0) is not null) stored;
