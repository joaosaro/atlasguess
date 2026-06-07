# AtlasGuess Current Architecture

Last updated: 2026-06-07

## Overview

AtlasGuess is a TanStack Start application with gameplay under
`src/features/game`. The browser owns current-day progress; server functions
are deterministic evaluators and retain no player state.

## Runtime Boundaries

### Browser

- Computes the local `dayKey` and rolls over at local midnight.
- Owns the `DailySessionState` reducer and step progression.
- Stores one validated `atlasguess:dailySession:v2` document.
- Stores view mode and locale preferences.
- Does not create a player identifier.

`localDailySession.ts` validates the schema version, coordinates, result
shapes, progression invariants, current day, and deterministic target before
restoring state. Invalid or previous-day state is ignored. Legacy identifier,
partial guess, bonus draft, and consent keys are removed idempotently.

### Server

TanStack Start server functions:

- resolve the deterministic daily country
- return deterministic capital and flag options
- evaluate country coordinates
- evaluate capital answers and placement
- evaluate flag answers

Each request is validated and evaluated from its payload plus bundled Natural
Earth/capital data. There are no player-state reads, writes, rate-limit maps,
analytics events, or database calls.

Country geometry and canonical answers remain server-side. Only challenge
content and evaluated results are returned to the browser.

## Gameplay Flow

1. Compute the current local `dayKey`.
2. Load deterministic challenge and option data once.
3. Restore a matching validated local session, if present.
4. Persist drafts and reducer transitions in the v2 session document.
5. Write a pending main guess before evaluation.
6. Retry the same pending point after an interrupted reload.
7. Advance bonus steps locally after stateless evaluation succeeds.
8. Ignore the stored session after local-day rollover.

The daily lock is browser-local. Clearing storage, private browsing, or another
device can reset progress.

## Rendering

- `MapView` delegates Leaflet lifecycle to `useLeafletMap`.
- The map stays visibly loading until Leaflet registers its click handler.
- `GlobeView` uses `react-globe.gl` through `useGlobeViewport`.
- Renderer modules are loaded dynamically.

The first-click guard in `MapView.test.tsx` is mandatory regression coverage.

## Data

- Natural Earth Admin 0 geometry is bundled for server-side scoring.
- `daily-country-schedule.json` provides curated dates with a deterministic hash
  fallback.
- Capital and flag distractors are deterministic for the same day and target.
- No historical player sessions are retained.

## Testing

Key coverage includes:

- local day rollover
- v2 local-session validation and legacy cleanup
- pending main-guess recovery
- complete bonus progression restore
- stateless deterministic evaluators
- Leaflet first-live-click behavior
- view and locale preference persistence

