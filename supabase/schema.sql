-- ============================================================================
-- MindQuest — Supabase Database Schema & Row Level Security (RLS) Policies
-- Paste this into Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- Uses ONLY anon/public key on the client; never expose service_role keys.
-- ============================================================================

-- 1. User Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'mr')),
  total_points integer not null default 0 check (total_points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Game Sessions (all 12 games)
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  client_session_id text,
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null,
  game_title text,
  category text,
  difficulty text default 'standard',
  score integer,
  accuracy integer check (accuracy is null or (accuracy >= 0 and accuracy <= 100)),
  points_earned integer not null default 0 check (points_earned >= 0),
  completion_time_ms integer not null default 0 check (completion_time_ms >= 0),
  detail text,
  metadata jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now(),
  unique (user_id, client_session_id)
);

create index if not exists idx_game_sessions_user_date
  on public.game_sessions (user_id, completed_at desc);

create index if not exists idx_game_sessions_user_game
  on public.game_sessions (user_id, game_id);

-- 3. Personal Bests (per user, game, and difficulty)
create table if not exists public.personal_bests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null,
  difficulty text not null default 'standard',
  best_score integer not null default 0,
  best_accuracy integer check (best_accuracy is null or (best_accuracy >= 0 and best_accuracy <= 100)),
  completion_time_ms integer not null default 0,
  achieved_at timestamptz not null default now(),
  unique (user_id, game_id, difficulty)
);

-- 4. Mind-to-Life Bridge Reflection Sessions (unscored, non-clinical)
create table if not exists public.reflection_sessions (
  id uuid primary key default gen_random_uuid(),
  client_session_id text,
  user_id uuid not null references auth.users (id) on delete cascade,
  scenario_id text not null,
  scenario_title text,
  scenario_category text,
  skill_tags text[] not null default '{}',
  selected_option_id text,
  custom_response text,
  reflection_note text,
  perspectives_viewed boolean not null default false,
  completion_status text not null default 'completed',
  time_taken_seconds integer not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, client_session_id)
);

-- 5. Achievements / Milestones
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_key text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_key)
);

-- ============================================================================
-- Row Level Security (RLS) — Users can ONLY access their own private records
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.game_sessions enable row level security;
alter table public.personal_bests enable row level security;
alter table public.reflection_sessions enable row level security;
alter table public.user_achievements enable row level security;

-- profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- game_sessions
create policy "Users can view own game sessions" on public.game_sessions
  for select using (auth.uid() = user_id);
create policy "Users can insert own game sessions" on public.game_sessions
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own game sessions" on public.game_sessions
  for delete using (auth.uid() = user_id);

-- personal_bests
create policy "Users can view own personal bests" on public.personal_bests
  for select using (auth.uid() = user_id);
create policy "Users can upsert own personal bests" on public.personal_bests
  for insert with check (auth.uid() = user_id);
create policy "Users can update own personal bests" on public.personal_bests
  for update using (auth.uid() = user_id);

-- reflection_sessions
create policy "Users can view own reflections" on public.reflection_sessions
  for select using (auth.uid() = user_id);
create policy "Users can insert own reflections" on public.reflection_sessions
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own reflections" on public.reflection_sessions
  for delete using (auth.uid() = user_id);

-- user_achievements
create policy "Users can view own achievements" on public.user_achievements
  for select using (auth.uid() = user_id);
create policy "Users can insert own achievements" on public.user_achievements
  for insert with check (auth.uid() = user_id);
