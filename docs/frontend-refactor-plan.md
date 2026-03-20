# AtlasGuess Frontend Refactor Plan

Last updated: 2026-03-20

## Goal

Refactor the frontend from a working prototype into a maintainable feature-oriented architecture without changing product scope or breaking gameplay.

Primary objectives:

- remove starter-template residue
- organize code by feature instead of technical type
- reduce `GameShell` responsibilities
- isolate imperative map/globe integrations
- prepare the codebase for future UI and gameplay work

## Target Principles

- Keep route files thin.
- Keep gameplay code inside `src/features/game`.
- Prefer feature-local hooks, types, and server adapters.
- Separate layout/composition from stateful logic.
- Separate renderer-specific logic from shared interaction UI.
- Keep dependencies lean and aligned with the pure CSS requirement.

## Target Structure

```text
src/
  routes/
    __root.tsx
    index.tsx
    about.tsx
  features/
    game/
      components/
      hooks/
      lib/
      server/
      types.ts
  server/
    geo/
    supabase/
```

## Phase Plan

### Phase 1: Remove Scaffold Residue

Status: Completed

- [x] Remove unused starter-template UI modules.
- [x] Remove Tailwind-oriented dependencies from `package.json`.
- [x] Replace generic starter documentation with AtlasGuess-specific docs.

Acceptance criteria:

- No unused starter UI remains in the app surface.
- `package.json` reflects the pure CSS direction.
- Build still passes.

Notes:

- `package-lock.json` still contains stale Tailwind entries because sandboxed npm lockfile cleanup hung without output.
- Source of truth is now `package.json`, which is clean.

### Phase 2: Reorganize by Feature

Status: Completed

- [x] Move gameplay client code into `src/features/game/components`.
- [x] Move gameplay helpers into `src/features/game/lib`.
- [x] Move gameplay server modules into `src/features/game/server`.
- [x] Move gameplay types into `src/features/game/types.ts`.
- [x] Rewire route imports to use the feature entrypoint.

Acceptance criteria:

- Gameplay code is no longer split across multiple unrelated top-level folders.
- Route files stay thin and import feature entrypoints.
- Build still passes.

### Phase 3: Extract State Hooks from `GameShell`

Status: Completed

- [x] Extract view persistence into `useViewPreference`.
- [x] Extract stable client ID lifecycle into `useClientUserId`.
- [x] Extract daily challenge and guess flow into `useGameSession`.
- [x] Reduce `GameShell` to composition plus view formatting.

Acceptance criteria:

- `GameShell` no longer owns most side effects directly.
- Local storage, client ID, and session flow are isolated in hooks.
- Build still passes.

Implemented hooks:

- `src/features/game/hooks/useViewPreference.ts`
- `src/features/game/hooks/useClientUserId.ts`
- `src/features/game/hooks/useGameSession.ts`

### Phase 4: Split Shared Viewport Shell from Renderers

Status: Completed

- [x] Create a shared `InteractionViewport` wrapper for shared frame, overlays, labels, and status UI.
- [x] Reduce `MapView` to a renderer-focused component.
- [x] Reduce `GlobeView` to a renderer-focused component.
- [x] Remove duplicated overlay/status markup between the two views.

Acceptance criteria:

- Shared interaction chrome exists in one place.
- Globe and map components only own rendering and point-selection concerns.

### Phase 5: Extract Imperative Map/Globe Hooks

Status: Completed

- [x] Create `useLeafletMap` for Leaflet setup, marker sync, and teardown.
- [x] Create a globe hook for resize/loading/viewport behavior.
- [x] Reduce `any` usage in map integration code.
- [x] Keep third-party refs and imperative code out of presentation components.

Acceptance criteria:

- Renderer components are easier to read and mostly declarative.
- Leaflet and globe lifecycle logic is isolated and typed.

### Phase 6: Refactor Server Game Modules

Status: Completed

- [x] Split `submitGuess` orchestration from pure evaluation logic.
- [x] Extract geometry/distance/direction helpers into smaller modules.
- [x] Keep transport wrappers thin.
- [x] Prepare pure functions for direct unit testing.

Acceptance criteria:

- Server game logic has smaller, clearer module boundaries.
- Guess evaluation is testable without going through full server transport.

### Phase 7: Split CSS by Ownership

Status: Completed

- [x] Split `src/styles.css` into tokens/base/feature files.
- [x] Move game-specific styles under the game feature.
- [x] Remove obsolete placeholder or duplicate selectors.

Acceptance criteria:

- Tokens, global base styles, and gameplay styles are clearly separated.
- Style ownership is easier to understand and maintain.

### Phase 8: Naming and Type Cleanup

Status: Completed

- [x] Audit names like `InfoPanel`, `MapView`, and `GlobeView` against actual responsibility.
- [x] Consolidate feature-local state models and shared UI prop types.
- [x] Prefer structured state over stringly-typed UI assembly where useful.

Acceptance criteria:

- Names match responsibility.
- Feature types are easier to reuse safely across hooks/components/server adapters.

### Phase 9: Regression Coverage

Status: Completed

- [x] Add unit tests for `dayKey` rollover logic.
- [x] Add tests for deterministic challenge selection.
- [x] Add tests for guess evaluation helpers.
- [x] Add component tests for view preference restore and action-state transitions.

Acceptance criteria:

- Core gameplay behavior is covered before larger feature changes continue.

## Current Status Snapshot

Completed so far:

- scaffold cleanup
- feature-slice reorganization
- `GameShell` hook extraction
- shared viewport extraction
- imperative renderer hook extraction
- server game module extraction
- stylesheet ownership split
- naming and shared presentation model cleanup
- gameplay regression coverage

Current architecture:

- home route renders `GameShell` from `src/features/game/components`
- game state is split across feature hooks
- server game modules live under the same feature slice
- shared interaction chrome lives in `InteractionViewport`
- renderer lifecycles live in `useLeafletMap` and `useGlobeViewport`
- geometry store, spatial math, and persistence now live in separate server modules
- global CSS is now a manifest that imports tokens, base, app shell, and game-owned styles
- `GuessSummaryPanel` now owns the summary UI that used to live under the generic `InfoPanel` name
- shared presentation selectors build viewport and summary models from gameplay state
- gameplay regressions are covered by Vitest unit and component tests

Current open issues:

- stale Tailwind entries remain in `package-lock.json`

## Next Recommended Step

The refactor plan is complete.

Recommended follow-up work:

1. Add more geometry edge-case coverage for seam-crossing countries and border-distance calculations.
2. Address the large `react-globe.gl` client chunk with route/component-level code splitting or manual chunking.
3. Consider replacing remaining ad hoc server-function mocks with higher-level integration tests once persistence flows stabilize.

## Verification Log

- `npm run build` passed after Phase 2 reorganization.
- `npm run build` passed after Phase 3 hook extraction.
- `npm run lint`, `npm run typecheck`, and `npm run build` passed after Phase 4 viewport extraction.
- `npm run lint`, `npm run typecheck`, and `npm run build` passed after Phase 5 imperative hook extraction.
- `npm run lint`, `npm run typecheck`, and `npm run build` passed after Phase 6 server module extraction.
- `npm run lint`, `npm run typecheck`, and `npm run build` passed after Phase 7 stylesheet ownership split.
- `npm test` and `npm run typecheck` passed after Phase 8 naming/type cleanup and Phase 9 regression coverage.
- Vite warns that Node `20.18.0` is below its recommended minimum, but builds still complete successfully in the current environment.
