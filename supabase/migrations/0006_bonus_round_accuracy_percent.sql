begin;

alter table public.bonus_round_results
  add column if not exists accuracy_percent double precision
    check (accuracy_percent is null or (accuracy_percent >= 0 and accuracy_percent <= 100));

commit;
