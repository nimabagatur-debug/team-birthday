-- Team Birthday Album — database setup
-- Run this once in Supabase: SQL Editor → New query → paste everything → Run.

-- 1. Colleagues and their birthdays
create table if not exists people (
  id    text primary key,
  name  text not null,
  month int  not null check (month between 1 and 12),
  day   int  not null check (day between 1 and 31)
);

insert into people (id, name, month, day) values
  ('davaasuren','Davaasuren',1,19),
  ('amartuvshin','Amartuvshin',1,12),
  ('ankhbayar','Ankhbayar',12,5),
  ('ariunbold','Ariunbold',12,5),
  ('nyambaatar','Nyambaatar',12,4),
  ('ariunsan','Ariunsan',8,22),
  ('bat-oyun','Bat-Oyun',5,23),
  ('bat-erdene','Bat-Erdene',8,17),
  ('davaakhuu','Davaakhuu',12,20),
  ('bolorchimeg','Bolorchimeg',9,11),
  ('ganbaatar','Ganbaatar',7,13),
  ('jantsanzaimar','Jantsanzaimar',5,21),
  ('munkhjargal','Munkhjargal',4,20),
  ('munkhbat','Munkhbat',4,24),
  ('narangerel','Narangerel',8,25),
  ('nemuun','Nemuun',6,24),
  ('nyamdorj','Nyamdorj',9,28),
  ('otgonbat','Otgonbat',2,25),
  ('purevdavaa','Purevdavaa',7,26),
  ('tuvshinjargal','Tuvshinjargal',9,17),
  ('tsolmonbayar','Tsolmonbayar',5,8),
  ('enkhzorig','Enkhzorig',2,8),
  ('enerelt','Enerelt',6,4),
  ('buyanpurev','Buyanpurev',11,11),
  ('jaina','Jaina',6,6),
  ('nasanbat','Nasanbat',1,9),
  ('lkhagvasuren','Lkhagvasuren',4,13),
  ('shagai','Shagai',4,1)
on conflict (id) do update set name = excluded.name, month = excluded.month, day = excluded.day;

-- 2. Greetings: one per sender per birthday, text up to 500 characters
create table if not exists greetings (
  id          uuid primary key default gen_random_uuid(),
  album       text not null,
  to_id       text not null references people(id),
  from_id     text not null references people(id),
  message     text check (message is null or char_length(message) <= 500),
  photo_path  text,
  created_at  timestamptz not null default now(),
  unique (album, to_id, from_id),
  check (to_id <> from_id),
  check (coalesce(char_length(message), 0) > 0 or photo_path is not null)
);

-- The posting time always comes from the server, never from the browser
create or replace function greetings_set_time() returns trigger language plpgsql as $$
begin
  new.created_at := now();
  return new;
end $$;
drop trigger if exists greetings_time on greetings;
create trigger greetings_time before insert on greetings
  for each row execute function greetings_set_time();

-- 3. Let the website (anon key) use the tables
grant usage on schema public to anon, authenticated;
grant select on public.people to anon, authenticated;
grant select, insert on public.greetings to anon, authenticated;

-- 4. Rules (row level security)
alter table people enable row level security;
alter table greetings enable row level security;

drop policy if exists "anyone reads people" on people;
create policy "anyone reads people" on people for select using (true);

drop policy if exists "anyone reads greetings" on greetings;
create policy "anyone reads greetings" on greetings for select using (true);

-- Posting is allowed only on the birthday itself, by Ulaanbaatar time, in the album year.
-- There are no update or delete rules, so nobody can edit or remove a greeting from the website.
drop policy if exists "post only on the birthday" on greetings;
create policy "post only on the birthday" on greetings for insert
  with check (
    album = extract(year from (now() at time zone 'Asia/Ulaanbaatar'))::text
    and exists (
      select 1 from people p
      where p.id = to_id
        and p.month = extract(month from (now() at time zone 'Asia/Ulaanbaatar'))
        and p.day   = extract(day   from (now() at time zone 'Asia/Ulaanbaatar'))
    )
  );

-- 5. Photo storage: public bucket, 2 MB limit, JPG/PNG/WebP only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "upload birthday photos" on storage.objects;
create policy "upload birthday photos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'photos');

-- 6. Live updates: new greetings show up without reloading
do $$ begin
  alter publication supabase_realtime add table greetings;
exception when duplicate_object then null;
end $$;


-- Birthday Album: upgrade for stickers, reactions and thank-you notes
-- Run once in Supabase: SQL Editor -> New query -> paste everything -> Run.
-- Safe to run again; it skips what already exists.

-- 1. Stickers on greetings
alter table public.greetings add column if not exists sticker text
  check (sticker is null or sticker in ('cake','balloons','gift','hat','star','heart','trophy','flower'));

-- A greeting now needs text, a photo or a sticker (replaces the old text-or-photo rule)
do $$ declare c text; begin
  for c in select conname from pg_constraint
           where conrelid = 'public.greetings'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) ilike '%photo_path IS NOT NULL%'
             and pg_get_constraintdef(oid) not ilike '%sticker%'
  loop execute format('alter table public.greetings drop constraint %I', c); end loop;
end $$;
do $$ begin
  alter table public.greetings add constraint greetings_has_content
    check (coalesce(char_length(message), 0) > 0 or photo_path is not null or sticker is not null);
exception when duplicate_object then null; end $$;

