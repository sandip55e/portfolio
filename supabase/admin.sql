-- Run once in Supabase: SQL Editor > New query > paste > Run
-- Adds optional project screenshots.
alter table public.projects add column if not exists image_url text;
