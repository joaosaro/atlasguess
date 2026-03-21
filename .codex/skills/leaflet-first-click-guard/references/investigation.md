# Investigation

## Symptom

Users could click the map once and see no guess registered. The second click worked. This was reported as "the first click issue again in every round".

## Root cause

`useLeafletMap` creates the Leaflet instance inside an async effect:

- the component renders immediately
- the map container is visible immediately
- `import('leaflet')` resolves later
- only after that does `map.on('click', ...)` get attached

That means there is a real race window where the UI looks clickable but the renderer is not ready.

The globe path already had a user-visible loading state while its async renderer booted. The map path did not, so the swallowed click only showed up there.

## Why it resurfaced

Bonus rounds increased the number of map mounts inside one play session:

- initial map round
- later capital placement round
- any step/view switches that remount the map subtree

Even if the module is cached, dynamic import resolution is still asynchronous. A fast click right after the surface appears can still land before the handler exists.

## Fix strategy

The durable fix is to align the map with the globe behavior:

- keep the map visually guarded with a loading overlay until Leaflet is ready
- expose readiness from `useLeafletMap`
- keep the first click after readiness as the first meaningful click
- keep a regression test that models delayed module resolution

## Required regression coverage

`src/features/game/components/MapView.test.tsx` should continue to prove:

- the loading guard is visible before Leaflet resolves
- the map is not treated as live before the click handler exists
- the first click after readiness calls `onGuess` exactly once
