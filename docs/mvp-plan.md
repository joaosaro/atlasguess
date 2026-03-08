# AtlasGuess MVP Plan

## 1) Scope and Goals

MVP goal: one daily country, one guess per user/day, with globe and planisphere input, and deterministic daily challenge selection.

Non-goals: auth, leaderboard, social sharing, historical play, admin CMS.

## 2) Current Status Snapshot

- UI shell exists (header, mode toggle, map/globe views, info panel).
- Local interactions exist (select, confirm, reset).
- Real backend game flow is not wired yet (still placeholder target).
- Supabase migration is placeholder only.

## 3) Architecture (Target)

### Client

- `GameShell`: orchestrates daily flow and state hydration.
- `GlobeView` / `MapView`: point selection only.
- `InfoPanel`: dayKey, selection, feedback, confirm/reset actions.
- `ConsentBanner`: cookie/storage consent controls.

### Server (TanStack Start server functions)

- `getDailyChallenge(dayKey)`:
  - deterministic country for dayKey
  - returns public challenge metadata (no polygons to client)
- `getGuessStatus(dayKey, clientUserId)`:
  - locked/open + prior feedback if guessed
- `submitGuess({ dayKey, clientUserId, lat, lng, tzOffsetMinutes })`:
  - validates payload
  - enforces one guess/day via DB constraint
  - runs point-in-polygon + distance + direction
  - stores anonymized `ip_country`

### Data Flow

1. Client computes local `dayKey` with 04:00 rollover.
2. Client loads challenge + guess status.
3. User selects point and confirms.
4. Server validates and persists guess.
5. UI locks for the day and shows feedback.

## 4) Database Plan (Supabase Postgres)

### Table: `daily_challenges`

- `day_key text primary key`
- `country_iso2 text not null`
- `country_name text not null`
- `seed_version integer not null default 1`
- `created_at timestamptz not null default now()`

### Table: `guesses`

- `id uuid primary key default gen_random_uuid()`
- `day_key text not null references daily_challenges(day_key)`
- `client_user_id uuid not null`
- `guess_lat double precision not null`
- `guess_lng double precision not null`
- `inside boolean not null`
- `distance_km double precision not null`
- `direction text not null`
- `ip_country text`
- `created_at timestamptz not null default now()`
- Unique: `(day_key, client_user_id)`
- Indexes: `(day_key)`, `(client_user_id)`, `(created_at)`

### Optional analytics table (future-ready)

- `daily_country_analytics(day_key, country_iso2, guesses_count, inside_count, updated_at)`

## 5) Daily Logic

### dayKey with 04:00 local rollover

- Compute from user local clock.
- If local time is `< 04:00`, use previous calendar date.
- Format as `YYYY-MM-DD`.

### Deterministic daily country selection

- Seed input: `atlasguess:v1:${dayKey}`.
- Hash (e.g. SHA-256), convert to stable integer.
- Select index `hash % countryCount` from canonical ordered ISO list.
- Persist in `daily_challenges` to freeze result for that dayKey.

## 6) Geodata + Algorithms

- Source: Natural Earth Admin 0 simplified polygons.
- Load polygons server-side only; cache in-memory on cold start.
- Guess validation: Turf `booleanPointInPolygon`.
- Distance: Turf `distance` from guessed point to polygon centroid (km).
- Direction: initial bearing -> compass sector (`N`, `NE`, `E`, etc).

## 7) Security and Anti-Abuse

- Validate all payload fields (zod or equivalent).
- Rate-limit `submitGuess` by `client_user_id` and coarse IP bucket.
- Keep service-role credentials server-only.
- Enforce one guess/day in DB unique constraint (source of truth).

## 8) Cookie and Storage Compliance Plan

Note: implementation guidance only, not legal advice.

### Storage inventory

- `localStorage` (essential):
  - `atlasguess.client_user_id`
  - `atlasguess.view_mode`
  - `atlasguess.consent` (stores user consent choice)
- Cookies:
  - Prefer no non-essential cookies in MVP.
  - If any analytics cookie is introduced later, gate by opt-in consent.

### Consent model

- Show consent banner on first visit.
- Buttons:
  - `Accept all`
  - `Reject non-essential`
  - `Manage preferences`
- Default before consent:
  - allow only essential storage for core gameplay
  - disable non-essential analytics tracking

### Policy/documentation required

- Add `/privacy` page:
  - what data is stored (`client_user_id`, guess data, `ip_country`)
  - lawful basis/usage purpose
  - retention windows
  - user rights/contact
- Add `/cookies` page:
  - cookie/storage table: name, purpose, duration, essential/non-essential
  - how to change consent later
- Footer links to both pages.

### Technical controls

- Central consent utility:
  - `getConsent()`, `setConsent()`, `canTrackAnalytics()`
- Guard analytics events and analytics DB writes behind consent check.
- Store consent timestamp + policy version in `atlasguess.consent`.

## 9) Incremental Delivery Stages

### Stage A: Data + server core

- Implement schema + migrations.
- Implement deterministic challenge selection.
- Implement `submitGuess` with lock enforcement.
- Acceptance: API returns stable daily target and rejects second guess.

### Stage B: Client-server wiring

- Replace placeholders with server data.
- Wire confirm/reset with real submit/status calls.
- Acceptance: user can guess once/day and sees persisted feedback on reload.

### Stage C: Geospatial correctness + polish

- Integrate polygon dataset/caching.
- Validate inside/outside, distance, direction.
- Acceptance: correctness verified on known sample countries and points.

### Stage D: Privacy/legal UX

- Add consent banner + settings modal.
- Add `/privacy` and `/cookies` pages.
- Acceptance: non-essential tracking blocked until opt-in.

### Stage E: QA + production hardening

- Add unit/integration tests for dayKey, seed selection, one-guess rule.
- Add telemetry and failure handling.
- Acceptance: lint/tests pass, deployment checklist complete.

## 10) Immediate Next Tasks (Recommended Order)

1. Replace placeholder migration with real schema + unique constraints.
2. Implement server functions (`getDailyChallenge`, `getGuessStatus`, `submitGuess`).
3. Add geodata loading/caching and point-in-polygon service.
4. Wire UI to server data and lock state.
5. Add consent banner and privacy/cookies pages.
