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
- Stores the optional locale preference.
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
- Country always renders `MapView`; Place It always renders `GlobeView`.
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
- fixed renderer assignment and locale preference persistence

Use Node.js 24 and run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run format
```
