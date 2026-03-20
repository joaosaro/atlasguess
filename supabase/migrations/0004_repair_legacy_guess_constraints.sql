begin;

alter table if exists public.guesses
  drop constraint if exists guesses_day_key_fkey;

drop table if exists public.daily_challenges;

alter table if exists public.guesses
  drop constraint if exists guesses_direction_check;

alter table if exists public.guesses
  add constraint guesses_direction_check
  check (direction in ('N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'On target'));

commit;
