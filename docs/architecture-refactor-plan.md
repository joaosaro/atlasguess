# AtlasGuess Architecture Refactor Plan

Last updated: 2026-03-20

## Purpose

This document turns the current architecture review into a concrete refactor plan for the frontend session flow and screen composition.

Goals:

- fix correctness issues before structural cleanup
- make gameplay session transitions explicit and testable
- tighten optimistic restore and duplicate-submit behavior
- reduce responsibility overlap in the main game screen
- add coverage around the highest-risk paths

## Refactor Priorities

1. Fix `dayKey` rollover while the app remains open.
2. Refactor `useGameSession` into an explicit reducer-backed state model.
3. Make the optimistic restore and duplicate-submit contract explicit.
4. Add focused tests for restore, reconciliation, and submit failure behavior.
5. Extract dev-only tooling and renderer switching out of `GameShell`.
6. Wire request headers into `submitGuess` or remove the dead analytics path.

## Stage 1: Fix Day Rollover Correctness

### Problem

The current session hook computes `dayKey` once on mount. If a user keeps the app open across the local 04:00 rollover, the game does not advance to the next day until a full reload.

### Plan

- Introduce `useCurrentDayKey`.
- Compute the current `dayKey` on mount.
- Schedule the next update for the next local 04:00 boundary.
- Reset session state when the active `dayKey` changes.

### Proposed files

- `src/features/game/hooks/useCurrentDayKey.ts`
- `src/features/game/lib/dayKey.ts`
- `src/features/game/hooks/useGameSession.ts`

### Acceptance criteria

- A tab left open past local 04:00 updates to the new `dayKey` without reload.
- Previous-day local state is cleared when the new day begins.
- Existing day-key tests cover next-rollover scheduling behavior.

## Stage 2: Make Session State Explicit

### Problem

`useGameSession` currently coordinates challenge loading, local restore, server restore, optimistic confirm, and local persistence through multiple `useState` values and refs. This creates an implicit state machine with room for invalid combinations.

### Plan

- Replace scattered booleans with a reducer-backed session model.
- Keep async effects thin and route all state changes through reducer actions.
- Derive UI flags from selectors instead of storing overlapping booleans.

### Proposed state model

```ts
type SessionState =
  | { status: 'booting'; dayKey: string }
  | { status: 'ready'; dayKey: string; selectedPoint: MapPoint | null }
  | {
      status: 'submitting'
      dayKey: string
      confirmedPoint: MapPoint
    }
  | {
      status: 'revealed'
      dayKey: string
      confirmedPoint: MapPoint
      feedback: GuessFeedback
    }
  | {
      status: 'error'
      dayKey: string
      message: string
      recoverable: boolean
      selectedPoint: MapPoint | null
    }
```

### Proposed actions

- `DAYKEY_CHANGED`
- `BOOTSTRAP_FROM_STORAGE`
- `CHALLENGE_LOADED`
- `STATUS_LOADED`
- `POINT_SELECTED`
- `POINT_RESET`
- `CONFIRM_STARTED`
- `SUBMIT_SUCCEEDED`
- `SUBMIT_FAILED`
- `RECOVERY_STARTED`
- `RECOVERY_RESOLVED`

### Proposed files

- `src/features/game/lib/gameSessionReducer.ts`
- `src/features/game/lib/gameSessionSelectors.ts`
- `src/features/game/hooks/useGameSession.ts`

### Acceptance criteria

- Invalid state combinations are no longer representable through independent booleans.
- `hasGuessedToday`, `isSubmittingGuess`, and `pointForPanel` are selector-derived.
- The hook reads as explicit transition logic rather than interleaved state mutation.

## Stage 3: Formalize Restore and Submission Recovery

### Problem

The current restore flow can re-submit a locally confirmed point if the server does not yet show a persisted guess. The server already handles duplicate constraint collisions, but the frontend contract is not explicit and the storage model does not distinguish pending confirmation from resolved feedback clearly enough.

### Plan

- Make local storage state explicit: `pending` versus `resolved`.
- On boot, hydrate from local storage first, then reconcile with the server.
- If local state is `pending`, perform one recovery submission.
- Treat duplicate submissions as an intentional idempotent path, not an incidental fallback.
- Document the server contract for `(dayKey, client_user_id)` conflicts.

