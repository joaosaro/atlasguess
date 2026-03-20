begin;

alter table if exists public.guesses
  drop constraint if exists guesses_day_key_fkey;

drop table if exists public.daily_challenges;

commit;
