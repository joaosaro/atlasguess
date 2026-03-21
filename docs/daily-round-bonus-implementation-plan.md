# AtlasGuess Daily Round Bonus Flow: Implementation Plan

Last updated: 2026-03-21

## Purpose

This document translates the product requirements in `daily-round-bonus-prd.md` into an implementation-ready engineering plan for AtlasGuess.

The goal is to preserve the existing one-guess-per-day core loop while adding post-reveal bonus rounds with clear sequencing, independent persistence, and local draft restore behavior.

## Confirmed Product Decisions

These decisions are locked for MVP unless product changes them explicitly:

1. Bonus rounds store authoritative outcomes in Supabase Postgres.
2. The correct answer is revealed after a bonus round resolves.
3. A top step navigation is shown above the revealed/bonus flow.
4. `Capital Placement` is 2D map only.
5. `Capital Guess` uses a server-side JS/TS options catalog per country.
6. Bonus drafts persist in localStorage only.
7. Analytics/event work is deferred.

## Implementation Summary

This is not a small panel addition. The feature requires moving from a single-round session model to a daily session model with:

- one main round
- two sequential bonus rounds
- separate server persistence for bonus outcomes
- local-only draft restore for bonus interactions
- a revealed-state UI that treats the main result as primary and bonus content as secondary

## Architecture Direction

### Existing main-round rules that remain unchanged

- There is exactly one daily target country per `dayKey`.
- There is exactly one main guess per `client_user_id + dayKey`.
- The main round remains the authoritative daily win/loss result.
- Bonus rounds never change the main-round outcome.

### New domain model

The client should move toward a `DailySession` model rather than extending the current main-round-only reducer.

Suggested shape:

```ts
type BonusRoundStatus =
  | 'locked'
  | 'available'
  | 'draft'
  | 'submitting'
  | 'answered'
  | 'skipped'

type SessionPhase =
  | 'booting'
  | 'ready-main'
  | 'submitting-main'
  | 'revealed-bonus-available'
  | 'revealed-bonus-complete'

interface MainRoundState {
  status: 'ready' | 'submitting' | 'revealed'
  confirmedPoint: MapPoint | null
  feedback: GuessFeedback | null
}

interface CapitalGuessRound {
  status: BonusRoundStatus
  options: string[]
  draftAnswer: string | null
  answer: string | null
  isCorrect: boolean | null
  correctAnswer: string | null
}

interface CapitalPlacementRound {
  status: BonusRoundStatus
  draftPoint: MapPoint | null
  guessPoint: MapPoint | null
  actualPoint: MapPoint | null
  distanceKm: number | null
}

interface DailySessionState {
  dayKey: string
  phase: SessionPhase
  challenge: {
    targetCountryIso2: string
    targetCountryName: string
  }
  mainRound: MainRoundState
  bonusRounds: {
    capitalGuess: CapitalGuessRound
    capitalPlace: CapitalPlacementRound
  }
  ui: {
    activeStep: 'daily-round' | 'capital-guess' | 'capital-place'
    errorMessage: string | null
  }
}
```

### Sequencing rules

- `Capital Guess` unlocks only after the main round is revealed.
- `Capital Placement` unlocks only after `Capital Guess` is `answered` or `skipped`.
- `draft` is never authoritative.
- Only `answered` and `skipped` are persisted for bonus rounds.

## Data Model

### Main table

Keep the existing `guesses` table as the authoritative store for the main daily guess.

### New table

Add a new Supabase Postgres table:

```sql
create table public.bonus_round_results (
  id uuid primary key default gen_random_uuid(),
  day_key text not null,
  client_user_id uuid not null,
  round_type text not null,
  status text not null,
  answer_text text,
  guess_lat double precision,
  guess_lng double precision,
  actual_lat double precision,
  actual_lng double precision,
  distance_km double precision,
  is_correct boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint bonus_round_results_unique
    unique (day_key, client_user_id, round_type),

  constraint bonus_round_results_round_type_check
    check (round_type in ('capital_guess', 'capital_place')),

  constraint bonus_round_results_status_check
    check (status in ('answered', 'skipped'))
);
```

