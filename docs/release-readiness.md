# AtlasGuess Release Readiness

Last updated: 2026-06-07

## Per-Commit Checks

- Failed evaluations return the current step to a retryable state.
- Progression remains `daily-round -> capital-guess -> capital-place -> flag`.
- Drafts and completed results restore from `atlasguess:dailySession:v2`.
- Previous-day and malformed sessions are ignored.
- Country uses Leaflet and Place It uses the globe, with no renderer selector.
- The map does not appear interactive before Leaflet attaches its click handler.
- The first click after map readiness registers exactly once.
- Server mutations validate payloads and retain no player state.
- No stable player identifier, IP-country processing, analytics, or database
  integration is introduced.

## Manual Smoke Tests

1. Load `/` with empty browser storage.
   Expected: the challenge loads and confirm remains disabled until a pin is
   placed.
2. Place the first pin immediately after the map loading guard clears.
   Expected: the first click registers.
3. Confirm the main guess and reload.
   Expected: feedback, reveal geometry, and the locked result restore.
4. Complete or skip Capital, then open Place It.
   Expected: the 3D globe loads and no renderer selector appears.
5. Create and reload each bonus draft.
   Expected: the current draft and step restore.
6. Complete each bonus round and reload.
   Expected: terminal results and the next unlocked step restore.
7. Simulate an interrupted pending main request and reload.
   Expected: the exact stored point is evaluated once and resolved.
8. Change the stored day or simulate local midnight.
   Expected: a fresh daily session starts.
9. Disable localStorage.
   Expected: the storage-required notice appears.
10. Inspect evaluation requests.
    Expected: no stable player identifier is sent.

## Deploy Checklist

- Select Node.js 24 in the deployment environment.
- Do not configure Supabase or database environment variables.
- Update `data/daily-country-schedule.json` when curating future targets.
- Keep a schedule window at least as long as the country catalog size.
- Verify `/privacy`, `/terms`, `/legal`, and `/about` render in production.
- Verify map and data attribution remains visible and accurate.
- Verify public operator contact details.
- Run `npm test`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Run `npm run format`.

## Release Notes

- Progress is stored only in the current browser.
- Gameplay requests are evaluated transiently with no AtlasGuess database.
- The daily lock is device-local and can be reset by clearing storage.
- The daily session rolls over at local midnight.
