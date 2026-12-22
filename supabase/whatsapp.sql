-- Run once in Supabase SQL Editor (also appended to schema.sql for new setups)
create table if not exists public.settings (
  key text primary key,
  value text not null default ''
);
alter table public.settings enable row level security;
-- Set your number: country code + number, digits only (example India: 919876543210)
insert into public.settings (key, value) values ('whatsapp_number', '') on conflict (key) do nothing;
