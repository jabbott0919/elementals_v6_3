-- supabase_leaderboard_v2_frames_and_privacy.sql
-- Run this in your Supabase SQL Editor for Elementals.
-- 1) Adds equipable leaderboard frames
alter table if exists public.player_profiles
  add column if not exists equipped_frame text default 'default';

-- 2) Safety check: prevent email addresses from ever being stored as public callsigns
alter table if exists public.player_profiles
  drop constraint if exists callsign_no_email;

alter table if exists public.player_profiles
  add constraint callsign_no_email check (callsign not like '%@%');

-- 3) Ensure unique usernames (case-insensitive)
create unique index if not exists player_profiles_callsign_unique_idx
  on public.player_profiles (lower(callsign));

-- 4) Adds equipable profile backgrounds (board & meal utility cosmetics)
alter table if exists public.player_profiles
  add column if not exists equipped_background text default 'default';
