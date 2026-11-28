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
