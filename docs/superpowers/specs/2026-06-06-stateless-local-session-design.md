# AtlasGuess Stateless Local Session Design

Date: 2026-06-06
Status: Approved

## Summary

AtlasGuess will remove Supabase and all server-side persistence. The game will
retain a stateless server layer for deterministic challenge generation and
answer evaluation, while storing the current local-day session and user
preferences only in the player's browser.

This change intentionally replaces database-backed enforcement with a
browser-local daily lock. Clearing browser storage, using private browsing, or
switching devices permits another attempt. AtlasGuess will not claim stronger
enforcement.

## Goals

- Remove the database and all stored gameplay or analytics data.
- Remove stable player identifiers and IP-country processing.
- Restore the complete current-day game on refresh using local browser storage.
- Keep country geometry and canonical answers out of the client bundle.
- Preserve deterministic daily challenges and bonus option ordering.
- Preserve the current game sequence and Leaflet interaction guarantees.
- Simplify privacy behavior and public documentation.

## Non-Goals

- Cross-device session restore.
- Strong prevention of replay or tampering.
- Historical session storage.
- Analytics, telemetry, or country-level usage reporting.
- Authentication or server-issued player identity.
- Moving country polygons or scoring logic into the browser.

## Architecture

### Stateless Server

TanStack Start server functions remain responsible for:

- resolving the deterministic challenge for a `dayKey`
- returning deterministic capital and flag options
- evaluating the main country guess
- evaluating a capital answer
- evaluating capital placement
- evaluating a flag answer

Each request is validated and evaluated only from its payload and bundled
reference data. Server functions do not read or write player state.

Country polygons, capital records, and canonical answers remain in server-only
modules. The client receives only the data needed to render the current step
and its evaluated result.

### Client Session

The client owns daily step progression. It restores a versioned session
document from `localStorage`, requests deterministic challenge data, and
continues from the stored state.

The session reducer remains the gameplay state machine. Persistence becomes a
single adapter around the reducer state instead of separate main-round,
bonus-draft, and database reconciliation paths.

### Removed Infrastructure

Remove:

- Supabase request helpers and environment variables
- guess and bonus-round database persistence modules
- Supabase migrations and deployment instructions
- database duplicate handling and database restore logic
- `client_user_id` generation and validation
- Vercel `ip_country` extraction and storage
- analytics consent state and consent prompt
- process-memory persistence and identity-based rate limiting

Payload validation remains. No identifier will be added to replace
`client_user_id`.

## Server Function Contracts

### Daily Session Bootstrap

Bootstrap returns deterministic content rather than stored progress:

- `dayKey`
- target country identity
- capital challenge availability and deterministic options
- flag challenge deterministic options

The client combines this content with locally restored progress. Bonus options
are returned during bootstrap and remain hidden by the client until their
steps unlock. This keeps bootstrap deterministic and avoids adding more
round-trip states to the existing progression flow.

### Main Country Evaluation

Input:

- `dayKey`
- latitude
- longitude
- view mode
- development-only country override when applicable

Output remains:

- inside/outside
- distance
- direction
- target point
- reveal geometry

### Bonus Evaluations

Capital answer input contains `dayKey` and the selected answer. Capital
placement contains `dayKey` and coordinates. Flag input contains `dayKey` and
the selected ISO2 code. Each endpoint independently resolves the daily target,
validates the offered answer set, and returns the evaluated result.

The server does not check whether prior steps were completed because it has no
player state. The browser state machine controls the normal UI sequence.

## Local Storage

### Keys

Keep:

- `atlasguess:dailySession:v2`
- `atlasguess:viewMode`
- `atlasguess:locale`
- development-only country override key outside production

Remove:

- `atlasguess:clientUserId`
- `atlasguess:dailyGuess`
- `atlasguess:bonusDrafts`
- `atlasguess:consentPreferences`

### Daily Session Document

The versioned document contains:

- schema version
- `dayKey`
- target country identity needed for consistency checks
- main country confirmed point and evaluated feedback
- capital-answer draft and terminal result
- capital-placement draft and terminal result
- flag draft and terminal result
- active or last meaningful step when needed for faithful restoration

