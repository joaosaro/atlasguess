begin;

create extension if not exists pgcrypto;

create table if not exists public.guesses (
  id uuid primary key default gen_random_uuid(),
  day_key text not null
    check (day_key ~ '^\d{4}-\d{2}-\d{2}$'),
  client_user_id uuid not null,
  guess_lat double precision not null
    check (guess_lat >= -90 and guess_lat <= 90),
  guess_lng double precision not null
    check (guess_lng >= -180 and guess_lng <= 180),
  inside boolean not null,
  distance_km double precision not null
    check (distance_km >= 0),
  direction text not null
    check (direction in ('N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW')),
  ip_country text
    check (ip_country is null or ip_country ~ '^[A-Z]{2}$'),
  created_at timestamptz not null default now(),
  constraint guesses_one_per_day unique (day_key, client_user_id)
);

create index if not exists idx_guesses_day_key on public.guesses(day_key);
create index if not exists idx_guesses_client_user_id
  on public.guesses(client_user_id);
create index if not exists idx_guesses_created_at
  on public.guesses(created_at desc);
alter table public.guesses enable row level security;

commit;
