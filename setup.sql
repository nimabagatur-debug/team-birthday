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

-- 3. Rules (row level security)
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

-- 4. Photo storage: public bucket, 2 MB limit, JPG/PNG/WebP only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "upload birthday photos" on storage.objects;
create policy "upload birthday photos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'photos');

-- 5. Live updates: new greetings show up without reloading
do $$ begin
  alter publication supabase_realtime add table greetings;
exception when duplicate_object then null;
end $$;
