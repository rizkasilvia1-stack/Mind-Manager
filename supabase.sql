-- MindManager / Ruangpikir - Supabase Schema
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text default '#4C7A5B',
  icon text default 'folder',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  title text default 'Untitled',
  content text default '',
  category_id uuid references categories(id) on delete set null,
  is_pinned boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Untitled',
  type text not null default 'capture_ideas',
  description text default '',
  category_id uuid references categories(id) on delete set null,
  content jsonb default '{"nodes": [], "edges": []}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table if not exists system_settings (
  id text primary key default 'system_settings',
  app_language text default 'en',
  default_landing_page text default 'dashboard',
  default_template text default 'capture_ideas',
  appearance text default 'light',
  supabase_url text default '',
  supabase_anon_key text default '',
  use_supabase_as_main_storage boolean default false,
  updated_at timestamptz default now()
);
insert into system_settings (id, app_language, default_landing_page, default_template, appearance)
values ('system_settings', 'en', 'dashboard', 'capture_ideas', 'light')
on conflict (id) do nothing;
insert into categories (name, color, icon) values
  ('Ide', '#E8B84B', 'lightbulb'),
  ('Kerja', '#4C7A5B', 'briefcase'),
  ('Pribadi', '#C97C5D', 'user'),
  ('Belajar', '#3A5A6B', 'book'),
  ('Keuangan', '#8B5E3C', 'wallet'),
  ('Lainnya', '#7A7A7A', 'folder')
on conflict do nothing;
create index if not exists idx_notes_category on notes(category_id);
create index if not exists idx_projects_type on projects(type);
create index if not exists idx_projects_updated on projects(updated_at desc);
alter table categories enable row level security;
alter table notes enable row level security;
alter table projects enable row level security;
alter table system_settings enable row level security;
drop policy if exists "allow all" on categories;
drop policy if exists "allow all" on notes;
drop policy if exists "allow all" on projects;
drop policy if exists "allow all" on system_settings;
create policy "allow all" on categories for all using (true) with check (true);
create policy "allow all" on notes for all using (true) with check (true);
create policy "allow all" on projects for all using (true) with check (true);
create policy "allow all" on system_settings for all using (true) with check (true);
