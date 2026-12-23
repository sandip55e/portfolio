-- Safe to run more than once: creates anything missing, never deletes or duplicates data.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.projects (
  id bigint generated always as identity primary key,
  title text not null,
  type text not null check (type in ('app','dashboard','ui')),
  layout text not null default 'grid' check (layout in ('grid','chart','kit','board')),
  description text not null,
  stack text not null default '',
  demo_url text,
  code_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.projects add column if not exists image_url text;
create table if not exists public.settings (
  key text primary key,
  value text not null default ''
);
alter table public.messages enable row level security;
alter table public.projects enable row level security;
alter table public.settings enable row level security;
grant all on public.messages, public.projects, public.settings to service_role;
notify pgrst, 'reload schema';