-- 2. Reactions: one of each emoji per person per greeting, any day of the album year.
--    Reactions can't be removed from the website.
create table if not exists public.reactions (
  id          uuid primary key default gen_random_uuid(),
  album       text not null,
  greeting_id uuid not null references public.greetings(id) on delete cascade,
  reactor_id  text not null references public.people(id),
  emoji       text not null check (emoji in ('heart','party','laugh','clap')),
  created_at  timestamptz not null default now(),
  unique (greeting_id, reactor_id, emoji)
);
drop trigger if exists reactions_time on public.reactions;
create trigger reactions_time before insert on public.reactions
  for each row execute function greetings_set_time();
alter table public.reactions enable row level security;
drop policy if exists "anyone reads reactions" on public.reactions;
create policy "anyone reads reactions" on public.reactions for select using (true);
drop policy if exists "react during the album year" on public.reactions;
create policy "react during the album year" on public.reactions for insert
  with check (album = extract(year from (now() at time zone 'Asia/Ulaanbaatar'))::text);

-- 3. Thank-you notes: one per birthday person, from the birthday until 7 days after
create table if not exists public.thanks (
  album      text not null,
  person_id  text not null references public.people(id),
  message    text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now(),
  primary key (album, person_id)
);
drop trigger if exists thanks_time on public.thanks;
create trigger thanks_time before insert on public.thanks
  for each row execute function greetings_set_time();
alter table public.thanks enable row level security;
drop policy if exists "anyone reads thanks" on public.thanks;
create policy "anyone reads thanks" on public.thanks for select using (true);
drop policy if exists "thank within a week of the birthday" on public.thanks;
create policy "thank within a week of the birthday" on public.thanks for insert
  with check (
    album = extract(year from (now() at time zone 'Asia/Ulaanbaatar'))::text
    and exists (
      select 1 from public.people p
      where p.id = person_id
        and (now() at time zone 'Asia/Ulaanbaatar')::date
            between make_date(album::int, p.month, p.day)
                and make_date(album::int, p.month, p.day) + 7
    )
  );

-- 4. Let the website use the new tables
grant select, insert on public.reactions to anon, authenticated;
grant select, insert on public.thanks to anon, authenticated;

-- 5. Live updates for the new tables
do $$ begin alter publication supabase_realtime add table public.reactions; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.thanks; exception when duplicate_object then null; end $$;


-- Birthday Album: weekend and public holiday rule
-- If a birthday falls on a weekend or public holiday, greetings open on the last
-- working day before it and stay open until the first working day after it.
-- Example: birthday on Sunday -> greetings open Friday, Saturday, Sunday and Monday.
-- Run once in Supabase: SQL Editor -> New query -> paste everything -> Run. Safe to run again.

-- 1. Public holidays (days off). Edit this list in Table Editor -> holidays when the
--    government confirms dates, and add next year's holidays before the next album.
create table if not exists public.holidays (
  day  date primary key,
  name text not null
);
insert into public.holidays (day, name) values
  ('2027-01-01', 'New Year'),
  ('2027-02-06', 'Bituun (Lunar New Year''s Eve)'),
  ('2027-02-07', 'Tsagaan Sar'),
  ('2027-02-08', 'Tsagaan Sar'),
  ('2027-02-09', 'Tsagaan Sar'),
  ('2027-03-08', 'International Women''s Day'),
  ('2027-05-20', 'Buddha''s Day'),
  ('2027-06-01', 'Mother''s and Children''s Day'),
  ('2027-07-11', 'Naadam'),
  ('2027-07-12', 'Naadam'),
  ('2027-07-13', 'Naadam'),
  ('2027-07-14', 'Naadam'),
  ('2027-07-15', 'Naadam'),
  ('2027-11-26', 'Republic Day'),
  ('2027-11-29', 'Chinggis Khaan''s Birthday'),
  ('2027-12-29', 'Independence Day')
on conflict (day) do update set name = excluded.name;

alter table public.holidays enable row level security;
drop policy if exists "anyone reads holidays" on public.holidays;
create policy "anyone reads holidays" on public.holidays for select using (true);
grant select on public.holidays to anon, authenticated;

-- 2. Working day = Monday to Friday and not a public holiday
create or replace function public.is_workday(d date) returns boolean
language sql stable as $$
  select extract(isodow from d) < 6
     and not exists (select 1 from public.holidays h where h.day = d);
$$;

-- 3. The greeting window for a birthday date
create or replace function public.greeting_opens(bday date) returns date
language plpgsql stable as $$
declare d date := bday; i int := 0;
begin
  while not public.is_workday(d) and i < 20 loop d := d - 1; i := i + 1; end loop;
  return d;
end $$;
create or replace function public.greeting_closes(bday date) returns date
language plpgsql stable as $$
declare d date := bday; i int := 0;
begin
  while not public.is_workday(d) and i < 20 loop d := d + 1; i := i + 1; end loop;
  return d;
end $$;
grant execute on function public.is_workday(date), public.greeting_opens(date), public.greeting_closes(date) to anon, authenticated;

-- 4. Replace the posting rule: allowed while today (Ulaanbaatar time) is inside the window
drop policy if exists "post only on the birthday" on public.greetings;
drop policy if exists "post during the greeting window" on public.greetings;
create policy "post during the greeting window" on public.greetings for insert
  with check (
    exists (
      select 1 from public.people p
      where p.id = to_id
        and (now() at time zone 'Asia/Ulaanbaatar')::date
            between public.greeting_opens(make_date(album::int, p.month, p.day))
                and public.greeting_closes(make_date(album::int, p.month, p.day))
    )
  );