It does not contain timestamps, identifiers, IP-derived data, or sessions from
other days.

### Validation And Rollover

The storage adapter validates the complete document before use. It rejects:

- malformed JSON
- unsupported schema versions
- invalid coordinates or result shapes
- a `dayKey` other than the current local `dayKey`
- a target identity inconsistent with the deterministic challenge
- impossible step combinations

At local-day rollover, the prior document is ignored and replaced when the new
session initializes. AtlasGuess retains no historical play.

### Write Semantics

Draft selections are written immediately so refresh restores in-progress work.

For evaluated actions:

1. Send the stateless evaluation request.
2. Keep the step locked while the request is pending.
3. On success, update reducer state and synchronously attempt to persist the
   resolved session before exposing the next step.
4. On failure, leave the step retryable and do not advance.

For the main country guess, persist the confirmed point with a pending marker
before the request. On reload, retry evaluation for that same point. This
preserves the single-click experience across an interrupted request without
requiring a server record.

If browser storage becomes unavailable during play, show a clear error and do
not claim that progress will survive refresh.

## Migration

When the new version initializes local storage:

1. Remove the four legacy keys listed above.
2. Do not attempt to convert legacy partial state into the new session format.
3. Initialize a fresh session for the current `dayKey`.
4. Leave view mode and locale preferences intact.

Cleanup is idempotent and does not require a migration marker. The deployment
may reset an in-progress game once because legacy partial state is not
converted. This avoids complex and unreliable reconciliation between legacy
local state and removed database records.

The `supabase/` directory and obsolete server modules will be deleted from the
repository. Production Supabase environment variables can then be removed from
Vercel.

## Privacy And Product Copy

AtlasGuess will state that:

- game progress and preferences are stored only in the browser
- gameplay submissions are processed transiently to return a result
- AtlasGuess does not retain submissions, stable identifiers, analytics, raw
  IP addresses, or IP-country metadata
- the daily lock applies only to the current browser storage
- clearing storage or changing devices resets local progress

The preference consent prompt is removed because remembered preferences and
game restore are automatic, local-only product behavior. Legal, privacy, about,
README, and release documentation must match the new runtime.

## Error Handling

- Challenge load failure keeps the interaction area locked and offers retry or
  reload messaging.
- Evaluation failure keeps the current action retryable.
- Invalid stored state is discarded without partially applying it.
- A pending main guess is retried with the exact stored point.
- A storage write failure is surfaced because refresh recovery cannot be
  guaranteed.
- Deterministic option generation prevents answer order from changing after
  reload.

## Testing

### Client Persistence

Cover:

- fresh current-day session
- each draft state
- pending main guess recovery
- each completed main and bonus state
- full completed-session restore
- malformed and unsupported stored documents
- impossible state combinations
- target mismatch
- local-day rollover
- idempotent legacy key cleanup
- retained view and locale preferences
- storage write failure

### Stateless Server

Cover:

- deterministic challenge and option generation
- main country evaluation without persistence
- each bonus evaluation without prior server state
- invalid payload and invalid option rejection
- repeated identical requests returning identical results
- absence of database and identifier dependencies

### Regression

Keep the reducer and UI progression tests. Preserve
`src/features/game/components/MapView.test.tsx` or equivalent regression
coverage, including the invariant that the map does not appear interactive
before Leaflet attaches its click handler.

Run formatting, linting, type checking, unit tests, and production build. After
the frontend changes, verify the complete flow in a browser, including refresh
at multiple steps.

## Acceptance Criteria

- No source or runtime dependency on Supabase remains.
- No gameplay or analytics record is stored server-side.
- No stable player identifier is generated or transmitted.
- No IP-country metadata is derived or retained.
- A refresh on the same browser restores the complete current-day session.
- A new local day starts a fresh session and retains no historical session.
- The entire daily game remains playable in the existing sequence.
- Country geometry and canonical scoring data remain outside the client bundle.
- Public documentation accurately describes browser-local storage and
  browser-local enforcement.
- Existing Leaflet first-click regression coverage passes.
