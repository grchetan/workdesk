-- WorkDesk Database Setup
-- Supabase SQL Editor mein yeh poora code paste karo aur Run karo

-- 1. DOMAINS TABLE
create table if not exists domains (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  provider text default 'Unknown',
  type text default 'domain',
  expiry date,
  note text default '',
  created_at timestamptz default now()
);

-- 2. PROJECTS TABLE
create table if not exists projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  status text default 'pending',
  date date,
  description text default '',
  created_at timestamptz default now()
);

-- 3. NOTES TABLE
create table if not exists notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default 'Untitled',
  body text default '',
  created_at timestamptz default now()
);

-- 4. SECURITY: Row Level Security ON karo
alter table domains enable row level security;
alter table projects enable row level security;
alter table notes enable row level security;

-- 5. POLICIES: Har user sirf apna data dekhe
create policy "Users manage own domains"
  on domains for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own projects"
  on projects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own notes"
  on notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