### Column usage

- `answer_text`
  For the selected capital option in `capital_guess`.
- `guess_lat`, `guess_lng`
  For the submitted point in `capital_place`.
- `actual_lat`, `actual_lng`
  Optional but recommended for easier readback and simpler response building.
- `distance_km`
  Used for `capital_place`.
- `is_correct`
  Used for `capital_guess`.

## Server Contracts

The app should stop piecing together challenge state from multiple overlapping requests and instead load a single daily session payload.

### Loader

Add `getDailySessionServerFn`.

Suggested response:

```ts
interface DailySessionPayload {
  dayKey: string
  challenge: {
    targetCountryIso2: string
    targetCountryName: string
  }
  mainRound: {
    hasGuessed: boolean
    confirmedPoint: MapPoint | null
    feedback: GuessFeedback | null
  }
  bonusRounds: {
    capitalGuess: {
      status: 'locked' | 'available' | 'answered' | 'skipped'
      options: string[] | null
      result: {
        answer: string | null
        isCorrect: boolean | null
        correctAnswer: string | null
      } | null
    }
    capitalPlace: {
      status: 'locked' | 'available' | 'answered' | 'skipped'
      result: {
        guessPoint: MapPoint | null
        actualPoint: MapPoint | null
        distanceKm: number | null
      } | null
    }
  }
}
```

### New mutations

- `submitCapitalGuessServerFn`
- `skipCapitalGuessServerFn`
- `submitCapitalPlacementServerFn`
- `skipCapitalPlacementServerFn`

### Validation requirements

#### `submitCapitalGuess`

- validate `clientUserId`, `dayKey`, and selected option
- recompute the valid option set server-side
- reject if the round is already terminal
- persist exactly one terminal result

#### `skipCapitalGuess`

- validate identity and sequence
- make the operation terminal and idempotent

#### `submitCapitalPlacement`

- validate coordinates
- ensure `Capital Guess` is already `answered` or `skipped`
- compute distance from submitted point to canonical capital coordinates
- persist exactly one terminal result

#### `skipCapitalPlacement`

- validate identity and sequence
- make the operation terminal and idempotent

## Capital Data

### Canonical catalog

Add a server-owned capital catalog:

`src/features/game/server/capitalCatalog.ts`

Suggested shape:

```ts
interface CapitalRecord {
  countryIso2: string
  countryName: string
  capitalName: string
  capitalLat: number
  capitalLng: number
}
```

This catalog is the canonical truth for:

- correctness in `Capital Guess`
- actual coordinates in `Capital Placement`
- reveal data after a bonus resolves

### Multiple-choice options catalog

Add a second server-side module:

`src/features/game/server/capitalOptionsCatalog.ts`

Suggested shape:

```ts
interface CapitalOptionsRecord {
  countryIso2: string
  options: [string, string, string, string, string]
}
```

Rules for each country:

- exactly 5 unique options
- exactly 1 correct capital
- exactly 2 other real cities in the same country
- exactly 2 capitals from other countries
- no duplicates
- server returns only the current country's option set

This catalog should remain server-owned and should not be shipped wholesale to the client.

## Client State And Persistence

### Authoritative persistence

- main round stays in Supabase `guesses`
- bonus round outcomes go in `bonus_round_results`

### Local-only drafts

Add localStorage support for bonus drafts:

- `atlasguess:bonusDrafts`

Suggested shape:

```ts
interface StoredBonusDrafts {
  clientUserId: string
  dayKey: string
  capitalGuessDraft: string | null
  capitalPlacementDraft: MapPoint | null
}
```

Rules:

- read on bootstrap after server payload is loaded
- clear when `dayKey` changes
- clear the relevant draft after successful submit or skip
- never treat drafts as answered

## UI Plan

### Information hierarchy

The revealed screen should be restructured as:

1. Main round verdict
2. Country reveal and primary feedback
3. Step navigation
4. Current bonus module
5. Completed bonus results

