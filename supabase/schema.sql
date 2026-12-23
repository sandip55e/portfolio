-- Run this once in Supabase: SQL Editor > New query > paste > Run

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

-- Lock both tables: only the server (service role key) can read or write.
alter table public.messages enable row level security;
alter table public.projects enable row level security;

-- Sample projects. Edit or delete them in Table Editor > projects.
insert into public.projects (title, type, layout, description, stack, sort_order) values
 ('ShopSwift storefront','app','grid','An online store with product search, a persistent cart and a three-step checkout.','React, Redux Toolkit, Stripe',1),
 ('PulseBoard analytics','dashboard','chart','A live metrics dashboard with date filters, sortable tables and CSV export.','React, TypeScript, TanStack Query',2),
 ('Ember UI kit','ui','kit','A set of accessible, themeable components with keyboard support and docs.','React, Storybook, Testing Library',3),
 ('TaskFlow planner','app','board','A drag-and-drop task board that keeps working offline.','Next.js, Zustand, IndexedDB',4);

create table if not exists public.settings (
  key text primary key,
  value text not null default ''
);
alter table public.settings enable row level security;
-- Set your number: country code + number, digits only (example India: 919876543210)
insert into public.settings (key, value) values ('whatsapp_number', '') on conflict (key) do nothing;

-- Optional project screenshots (used by the admin panel)
alter table public.projects add column if not exists image_url text;
