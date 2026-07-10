-- Adds a profile photo field. Additive only — existing RLS policies on
-- `profile` already cover this column (policies are table-level).

alter table profile add column if not exists photo_url text;
