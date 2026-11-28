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
