-- ============================================
-- CITY MUSIC TRANSIT HUB — DATABASE SCHEMA
-- Run in Supabase SQL Editor (single batch).
-- ============================================

create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
create table public.profiles (
  id uuid references auth.users (id) on delete cascade primary key,
  created_at timestamptz default now(),
  city_id text not null,
  artist_name text not null,
  genre text,
  avatar text,
  verified boolean default false,
  role text default 'artist'
);

-- ============================================
-- TRACKS TABLE
-- ============================================
create table public.tracks (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamptz default now(),
  city_id text not null,
  artist_id uuid references public.profiles (id) on delete cascade not null,
  artist_name text not null,
  title text not null,
  genre text,
  duration text default '?:??',
  plays integer default 0,
  audio_url text,
  is_new boolean default true
);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

alter table public.profiles enable row level security;
alter table public.tracks enable row level security;

create policy "profiles_select" on public.profiles
  for select using (true);

create policy "profiles_insert" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and city_id = (select p.city_id from public.profiles p where p.id = auth.uid())
  );

create policy "tracks_select" on public.tracks
  for select using (true);

create policy "tracks_insert" on public.tracks
  for insert with check (
    auth.uid() = artist_id
    and city_id = (select p.city_id from public.profiles p where p.id = auth.uid())
  );

create policy "tracks_update" on public.tracks
  for update using (auth.uid() = artist_id);

create policy "tracks_delete" on public.tracks
  for delete using (auth.uid() = artist_id);

-- ============================================
-- PROFILE ON SIGNUP (requires city_id + artist_name in raw_user_meta_data)
-- ============================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, city_id, artist_name, genre, avatar, role)
  values (
    new.id,
    (new.raw_user_meta_data->>'city_id'),
    (new.raw_user_meta_data->>'artist_name'),
    (new.raw_user_meta_data->>'genre'),
    (new.raw_user_meta_data->>'avatar'),
    coalesce(new.raw_user_meta_data->>'role', 'artist')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================
-- INDEXES
-- ============================================
create index tracks_city_id_idx on public.tracks (city_id);
create index tracks_artist_id_idx on public.tracks (artist_id);
create index tracks_created_at_idx on public.tracks (created_at desc);
create index profiles_city_id_idx on public.profiles (city_id);

-- ============================================
-- PLAY COUNT (RPC — SECURITY DEFINER so anon listeners can increment)
-- ============================================
create or replace function public.increment_plays(track_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.tracks
  set plays = plays + 1
  where id = track_id;
$$;

grant execute on function public.increment_plays(uuid) to anon, authenticated;

-- ============================================
-- FOLLOWS (same-city; follower_id <> artist_id enforced in policy)
-- ============================================
create table public.follows (
  id uuid default uuid_generate_v4() primary key,
  created_at timestamptz default now(),
  follower_id uuid references public.profiles (id) on delete cascade not null,
  artist_id uuid references public.profiles (id) on delete cascade not null,
  city_id text not null,
  unique (follower_id, artist_id)
);

alter table public.follows enable row level security;

create policy "follows_select" on public.follows
  for select using (true);

create policy "follows_insert" on public.follows
  for insert with check (
    auth.uid() = follower_id
    and follower_id <> artist_id
    and city_id = (select p.city_id from public.profiles p where p.id = follower_id)
    and city_id = (select p.city_id from public.profiles p where p.id = artist_id)
  );

create policy "follows_delete" on public.follows
  for delete using (auth.uid() = follower_id);

create index follows_artist_id_idx on public.follows (artist_id);
create index follows_follower_id_idx on public.follows (follower_id);

create or replace function public.get_follower_count(artist_uuid uuid)
returns bigint
language sql
security definer
set search_path = public
as $$
  select count(*)::bigint from public.follows where artist_id = artist_uuid;
$$;

grant execute on function public.get_follower_count(uuid) to anon, authenticated;

-- ============================================
-- STORAGE (Dashboard): bucket name `audio`, public read.
-- Policy: authenticated INSERT; path convention in app: audio/{city_id}/{artist_id}/{filename}
-- ============================================
