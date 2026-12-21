-- Elementals — Public Leaderboard & Player Trophy Showcase Table (Supabase SQL)
-- Paste this into your Supabase Dashboard -> SQL Editor -> New Query -> Run

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  callsign text not null default 'Traveler',
  equipped_badge text not null default '🏆',
  equipped_title text not null default 'Astral Traveler',
  has_gold_nameplate boolean not null default false,
  has_platinum_seal boolean not null default false,
  achievement_count integer not null default 0,
  clear_count integer not null default 0,
  party_level integer not null default 1,
  highest_difficulty text not null default 'Standard',
  unlocked_ids jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Index for fast Leaderboard sorting
create index if not exists idx_player_profiles_rank
  on public.player_profiles (achievement_count desc, clear_count desc, updated_at asc);

-- Enable Row Level Security (RLS)
alter table public.player_profiles enable row level security;

-- Policy 1: Anyone playing Elementals (logged in or guest) can view the Leaderboard & Player Showcases
drop policy if exists "Public profiles are viewable by everyone" on public.player_profiles;
create policy "Public profiles are viewable by everyone"
  on public.player_profiles
  for select
  using (true);

-- Policy 2: Logged-in players can insert their own profile row (no email addresses stored!)
drop policy if exists "Users can insert their own profile" on public.player_profiles;
create policy "Users can insert their own profile"
  on public.player_profiles
  for insert
  with check (auth.uid() = user_id);

-- Policy 3: Logged-in players can update only their own profile row
drop policy if exists "Users can update their own profile" on public.player_profiles;
create policy "Users can update their own profile"
  on public.player_profiles
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
