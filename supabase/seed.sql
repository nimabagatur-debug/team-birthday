-- Team Birthday Album — Transmission Team (28 colleagues)
-- Run AFTER schema.sql. Safe to run once; running again adds duplicates.
-- Albums, photos and wishes start empty: the team creates them after each birthday.

do $$
declare d uuid;
begin
  insert into departments(name, color) values ('Transmission Team', '#FFE3D8')
    on conflict (name) do update set color = excluded.color returning id into d;

  insert into employees(full_name, department_id, birth_month, birth_day)
  select n, d, m, dd from (values
    ('Davaasuren', 1, 19),
    ('Amartuvshin', 1, 12),
    ('Ankhbayar', 12, 5),
    ('Ariunbold', 12, 5),
    ('Nyambaatar', 12, 4),
    ('Ariunsan', 8, 22),
    ('Bat-Oyun', 5, 23),
    ('Bat-Erdene', 8, 17),
    ('Davaakhuu', 12, 20),
    ('Bolorchimeg', 9, 11),
    ('Ganbaatar', 7, 13),
    ('Jantsanzaimar', 5, 21),
    ('Munkhjargal', 4, 20),
    ('Munkhbat', 4, 24),
    ('Narangerel', 8, 25),
    ('Nemuun', 6, 24),
    ('Nyamdorj', 9, 28),
    ('Otgonbat', 2, 25),
    ('Purevdavaa', 7, 26),
    ('Tuvshinjargal', 9, 17),
    ('Tsolmonbayar', 5, 8),
    ('Enkhzorig', 2, 8),
    ('Enerelt', 6, 4),
    ('Buyanpurev', 11, 11),
    ('Jaina', 6, 6),
    ('Nasanbat', 1, 9),
    ('Lkhagvasuren', 4, 13),
    ('Shagai', 4, 1)
  ) v(n, m, dd);
end $$;
