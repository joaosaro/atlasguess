begin;

create table if not exists public.bonus_round_results (
  id uuid primary key default gen_random_uuid(),
  day_key text not null
    check (day_key ~ '^\d{4}-\d{2}-\d{2}$'),
  client_user_id uuid not null,
  round_type text not null
    check (round_type in ('capital_guess', 'capital_place')),
  status text not null
    check (status in ('answered', 'skipped')),
  answer_text text,
  guess_lat double precision
    check (guess_lat is null or (guess_lat >= -90 and guess_lat <= 90)),
  guess_lng double precision
    check (guess_lng is null or (guess_lng >= -180 and guess_lng <= 180)),
  actual_lat double precision
    check (actual_lat is null or (actual_lat >= -90 and actual_lat <= 90)),
  actual_lng double precision
    check (actual_lng is null or (actual_lng >= -180 and actual_lng <= 180)),
  distance_km double precision
    check (distance_km is null or distance_km >= 0),
  is_correct boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bonus_round_results_unique unique (day_key, client_user_id, round_type)
);

create index if not exists idx_bonus_round_results_day_key
  on public.bonus_round_results(day_key);
create index if not exists idx_bonus_round_results_client_user_id
  on public.bonus_round_results(client_user_id);
create index if not exists idx_bonus_round_results_round_type
  on public.bonus_round_results(round_type);
alter table public.bonus_round_results enable row level security;

commit;
