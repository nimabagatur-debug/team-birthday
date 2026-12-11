-- Team Birthday Album — database schema
-- Run in Supabase → SQL Editor. Safe to re-run: it keeps your data and only adds or updates rules, functions and tables.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('admin', 'member');
exception when duplicate_object then null; end $$;

-- ───────────── Tables ─────────────

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 60),
  color text not null default '#FFE3D8',
  created_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 100),
  department_id uuid references public.departments(id) on delete set null,
  job_title text,
  email text unique,
  bio text,
  birth_month int not null check (birth_month between 1 and 12),
  birth_day int not null check (birth_day between 1 and 31),
  photo_url text,              -- storage path in the "media" bucket, or an https URL
  created_at timestamptz not null default now()
);

-- "Users": one profile per signed-in account
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  role public.app_role not null default 'member',
  employee_id uuid references public.employees(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Only invited e-mails can create an account (the very first account becomes admin)
create table if not exists public.invites (
  email text primary key,
  role public.app_role not null default 'member',
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  employee_id uuid not null references public.employees(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text,
  celebration_date date not null,
  cover_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.album_photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  src text not null,           -- storage path in "media", or an https URL (sample data)
  caption text,
  width int,
  height int,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists album_photos_album_idx on public.album_photos(album_id, created_at);

create table if not exists public.photo_reactions (
  photo_id uuid not null references public.album_photos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction text not null default 'like',
  created_at timestamptz not null default now(),
  primary key (photo_id, user_id, reaction)
);

create table if not exists public.birthday_wishes (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  year int not null,
  album_id uuid references public.albums(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text,            -- used by sample data only
  message text not null check (char_length(message) between 1 and 1000),
  handwritten boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists wishes_employee_year_idx on public.birthday_wishes(employee_id, year, created_at);

create table if not exists public.wish_reactions (
  wish_id uuid not null references public.birthday_wishes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (emoji in ('❤️','🎉','🥳','🎂','👏','😍')),
  created_at timestamptz not null default now(),
  primary key (wish_id, user_id, emoji)
);

-- Public holidays: a birthday on a weekend or holiday can also be greeted on the working day before and after
create table if not exists public.holidays (
  day date primary key,
  name text not null,
  created_at timestamptz not null default now()
);
insert into public.holidays (day, name) values
  ('2027-01-01', 'New Year'),
  ('2027-02-07', 'Tsagaan Sar'), ('2027-02-08', 'Tsagaan Sar'), ('2027-02-09', 'Tsagaan Sar'),
  ('2027-03-08', 'International Women''s Day'),
  ('2027-05-20', 'Buddha''s Birthday'),
  ('2027-06-01', 'Mother and Child Day'),
  ('2027-07-10', 'Naadam'), ('2027-07-11', 'Naadam'), ('2027-07-12', 'Naadam'),
  ('2027-07-13', 'Naadam'), ('2027-07-14', 'Naadam'), ('2027-07-15', 'Naadam'),
  ('2027-11-26', 'Republic Day'),
  ('2027-11-29', 'Chinggis Khaan''s Birthday'),
  ('2027-12-29', 'National Freedom and Independence Day')
on conflict (day) do nothing;

-- Albums and wishes belong to 2027 only
do $$ begin
  alter table public.albums add constraint albums_in_2027 check (celebration_date between date '2027-01-01' and date '2027-12-31');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.birthday_wishes add constraint wishes_in_2027 check (year = 2027);
exception when duplicate_object then null; end $$;

-- ───────────── Helper functions ─────────────

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- The album covers 2027 only. Members can add wishes, photos and reactions only between Jan 1 and Dec 31, 2027
-- (Ulaanbaatar time). Admins are not limited, so they can set things up beforehand.
create or replace function public.album_open() returns boolean
language sql stable as $$
  select extract(year from (now() at time zone 'Asia/Ulaanbaatar')) = 2027;
$$;

-- Working day = Monday–Friday and not in the holidays table
create or replace function public.is_workday(d date) returns boolean
language sql stable security definer set search_path = public as $$
  select extract(isodow from d) < 6 and not exists (select 1 from public.holidays where day = d);
$$;

-- Greetings may be sent only on the 2027 birthday. If it falls on a weekend or holiday,
-- also on the last working day before and the first working day after.
create or replace function public.wish_window_open(emp uuid) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare
  m int; dd int; b date; p date; n date;
  t date := (now() at time zone 'Asia/Ulaanbaatar')::date;
begin
  select birth_month, birth_day into m, dd from public.employees where id = emp;
  if m is null then return false; end if;
  if m = 2 and dd = 29 then dd := 28; end if;
  b := make_date(2027, m, dd);
  if t = b then return true; end if;
  if public.is_workday(b) then return false; end if;
  p := b - 1; while not public.is_workday(p) loop p := p - 1; end loop;
  n := b + 1; while not public.is_workday(n) loop n := n + 1; end loop;
  return t = p or t = n;
end $$;

-- New sign-ups: must be invited (except the first account, which becomes admin)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  inv public.invites%rowtype;
  first_user boolean;
  emp uuid;
begin
  select not exists (select 1 from public.profiles) into first_user;
  select * into inv from public.invites where lower(email) = lower(new.email);
  if not first_user and inv.email is null then
    raise exception 'This e-mail has not been invited to Team Birthday Album';
  end if;
  select id into emp from public.employees where lower(email) = lower(new.email) limit 1;
  insert into public.profiles (id, email, full_name, role, employee_id)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data->>'full_name', (select full_name from public.employees where id = emp), split_part(new.email, '@', 1)),
    case when first_user then 'admin'::public.app_role else inv.role end,
    emp
  );
  delete from public.invites where lower(email) = lower(new.email);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Members may edit their own name/avatar but never their own role or employee link
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and (new.role is distinct from old.role or new.employee_id is distinct from old.employee_id) then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end $$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ───────────── Row level security ─────────────

alter table public.departments     enable row level security;
alter table public.employees       enable row level security;
alter table public.profiles        enable row level security;
alter table public.invites         enable row level security;
alter table public.albums          enable row level security;
alter table public.album_photos    enable row level security;
alter table public.photo_reactions enable row level security;
alter table public.birthday_wishes enable row level security;
alter table public.wish_reactions  enable row level security;
alter table public.holidays        enable row level security;

do $$
declare t text;
begin
  -- members can read everything inside the team space
  foreach t in array array['departments','employees','profiles','albums','album_photos','photo_reactions','birthday_wishes','wish_reactions','holidays'] loop
    execute format('drop policy if exists "members read" on public.%I', t);
    execute format('create policy "members read" on public.%I for select to authenticated using (public.is_member())', t);
  end loop;
  -- admins manage everything
  foreach t in array array['departments','employees','profiles','invites','albums','album_photos','photo_reactions','birthday_wishes','wish_reactions','holidays'] loop
    execute format('drop policy if exists "admins manage" on public.%I', t);
    execute format('create policy "admins manage" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "members upload photos" on public.album_photos;
create policy "members upload photos" on public.album_photos for insert to authenticated
  with check (public.is_member() and public.album_open() and uploaded_by = auth.uid());
drop policy if exists "uploader deletes photo" on public.album_photos;
create policy "uploader deletes photo" on public.album_photos for delete to authenticated
  using (uploaded_by = auth.uid() and public.album_open());

drop policy if exists "own photo reactions" on public.photo_reactions;
create policy "own photo reactions" on public.photo_reactions for all to authenticated
  using (user_id = auth.uid() and public.album_open()) with check (user_id = auth.uid() and public.is_member() and public.album_open());

drop policy if exists "members write wishes" on public.birthday_wishes;
create policy "members write wishes" on public.birthday_wishes for insert to authenticated
  with check (public.is_member() and public.album_open() and year = 2027 and author_id = auth.uid()
              and public.wish_window_open(employee_id));
drop policy if exists "author edits wish" on public.birthday_wishes;
create policy "author edits wish" on public.birthday_wishes for update to authenticated
  using (author_id = auth.uid() and public.album_open() and public.wish_window_open(employee_id))
  with check (author_id = auth.uid() and year = 2027);
drop policy if exists "author deletes wish" on public.birthday_wishes;
create policy "author deletes wish" on public.birthday_wishes for delete to authenticated
  using (author_id = auth.uid() and public.album_open() and public.wish_window_open(employee_id));

drop policy if exists "own wish reactions" on public.wish_reactions;
create policy "own wish reactions" on public.wish_reactions for all to authenticated
  using (user_id = auth.uid() and public.album_open()) with check (user_id = auth.uid() and public.is_member() and public.album_open());

-- ───────────── Permissions for signed-in users ─────────────
-- Some Supabase projects don't grant these automatically. Row level security above still decides what each person can do.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant execute on functions to authenticated;

-- ───────────── Storage: private "media" bucket ─────────────
-- 10 MB per file, images only. Files are served through short-lived signed URLs.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 10485760, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media read" on storage.objects;
create policy "media read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_member());

-- photos/<album_id>/<user_id>/<file>  — anyone in the team may add to an album, in their own folder
-- avatars/<user_id>/<file>             — your own avatar
-- people/, covers/                      — admins only
drop policy if exists "media upload" on storage.objects;
create policy "media upload" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'media' and public.is_member() and (
      ((storage.foldername(name))[1] = 'photos' and (storage.foldername(name))[3] = auth.uid()::text and public.album_open())
      or ((storage.foldername(name))[1] = 'avatars' and (storage.foldername(name))[2] = auth.uid()::text)
      or public.is_admin()
    )
  );

drop policy if exists "media delete" on storage.objects;
create policy "media delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (owner_id = auth.uid()::text or public.is_admin()));
