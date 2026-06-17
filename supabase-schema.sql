-- Community STEM Club database schema for Supabase.
-- Run this in the Supabase SQL editor after creating your project.

create extension if not exists "pgcrypto";

create table if not exists public.admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

insert into public.admin_emails (email)
values ('andrewlieu16@gmail.com')
on conflict (email) do nothing;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  name text not null default '',
  picture_url text not null default '',
  role text not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id integer primary key default 1,
  club_name text not null,
  hero_lead text not null,
  mission text not null,
  who_we_are text not null,
  safety_text text not null,
  request_text text not null,
  bring_text text not null,
  library_name text not null,
  library_address text not null,
  next_event_title text not null,
  next_event_meta text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id text primary key,
  title text not null,
  topic text not null,
  date date not null,
  time text not null,
  location text not null,
  capacity integer not null default 20 check (capacity > 0),
  description text not null,
  image text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id text primary key,
  caption text not null,
  alt text not null,
  image text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.registrations (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  event_id text not null references public.events (id) on delete cascade,
  name text not null,
  email text not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.volunteer_requests (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  email text not null,
  interests text not null default '',
  created_at timestamptz not null default now()
);

alter table public.admin_emails enable row level security;
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.registrations enable row level security;
alter table public.volunteer_requests enable row level security;

create or replace function public.get_registration_counts()
returns table(event_id text, count bigint)
language sql
security definer
set search_path = public
as $$
  select event_id, count(*)::bigint
  from public.registrations
  group by event_id
$$;

grant execute on function public.get_registration_counts() to anon, authenticated;

create policy "Public can read settings" on public.site_settings
  for select to anon, authenticated
  using (true);

create policy "Admins can manage settings" on public.site_settings
  for all to authenticated
  using (exists (select 1 from public.admin_emails where admin_emails.email = auth.email()))
  with check (exists (select 1 from public.admin_emails where admin_emails.email = auth.email()));

create policy "Public can read events" on public.events
  for select to anon, authenticated
  using (true);

create policy "Admins can manage events" on public.events
  for all to authenticated
  using (exists (select 1 from public.admin_emails where admin_emails.email = auth.email()))
  with check (exists (select 1 from public.admin_emails where admin_emails.email = auth.email()));

create policy "Public can read gallery" on public.gallery_items
  for select to anon, authenticated
  using (true);

create policy "Admins can manage gallery" on public.gallery_items
  for all to authenticated
  using (exists (select 1 from public.admin_emails where admin_emails.email = auth.email()))
  with check (exists (select 1 from public.admin_emails where admin_emails.email = auth.email()));

create policy "Users can read own profile" on public.profiles
  for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can read own registrations" on public.registrations
  for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own registrations" on public.registrations
  for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can read own volunteer requests" on public.volunteer_requests
  for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own volunteer requests" on public.volunteer_requests
  for insert to authenticated
  with check (auth.uid() = user_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_site_settings_updated_at on public.site_settings;
create trigger touch_site_settings_updated_at
before update on public.site_settings
for each row execute function public.touch_updated_at();

drop trigger if exists touch_events_updated_at on public.events;
create trigger touch_events_updated_at
before update on public.events
for each row execute function public.touch_updated_at();

drop trigger if exists touch_gallery_items_updated_at on public.gallery_items;
create trigger touch_gallery_items_updated_at
before update on public.gallery_items
for each row execute function public.touch_updated_at();

drop trigger if exists touch_profiles_updated_at on public.profiles;
create trigger touch_profiles_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();
