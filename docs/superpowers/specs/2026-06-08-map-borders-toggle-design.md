# Map Borders Toggle

## Goal

Add a compact header preference that lets players show or hide standard
national borders on the map. The preference defaults to borders visible and is
restored from local browser storage on later visits.

## User Experience

The header preference area will contain a small toggle labeled "Map borders"
with two options:

- `On`
- `Off`

The toggle sits beside the existing compact language selector and uses the
shared `ToggleGroup` component. First-time visitors see `On`.

Changing the toggle updates every map immediately without remounting Leaflet,
resetting zoom, moving the current pin, or changing round state.

## Persistence

Add the localStorage key:

```text
atlasguess:mapBorders
```

Stored values are `on` and `off`. Missing or invalid values resolve to `on`.

A dedicated `useMapBordersPreference({ persist })` hook owns initialization,
state changes, and persistence. When `persist` is false, the hook defaults to
`on` and does not read or write localStorage.

Storage failures are non-blocking. The in-memory preference still changes even
if localStorage cannot be read or written.

## Data Flow

`GameScreen` reads the preference hook and renders the header toggle. It passes
the resulting boolean through:

```text
GameScreen -> MapView -> useLeafletMap
```

The prop is named `showBorders`.

## Map Rendering

`useLeafletMap` keeps a ref to the standard national-border mesh layer.

- When `showBorders` is true, the mesh layer is present.
- When `showBorders` is false, the mesh layer is removed from the map.
- Turning borders back on re-adds the existing layer instead of rebuilding the
  map.

The setting affects only the standard national-border mesh. It does not hide:

- country land fills
- the gold target-country focus fill and outline in step 3
- guess and reveal markers
- distance lines or tooltips

The map readiness guard and click handler lifecycle remain unchanged.

## Accessibility

The shared toggle uses buttons with `aria-pressed`, keyboard activation, and
existing focus-visible styles. Its accessible group label is "Map borders".
The option labels remain text rather than relying on icons or color.

## Testing

- Storage helpers default invalid or missing values to borders on and persist
  valid changes.
- The preference hook restores stored state, persists changes, and respects
  `persist={false}`.
- `GameShell` renders the header toggle and passes `showBorders` to maps.
- `MapView` removes and re-adds the national-border layer without recreating
  the Leaflet map.
- The existing first-live-click regression continues to pass with borders
  both visible and hidden.
- TypeScript checking and the production build pass.
