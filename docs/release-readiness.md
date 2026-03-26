# AtlasGuess Release Readiness

Last updated: 2026-03-26

## Per-Commit Quality Check

Run this list on every commit that touches gameplay, session state, persistence, or map/globe interaction.

- No action can leave the UI stuck in `submitting` after an error. Failed main-round or bonus-round submits must surface an error and return to a retryable state.
- Step progression remains valid: `daily-round -> capital-guess -> capital-place -> flag`, with no premature unlocks and no skipped lock states.
- Resolved bonus rounds stay resolved after reload. Existing terminal records must restore without being overwritten.
- `dayKey` behavior remains local-time based and stable around midnight. Any change to day logic must keep rollover tests passing.
- View switching between `Globe` and `Map` must preserve the current session state and selected point where applicable.
- Local storage regressions are checked: `client_user_id`, daily guess restore, bonus drafts, and view preference still read/write only when expected.
- Map interaction still respects the first-click guardrail. If map flow changes, keep [`MapView.test.tsx`](/Users/joaosaro/git/atlasguess/src/features/game/components/MapView.test.tsx) passing or replace it with equivalent regression coverage.
- Flag challenge behavior is still stable: submit is disabled without a selection, resolved state remains visible, and submit/skip never leaves step 4 pending.
- Any server mutation change keeps input validation, one-result-per-round semantics, and existing restore behavior intact.
- Before pushing, run the smallest relevant automated tests for the touched flow. If state machine, daily session, or map interaction changed, add or update regression coverage in the same commit.

## Manual Smoke Tests

1. Load the home route with an empty `localStorage`.
   Expected: the daily question loads, the default view renders, and the confirm action stays disabled until a pin is placed.

2. Place a pin in `Map` mode and verify the action dock enables `Lock my guess`.
   Expected: the pin appears, the summary panel shows the placed coordinates, and the reset action clears the pin.

3. Switch to `Globe` mode before confirming.
   Expected: the globe loads, view switching preserves the selected pin state, and the action dock remains enabled.

4. Confirm a guess in either mode.
   Expected: the round locks, feedback appears in the summary panel, and the viewport no longer accepts input.

5. Reload after the guess is confirmed.
   Expected: the same day restores as locked with the same feedback and placed pin.

6. Force a temporary failure in daily challenge loading or guess submission.
   Expected: the UI shows a stable loading or unavailable state rather than blank or broken content.

7. Complete step 3 and enter the flag challenge, then force a failed submit or skip.
   Expected: step 4 shows an error but remains interactive, preserving the selected flag when applicable instead of staying stuck on `Submitting...`.

## Deploy Checklist

- Apply all SQL migrations in `supabase/migrations/`.
- Confirm the `guesses_one_per_day` unique constraint exists on `public.guesses(day_key, client_user_id)`.
- Confirm the direction check constraint allows `On target`.
- Set `SUPABASE_URL`.
- Set either `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY`.
- If using curated/pre-randomized days, update `data/daily-country-schedule.json` with upcoming `dayKey -> ISO2` entries.
- Ensure the schedule keeps a future window at least as long as the country catalog size.
- Keep Supabase service credentials server-only.
- Verify Vercel deployment exposes geolocation headers so `ip_country` can be derived server-side.
- Verify `/privacy`, `/terms`, and `/legal` render in production.
- Verify the footer exposes links to the legal routes from the main game shell.
- Verify the published legal pages match the current localStorage keys and server-side data flow.
- Verify public operator contact details are correct before launch.
- Verify map and data attribution text remains visible and accurate.
- Never share preview `_vercel_jwt` cookies; rotate access if a token is exposed.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run test`.

## Release Notes

- The browser remains client-authoritative for whether it has already guessed today.
- Supabase persistence is still expected to succeed in production for analytics and recovery.
- The daily round rolls over at local midnight in the player’s local time zone.