Use Node.js 24 and run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run format
```

## Route Layer

- [src/routes/index.tsx](/Users/joaosaro/git/atlasguess/src/routes/index.tsx#L1) renders the game feature entrypoint.
- [src/routes/\_\_root.tsx](/Users/joaosaro/git/atlasguess/src/routes/__root.tsx#L1) owns the document shell, metadata, stylesheet link, and devtools gating.
- [src/features/game/index.ts](/Users/joaosaro/git/atlasguess/src/features/game/index.ts#L1) is the feature entrypoint.

Route files do not own gameplay logic.

## Game Feature

### Components

- [GameShell.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/GameShell.tsx#L1)
  - top-level storage gate and game composition root
  - owns the footer and dev override surface
- [GameScreen.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/GameScreen.tsx#L1)
  - wires feature hooks into the rendered game layout
  - owns prompt rendering and step navigation
  - assigns Leaflet to Country and the globe to Place It
- [InteractionViewport.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/InteractionViewport.tsx#L1)
  - shared interaction surface
  - owns viewport chrome and shared action controls
- [MapView.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/MapView.tsx#L1)
  - thin 2D renderer component
  - delegates Leaflet lifecycle to `useLeafletMap`
- [GlobeView.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/GlobeView.tsx#L1)
  - thin 3D renderer component
  - delegates globe loading and viewport behavior to `useGlobeViewport`
- [MainRoundSummary.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/MainRoundSummary.tsx#L1)
  - player-facing main-round summary and feedback panel

### Hooks

- [useClientUserId.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useClientUserId.ts#L1)
  - restores or creates the stable local client identifier
- [useConsentPreferences.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useConsentPreferences.ts#L1)
  - restores and updates optional preference consent
- [useDailySession.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useDailySession.ts#L1)
  - primary gameplay orchestration hook
  - owns daily challenge loading, guess confirmation flow, restore flow, and local persistence wiring
  - reconciles client cache and server state during startup
- [useLeafletMap.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useLeafletMap.ts#L1)
  - owns Leaflet setup, marker sync, reveal geometry sync, and teardown
- [useGlobeViewport.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useGlobeViewport.ts#L1)
  - owns globe module loading, resize observation, and reveal camera behavior
- [useDevCountryOverride.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useDevCountryOverride.ts#L1)
  - dev-only target override state

### Feature Library

- [dayKey.ts](/Users/joaosaro/git/atlasguess/src/features/game/lib/dayKey.ts#L1)
  - computes the local `dayKey` with a local-midnight rollover
- [localStorage.ts](/Users/joaosaro/git/atlasguess/src/features/game/lib/localStorage.ts#L1)
  - encapsulates client ID, daily guess, bonus drafts, locale, and consent storage
- [presentation.ts](/Users/joaosaro/git/atlasguess/src/features/game/lib/presentation.ts#L1)
  - builds structured presentation models for viewport actions, summary content, and status pills

### Shared Feature Types

- [types.ts](/Users/joaosaro/git/atlasguess/src/features/game/types.ts#L1)
  - geometry types
  - shared point and feedback models
  - presentation model types used by components and selectors

## Rendering Architecture

### 2D Map

The Country step passes renderer props into `MapView`. Country submissions use
`viewMode: "map"` for server analytics compatibility.

`MapView`:

- renders only the container element
- calls `useLeafletMap`

`useLeafletMap`:

- dynamically imports Leaflet
- creates the map once
- syncs selected point, reveal point, reveal line, and reveal geometry
- handles click-to-pin behavior

### 3D Globe

The Place It step passes capital-placement props into `GlobeView`.

`GlobeView`:

- derives display data for points, arcs, and polygons
- renders the globe component returned by `useGlobeViewport`

`useGlobeViewport`:

- dynamically imports `react-globe.gl`
- tracks viewport size with `ResizeObserver`
- applies adaptive altitude
- moves the camera during reveal states

## Gameplay State Flow

Primary state owner:

- [useGameSession.ts](/Users/joaosaro/git/atlasguess/src/features/game/hooks/useGameSession.ts#L1)

Flow:

1. Compute `dayKey` locally with the 04:00 rollover.
2. Restore any cached daily guess from localStorage.
3. Load daily challenge metadata from the server.
4. Load persisted guess status from the server in production.
5. Let the user place a local selection on the active surface.
6. On confirm, lock the guess immediately client-side and persist a local cache.
7. Submit to the server for authoritative feedback.
8. Update the UI with reveal feedback and persist the resolved result locally.

Important nuance:

- the UX is client-first on confirm and on restore
- localStorage is read before server reconciliation
- in production, Supabase is still the enforcement layer for one guess per `(dayKey, client_user_id)`, but the UI may temporarily enter a locked state from local cache before the server round-trip completes
- if the client has a confirmed point cached and the server does not yet return a persisted guess, `useGameSession` can recover feedback by re-submitting that cached point

## Server Architecture

### Transport Layer

- [functions.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/functions.ts#L1)
  - TanStack Start server functions
  - exposes challenge load, guess status load, dev catalog load, and guess submit handlers

### Game Orchestration

- [getDailyChallenge.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/getDailyChallenge.ts#L1)
  - validates `dayKey`
  - resolves deterministic daily target country
  - applies dev override outside production
- [submitGuess.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/submitGuess.ts#L1)
  - orchestrates guess evaluation and persistence
- [getGuessStatus.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/getGuessStatus.ts#L1)
  - restores persisted daily guess state

Important nuance:

- these modules are thinner than before, but `submitGuess` and `getGuessStatus` still orchestrate multiple concerns rather than acting as single-purpose transport wrappers

### Pure / Focused Server Modules

- [guessFeedback.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/guessFeedback.ts#L1)
  - builds guess feedback from a point and a country feature
- [countryGeometry.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/countryGeometry.ts#L1)
  - point-in-polygon checks
  - representative point logic
  - nearest boundary point logic
- [countryFeatureStore.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/countryFeatureStore.ts#L1)
  - loads and caches the Natural Earth dataset bundled into the server build
- [geoMath.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/geoMath.ts#L1)
  - distance, direction, longitude normalization, and clamp helpers
- [guessPersistence.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/guessPersistence.ts#L1)
  - production-only persistence and restore reads from Supabase
- [countryCatalog.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/countryCatalog.ts#L1)
  - catalog adapter over the geometry store

### Shared Server Infrastructure

- [src/server/geo/ipCountry.ts](/Users/joaosaro/git/atlasguess/src/server/geo/ipCountry.ts#L1)
  - derives anonymized geo country information from request headers
- [src/server/supabase/admin.ts](/Users/joaosaro/git/atlasguess/src/server/supabase/admin.ts#L1)
  - server-only Supabase admin request helper

Current limitation:

- the `ipCountry` helper exists and `submitGuess` can accept request headers, but the current TanStack server-function wiring does not pass request headers into `submitGuess`
- as a result, the `ip_country` analytics path is present in code but not currently active end-to-end

## Styling Architecture

Global stylesheet entry:

- [src/styles.css](/Users/joaosaro/git/atlasguess/src/styles.css#L1)

Imports:

- [src/styles/tokens.css](/Users/joaosaro/git/atlasguess/src/styles/tokens.css#L1)
- [src/styles/base.css](/Users/joaosaro/git/atlasguess/src/styles/base.css#L1)
- [src/styles/app-shell.css](/Users/joaosaro/git/atlasguess/src/styles/app-shell.css#L1)
- [src/features/game/styles.css](/Users/joaosaro/git/atlasguess/src/features/game/styles.css#L1)

Ownership:

- tokens: design variables
- base: resets and document-level behavior
- app shell: global frame/header structure
- feature styles: gameplay UI, viewport, summary panel, and controls

## Testing Architecture

Vitest config:

- [vitest.config.ts](/Users/joaosaro/git/atlasguess/vitest.config.ts#L1)

Current regression coverage:

- [dayKey.test.ts](/Users/joaosaro/git/atlasguess/src/features/game/lib/dayKey.test.ts#L1)
  - local rollover behavior
- [getDailyChallenge.test.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/getDailyChallenge.test.ts#L1)
  - deterministic challenge selection and dev override behavior
- [guessFeedback.test.ts](/Users/joaosaro/git/atlasguess/src/features/game/server/guessFeedback.test.ts#L1)
  - inside/outside feedback behavior
- [localStorage.test.ts](/Users/joaosaro/git/atlasguess/src/features/game/lib/localStorage.test.ts#L1)
  - verifies that renderer preference storage is retired
- [MapView.test.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/MapView.test.tsx#L1)
  - verifies the Leaflet readiness guard and first live click
- [GameShell.test.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/GameShell.test.tsx#L1)
  - action-state transitions for no pin, pin ready, and locked states

## Known Constraints

- `react-globe.gl` still produces a large client chunk during build.
- `package-lock.json` still contains stale historical Tailwind references even though the source app no longer uses Tailwind.
- Dev mode intentionally avoids DB writes for guesses.
- `useDailySession` remains a relatively dense orchestration hook and is still one of the main complexity centers in the frontend.
- `GameScreen` remains the primary gameplay composition component.

## Current Verification

The current architecture has been validated with:

- `npm run lint`
- `npm test`
- `npm run typecheck`
- `npm run build`
