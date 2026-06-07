# AtlasGuess Fixed Step Renderers Design

Date: 2026-06-07

## Goal

Remove the player-facing Globe/Map preference and assign one renderer to each
geographic interaction:

1. Country always uses the 2D Leaflet map.
2. Place It always uses the 3D globe.

Capital and Flag continue to render their existing non-geographic challenge
cards.

## Renderer Rules

The active game step is the only source of truth for renderer selection.

- Country renders `MapView` through `RendererSwitcher` with `viewMode="map"`.
- Place It renders `GlobeView` through `RendererSwitcher` with
  `viewMode="globe"`.
- No UI control allows the player to change either assignment.
- Restored sessions and completed-step review use the same fixed assignment.

The Country submission continues to send `viewMode: "map"` to the server. The
existing request validation and persisted analytics field remain unchanged for
compatibility. Place It does not submit a renderer value and requires no server
contract change.

## Preference Removal

Remove the renderer preference UI and its client state:

- delete `ViewToggle`
- delete `useViewPreference` and its tests
- remove `atlasguess:viewMode` from active local-storage keys and cleanup
- remove the renderer preference from the privacy-page storage disclosure

Existing browsers may retain the obsolete `atlasguess:viewMode` key. The
application ignores it. No migration is required because it contains no
identity, gameplay, or sensitive data.

Consent handling remains in place for other preferences, including locale.
`PreferenceConsentPrompt` remains part of the game screen and is driven
directly by `useConsentPreferences`.

## Loading Strategy

Leaflet is the initial renderer, so `GameScreen` preloads the Leaflet module
after mount using the existing idle callback fallback.

The globe module is preloaded when Place It becomes reachable, and it may also
start loading when the player selects step 3. This avoids paying the larger
globe bundle cost during the initial Country interaction while reducing the
wait before capital placement.

Renderer readiness remains visible:

- `MapView` keeps its loading overlay until Leaflet has mounted and attached
  the click handler.
- `GlobeView` keeps its loading state until the globe component and viewport
  are ready.

## Component Changes

### `GameScreen`

- remove `useViewPreference`, `ViewToggle`, and mode preparation callbacks
- read preference-consent state directly from `useConsentPreferences`
- pass the constant `"map"` into `useDailySession`
- render Country with `mode="map"` and `viewMode="map"`
- render Place It with `mode="globe"` and `viewMode="globe"`
- preload Leaflet initially and preload the globe when Place It unlocks

### `RendererSwitcher`

Retain the current small renderer boundary. It remains useful because Country
and Place It share the same point/reveal data contract while using different
renderers.

### Copy And Metadata

Update visible and metadata copy that currently promises a renderer choice:

- Country instructions refer to placing a pin on the map.
- Place It instructions refer to placing the capital on the globe.
- Home-page metadata describes finding the daily country on the map.
- The privacy page no longer lists the removed view-mode preference.

Translations may retain unused legacy strings temporarily, but all active
English source strings must describe the fixed renderers accurately.

## Accessibility

Removing the toggle simplifies the header tab order. The remaining language
switcher and game-step navigation retain their existing keyboard behavior and
focus styles.

The map and globe preserve renderer-specific accessible labels. Loading states
continue to be announced without exposing an interaction surface as ready
before its click handler exists.

## Testing

Update `GameShell.test.tsx` to verify:

- the renderer preference toggle is absent
- Country renders the map
- Place It renders the globe after step 3 is selected
- `useDailySession` receives `viewMode: "map"`
- preference consent remains available without `useViewPreference`

Delete the obsolete `useViewPreference.test.tsx`.

Keep `MapView.test.tsx` passing unchanged or with equivalent coverage. It must
continue to prove that the loading guard remains visible before Leaflet
resolves and that the first click after readiness calls `onGuess` exactly once.

Run the focused game tests, TypeScript check, lint, and production build.

## Out Of Scope

- changing the game-step order
- changing Country or Place It scoring
- changing server validation or Supabase schema
- removing the `ViewMode` type or the renderer switcher
- migrating or deleting obsolete keys from existing browser storage
- changing globe visual styling or map tiles

## Acceptance Criteria

- No Globe/Map toggle appears in the application.
- Country always uses the Leaflet map.
- Place It always uses the 3D globe.
- Country submissions are recorded with `viewMode: "map"`.
- The map does not appear interactive until its click handler is attached.
- The first live map click registers exactly once.
- Preference consent and locale persistence continue to work.
- Active product copy no longer suggests that players can choose a renderer.
