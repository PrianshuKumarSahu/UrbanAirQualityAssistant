-- ============================================================================
-- BreatheSafe - Supabase Database Schema & Security Policies (RLS)
-- ============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. Profiles Table
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  location text default 'Delhi',
  has_children boolean default false,
  has_elderly boolean default false,
  has_respiratory_issues boolean default false,
  lifestyle text default 'moderate' check (lifestyle in ('sedentary', 'moderate', 'active')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. Saved Routines Table
-- ----------------------------------------------------------------------------
create table if not exists public.saved_routines (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  aqi_range text default 'Elevated',
  activities jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.saved_routines enable row level security;

-- Saved Routines Policies
create policy "Users can view their own saved routines"
  on public.saved_routines for select
  using (auth.uid() = user_id);

create policy "Users can insert their own saved routines"
  on public.saved_routines for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own saved routines"
  on public.saved_routines for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. Community Impact Logs Table
-- ----------------------------------------------------------------------------
create table if not exists public.impact_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete set null,
  co2_saved_kg numeric default 0,
  pm25_reduced_pct numeric default 0,
  cost_saved_usd numeric default 0,
  actions jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.impact_logs enable row level security;

-- Community Impact Policies
create policy "Anyone can read aggregate community impact"
  on public.impact_logs for select
  using (true);

create policy "Authenticated users can log their impact"
  on public.impact_logs for insert
  with check (auth.uid() = user_id or (auth.uid() is null and user_id is null));

-- ----------------------------------------------------------------------------
-- 4. Automatic Profile Trigger on Signup
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
