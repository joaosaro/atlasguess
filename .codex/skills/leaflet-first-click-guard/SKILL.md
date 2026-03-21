---
name: leaflet-first-click-guard
description: Use when changing AtlasGuess map interaction, Leaflet mount timing, or round input flow. Documents the swallowed first-click regression and the invariants and tests that prevent it from returning.
---

# Leaflet First Click Guard

Use this skill when changing any of:

- `src/features/game/hooks/useLeafletMap.ts`
- `src/features/game/components/MapView.tsx`
- `src/features/game/components/RendererSwitcher.tsx`
- round flow code that remounts the map between steps

## Core problem

The Leaflet map is loaded with an async `import('leaflet')`. Before that promise resolves, the map surface can already be visible. If the UI looks live before the Leaflet instance has attached its `click` handler, the user's first click is swallowed and only the second click places the guess.

This showed up again after bonus rounds because the map can remount multiple times in one session, not just on initial page load.

Read [references/investigation.md](references/investigation.md) before changing this area.

## Invariants

- The map must not appear interactive until Leaflet has mounted and registered its click handler.
- The first click after the loading state clears must call `onGuess`.
- Repeated mounts must not reintroduce a hidden warm-up click.
- If you replace the current readiness guard, keep equivalent user-visible gating and regression coverage.

## Workflow

1. Read `references/investigation.md`.
2. Read the current map code paths:
   - `src/features/game/hooks/useLeafletMap.ts`
   - `src/features/game/components/MapView.tsx`
   - `src/features/game/components/GameScreen.tsx`
3. Run the focused regression test first:
   - `pnpm test MapView.test.tsx`
4. Make the smallest fix that preserves first-click behavior across remounts.
5. Re-run:
   - `pnpm test MapView.test.tsx`
   - any broader game interaction tests you touched

## Do not do this

- Do not remove the loading guard just because the module is usually cached.
- Do not assume a cached dynamic import is synchronous.
- Do not ship a change that relies on users clicking twice after a step switch.