### Proposed storage model

```ts
type StoredDailyGuess =
  | {
      status: 'pending'
      clientUserId: string
      dayKey: string
      confirmedPoint: MapPoint
    }
  | {
      status: 'resolved'
      clientUserId: string
      dayKey: string
      confirmedPoint: MapPoint
      feedback: GuessFeedback
    }
```

### Proposed files

- `src/features/game/lib/localStorage.ts`
- `src/features/game/hooks/useGameSession.ts`
- `src/features/game/server/submitGuess.ts`
- `docs/current-architecture.md`

### Acceptance criteria

- A refresh during submit settles into one deterministic final state.
- Duplicate-submit resolution is covered by tests and documented as idempotent.
- Local storage shape matches the actual recovery semantics.

## Stage 4: Thin the Game Screen Composition Layer

### Problem

`GameShell` still mixes view selection, prompt composition, session wiring, and dev-only target override UI.

### Plan

- Keep one top-level screen component for hook wiring.
- Extract renderer switching into a dedicated component.
- Extract the prompt block into a dedicated presentation component.
- Move dev-only controls into a separate wrapper that is excluded from the main production screen path.

### Proposed component split

- `GameScreen`
  - session hook wiring
  - layout composition
- `GamePrompt`
  - question copy
  - loading state
  - reset messaging
- `RendererSwitcher`
  - chooses `GlobeView` or `MapView`
- `DevGameControls`
  - dev target override

### Proposed files

- `src/features/game/components/GameScreen.tsx`
- `src/features/game/components/GamePrompt.tsx`
- `src/features/game/components/RendererSwitcher.tsx`
- `src/features/game/components/DevGameControls.tsx`
- `src/features/game/components/GameShell.tsx`

### Acceptance criteria

- Production gameplay UI does not embed dev override controls inside the main screen component.
- Renderer branching is isolated to a dedicated component.
- The top-level game screen primarily maps state and handlers to child components.

## Stage 5: Remove or Wire the Dead Analytics Path

### Problem

`submitGuess` can accept request headers for `ip_country`, but the current TanStack Start server function does not forward headers, so the analytics path is not active.

### Plan

- If `ip_country` analytics should remain in MVP, wire request headers through the server function into `submitGuess`.
- If not, delete the inactive path until it is needed.

### Proposed files

- `src/features/game/server/functions.ts`
- `src/features/game/server/submitGuess.ts`
- `src/server/geo/ipCountry.ts`

### Acceptance criteria

- Either `ip_country` is active end-to-end in production code, or the dead path is removed.
- There is no header-dependent logic left half-wired.

## Test Plan

### Highest-priority tests

- `useGameSession` boot with no local guess and no persisted guess.
- `useGameSession` boot with resolved local guess and matching server result.
- `useGameSession` boot with pending local guess and successful recovery submit.
- `useGameSession` boot with pending local guess and duplicate-submit server response.
- `useGameSession` confirm flow success.
- `useGameSession` confirm flow failure with UI rollback.
- `useCurrentDayKey` rollover while app remains mounted.

### Server tests

- `submitGuess` returns existing feedback on unique-constraint conflict.
- `submitGuess` receives derived `ip_country` once headers are wired through transport.

## Suggested Execution Order

1. Add `useCurrentDayKey` and rollover tests.
2. Introduce reducer and selectors without changing visible UI behavior.
3. Migrate `useGameSession` to reducer-backed orchestration.
4. Tighten local storage shape and recovery behavior.
5. Split `GameShell` into screen, prompt, renderer switcher, and dev controls.
6. Wire or remove the `ip_country` analytics path.
7. Backfill reconciliation and duplicate-submit tests.

## Definition of Done

The refactor is complete when:

- session state is explicit and reducer-driven
- day rollover works without a reload
- optimistic restore behavior is documented and deterministic
- duplicate-submit handling is intentional and tested
- `GameShell` is reduced to straightforward composition
- dead analytics wiring is either completed or removed
- the highest-risk client flow has direct regression coverage
