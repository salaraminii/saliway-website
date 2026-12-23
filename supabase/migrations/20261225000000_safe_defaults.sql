-- Security review 2026-12-23. Supabase gives the public keys (anon, authenticated) all rights on every new table and
-- function in "public". The website never uses these keys: only the server (service_role) reads and writes.
-- From now on a new table, function or sequence is closed for them from the first moment, also if somebody forgets
-- "revoke" or row level security in a later migration. Nothing changes for the tables that exist: they are closed already.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
-- PostgreSQL itself lets everybody run a new function. This default can only be changed for the whole role.
alter default privileges for role postgres revoke execute on functions from public;
