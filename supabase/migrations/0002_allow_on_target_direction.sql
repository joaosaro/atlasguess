begin;

alter table public.guesses
  drop constraint if exists guesses_direction_check;

alter table public.guesses
  add constraint guesses_direction_check
  check (direction in ('N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'On target'));

commit;
