# Capital Placement Country Focus

## Goal

When the player enters step 3, "Place It", the map should zoom to the daily
target country and highlight its boundary. This gives the player the intended
country context while preserving the challenge of placing the capital.

## Scope

- Apply country focus only to the capital placement step.
- Keep the daily country-guess map at its current world view.
- Keep existing guess selection, submission, reveal, and first-click readiness
  behavior unchanged.
- Reuse the target geometry already stored in the revealed daily feedback.

## Component Design

`MapView` will accept an optional `focusGeometry` prop. `GameScreen` will pass
`feedback.targetGeometry` for the capital placement step and `null` for the
daily country step.

`useLeafletMap` will:

1. Wait until Leaflet is mounted and its click handler is registered.
2. Render `focusGeometry` with the existing gold country highlight styling.
3. Fit the map to the geometry bounds with padding and a conservative maximum
   zoom.
4. Run the initial focus once per mounted map and focus geometry.

The existing `revealGeometry` behavior remains responsible for post-guess
feedback. Focus geometry is a distinct input because it is visible before the
capital placement guess and must not imply that the round is resolved.

## Interaction And Accessibility

The loading guard remains visible until Leaflet is ready. The highlighted map
must not appear interactive before the click handler is attached. After the
loading state clears, the first click must place the capital guess.

The highlight is supplementary visual context; the step prompt already names
the target country, so no new color-only instruction is introduced.

## Error Handling

If target geometry is unavailable, step 3 falls back to the current world map
without blocking placement. Invalid or empty geometry bounds are ignored.

## Testing

- Extend `MapView.test.tsx` to prove focus geometry creates a highlighted layer
  and fits its bounds after map readiness.
- Preserve the existing regression proving the first live click calls
  `onGuess` exactly once.
- Extend `GameShell.test.tsx` or equivalent component coverage to prove only
  the capital placement step passes target geometry as focus geometry.
- Run focused map and game component tests, TypeScript checking, and the
  production build.