The main result must remain visually dominant.

### Step navigation

Add a top progress component:

- `Daily Round`
- `Capital Challenge`
- `Capital Placement`

Each step can be:

- `current`
- `locked`
- `done`
- `skipped`

This is progress navigation, not free navigation. Locked steps must not be interactive.

### Capital Guess UX

- render 5 options
- selection creates local `draft`
- `Submit` finalizes
- `Skip bonus` finalizes as skipped
- after resolve, show the correct capital

### Capital Placement UX

- always render 2D map for this step
- use independent selection state from the main round
- `Submit` finalizes
- `Skip bonus` finalizes as skipped
- after resolve, show guessed point, actual capital point, and distance

## File Plan

### New server files

- `src/features/game/server/getDailySession.ts`
- `src/features/game/server/bonusRoundPersistence.ts`
- `src/features/game/server/submitCapitalGuess.ts`
- `src/features/game/server/skipCapitalGuess.ts`
- `src/features/game/server/submitCapitalPlacement.ts`
- `src/features/game/server/skipCapitalPlacement.ts`
- `src/features/game/server/capitalCatalog.ts`
- `src/features/game/server/capitalOptionsCatalog.ts`

### New client files

- `src/features/game/hooks/useDailySession.ts`
- `src/features/game/lib/dailySessionReducer.ts`
- `src/features/game/lib/dailySessionSelectors.ts`
- `src/features/game/components/DailyStepNav.tsx`
- `src/features/game/components/MainRoundSummary.tsx`
- `src/features/game/components/CapitalGuessCard.tsx`
- `src/features/game/components/CapitalPlacementCard.tsx`
- `src/features/game/components/BonusResultsSummary.tsx`

### Existing files likely to change

- `src/features/game/server/functions.ts`
- `src/features/game/lib/localStorage.ts`
- `src/features/game/components/GameScreen.tsx`
- `src/features/game/components/GuessSummaryPanel.tsx`
- `src/features/game/hooks/useLeafletMap.ts`
- `src/features/game/types.ts`

## Implementation Stages

### Stage 1: Data foundations

- create `bonus_round_results` migration
- add capital catalog
- add capital options catalog
- add validation helpers for the options catalog

Acceptance criteria:

- bonus table exists with uniqueness and check constraints
- capital data can be resolved by country ISO2
- capital options can be loaded for a target country

### Stage 2: Server session contract

- add `getDailySession`
- add bonus persistence helpers
- add submit/skip server functions for both bonus rounds

Acceptance criteria:

- one server payload can restore the entire daily session
- bonus rounds enforce sequencing
- duplicate submits remain idempotent

### Stage 3: Client session refactor

- replace main-round-only reducer with daily-session reducer
- add bonus draft localStorage support
- integrate bonus submit/skip flows

Acceptance criteria:

- reload restores main round and bonus status correctly
- local draft selection does not count as a final answer
- day rollover resets draft and session correctly

### Stage 4: UI integration

- add step nav
- add main result block
- add capital guess card
- add capital placement card
- keep main result visually dominant

Acceptance criteria:

- main round remains visually primary
- bonus rounds appear only after reveal
- `Capital Placement` is rendered as map-only

### Stage 5: Test coverage

Add or update tests for:

- bonus unlock only after main reveal
- sequential bonus progression
- draft restore without finalization
- skip behavior is terminal
- duplicate bonus writes remain unique per round type
- main result remains unchanged after bonus completion
- day rollover clears previous bonus progression

## Open Engineering Notes

- Bonus analytics are intentionally deferred and should not drive the design now.
- The capital option dataset should be curated for quality, not generated randomly at runtime.
- The server should be the source of truth for bonus correctness and reveal data.
- The client should only persist convenience drafts for incomplete bonus interactions.

## Recommended Next Step

Implement Stage 1 first:

1. add the DB migration for `bonus_round_results`
2. create `capitalCatalog.ts`
3. create `capitalOptionsCatalog.ts`
4. add validation tests for the capital option dataset

