# Stateless Local Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove Supabase and all retained identifiers/analytics while restoring the complete current-day AtlasGuess session from validated browser-local storage.

**Architecture:** Keep deterministic challenge generation and scoring in stateless TanStack Start server functions. Store a versioned snapshot of stable `DailySessionState` in one localStorage document, reconcile it against the deterministic challenge on bootstrap, and let the existing reducer control progression.

**Tech Stack:** TanStack Start, React 19, TypeScript, Vitest, localStorage, Leaflet, react-globe.gl, pure CSS.

---

## File Structure

- Create `src/features/game/lib/localDailySession.ts`: serialize, validate, load, save, clear, and migrate the versioned daily session.
- Create `src/features/game/lib/localDailySession.test.ts`: storage schema, rollover, target consistency, impossible-state, and legacy cleanup coverage.
- Modify `src/features/game/types.ts`: make the bootstrap payload deterministic-only and add the stored-session envelope type.
- Modify `src/features/game/lib/dailySessionReducer.ts`: bootstrap from deterministic content plus an optional validated local state.
- Modify `src/features/game/hooks/useDailySession.ts`: remove identity/database reconciliation and persist every stable transition locally.
- Modify `src/features/game/hooks/useDailySession.test.tsx`: prove draft/result restore and pending-main recovery.
- Modify server evaluator modules and tests under `src/features/game/server/`: remove persistence, identity, ordering preconditions, and rate-limit state.
- Modify `src/features/game/server/functions.ts`: expose only stateless bootstrap/evaluation contracts.
- Modify `src/features/game/components/GameScreen.tsx`, `GameShell.tsx`, `RequiredStorageNotice.tsx`, and preference hooks: remove identifier and consent plumbing while retaining automatic local preferences.
- Delete obsolete Supabase, persistence, identity, consent, geo analytics, and migration files.
- Modify `README.md`, privacy/about/legal pages, and architecture/release docs to match browser-local behavior.

### Task 1: Versioned Local Session Store

**Files:**
- Create: `src/features/game/lib/localDailySession.ts`
- Create: `src/features/game/lib/localDailySession.test.ts`
- Modify: `src/features/game/lib/localStorage.ts`
- Modify: `src/features/game/types.ts`

- [ ] **Step 1: Write failing storage tests**

Cover a valid current-day session round trip, wrong-day rejection, target mismatch
rejection, malformed/impossible-state rejection, storage failure, and idempotent
removal of `atlasguess:clientUserId`, `atlasguess:dailyGuess`,
`atlasguess:bonusDrafts`, and `atlasguess:consentPreferences` while preserving
view mode and locale.

- [ ] **Step 2: Verify the tests fail**

Run:

```bash
npx vitest run src/features/game/lib/localDailySession.test.ts
```

Expected: FAIL because `localDailySession.ts` and its API do not exist.

- [ ] **Step 3: Implement the storage adapter**

Expose:

```ts
export const DAILY_SESSION_STORAGE_KEY = 'atlasguess:dailySession:v2'
export function getStoredDailySession(
  dayKey: string,
  targetCountryIso2: string,
): DailySessionState | null
export function setStoredDailySession(state: DailySessionState): boolean
export function clearStoredDailySession(): void
export function clearLegacyStorageKeys(): void
```

Store `{ version: 2, state }`. Validate coordinates, geometry, statuses,
terminal result fields, option arrays, progression invariants, current
`dayKey`, and target ISO2 before returning state.

- [ ] **Step 4: Verify storage tests pass**

Run:

```bash
npx vitest run src/features/game/lib/localDailySession.test.ts
```

Expected: PASS.

### Task 2: Deterministic Bootstrap And Restore

**Files:**
- Modify: `src/features/game/server/getDailySession.ts`
- Modify: `src/features/game/server/getDailySession.test.ts`
- Modify: `src/features/game/lib/dailySessionReducer.ts`
- Modify: `src/features/game/lib/dailySessionReducer.test.ts`

- [ ] **Step 1: Replace persistence-based tests with failing deterministic tests**

Assert `getDailySession(dayKey, overrideIso2)` always returns challenge,
capital options, and flag options without player state. Assert reducer bootstrap
uses validated local progress only when the `dayKey` and target match, while
refreshing deterministic option arrays from the server payload.

- [ ] **Step 2: Verify focused tests fail**

Run:

```bash
npx vitest run src/features/game/server/getDailySession.test.ts src/features/game/lib/dailySessionReducer.test.ts
```

Expected: FAIL because bootstrap still reads persistence and the reducer lacks a
local-session input.

- [ ] **Step 3: Implement deterministic bootstrap**

Change `DailySessionPayload` to contain:

```ts
{
  dayKey,
  challenge: { targetCountryIso2, targetCountryName },
  bonusRounds: {
    capitalGuess: { options: string[] },
    flag: { options: string[] },
  },
}
```

Update `BOOTSTRAP_SESSION` to accept `storedSession?: DailySessionState | null`.
Use stored progression/results when valid, replace challenge/options from the
payload, normalize transient bonus `submitting` states back to retryable draft
states, and preserve `mainRound.status === 'submitting'` for pending recovery.

- [ ] **Step 4: Verify focused tests pass**

Run the focused command from Step 2 and expect PASS.

### Task 3: Stateless Evaluation Functions

**Files:**
- Modify: `src/features/game/server/inputValidation.ts`
- Modify: `src/features/game/server/submitGuess.ts`
- Modify: `src/features/game/server/submitCapitalGuess.ts`
- Modify: `src/features/game/server/skipCapitalGuess.ts`
- Modify: `src/features/game/server/submitCapitalPlacement.ts`
- Modify: `src/features/game/server/skipCapitalPlacement.ts`
- Modify: `src/features/game/server/submitFlag.ts`
- Modify: `src/features/game/server/skipFlag.ts`
- Modify: corresponding `*.test.ts` files
- Delete: persistence/restore/rate-limit tests that no longer represent product behavior

- [ ] **Step 1: Write failing stateless evaluator tests**

Remove `clientUserId` from inputs. Assert repeated identical requests return
identical results, bonus evaluation succeeds without server-side prior-step
records, skips return canonical reveal data, and invalid options are rejected.

- [ ] **Step 2: Verify evaluator tests fail**

Run:

```bash
npx vitest run src/features/game/server/submitGuess.test.ts src/features/game/server/submitCapitalGuess.test.ts src/features/game/server/submitCapitalPlacement.test.ts src/features/game/server/submitFlag.test.ts src/features/game/server/skipCapitalGuess.test.ts src/features/game/server/skipCapitalPlacement.test.ts
```

Expected: FAIL because inputs and implementations still require identity and
persistence.

- [ ] **Step 3: Implement pure evaluators**

Each evaluator validates only `dayKey`, answer/coordinates, view mode, and
development override; resolves deterministic challenge/reference data; computes
and returns a result; and performs no read, write, rate-limit, or prior-step
lookup.

- [ ] **Step 4: Verify evaluator tests pass**

Run the focused command from Step 2 plus `src/features/game/server/flagOptionsCatalog.test.ts`.
Expected: PASS.

### Task 4: Client Orchestration And Complete Restore

**Files:**
- Modify: `src/features/game/hooks/useDailySession.ts`
- Modify: `src/features/game/hooks/useDailySession.test.tsx`
- Modify: `src/features/game/server/functions.ts`
- Modify: `src/features/game/components/GameScreen.tsx`

- [ ] **Step 1: Write failing hook tests**

Prove:

- bootstrap restores a completed main round and bonus draft from v2 storage
- capital placement success unlocks flag without a second bootstrap request
- every terminal bonus result survives remount
- pending main state retries the exact stored point
- failed evaluation returns the step to retryable state and persists it

- [ ] **Step 2: Verify hook tests fail**

Run:

```bash
npx vitest run src/features/game/hooks/useDailySession.test.tsx
```

Expected: FAIL because the hook still reconciles database state by client ID.

- [ ] **Step 3: Implement local reducer persistence**

Remove `clientUserId` from the hook and all server payloads. Bootstrap
deterministic content, load local progress, dispatch `BOOTSTRAP_SESSION`, retry
a pending main point, and persist stable reducer transitions. Keep `persist`
only for the `/teste` route and tests.

- [ ] **Step 4: Verify hook and UI tests pass**

Run:

```bash
npx vitest run src/features/game/hooks/useDailySession.test.tsx src/features/game/components/GameShell.test.tsx
```

Expected: PASS.

### Task 5: Remove Identity, Consent, Supabase, And Analytics

**Files:**
- Modify: `src/features/game/hooks/useViewPreference.ts`
- Modify: `src/features/game/hooks/useViewPreference.test.tsx`
- Modify: `src/features/game/hooks/useLocalePreference.test.tsx`
- Modify: `src/features/game/hooks/useDevCountryOverride.ts`
- Modify: `src/features/game/components/GameShell.tsx`
- Modify: `src/features/game/components/RequiredStorageNotice.tsx`
- Delete: `src/features/game/hooks/useClientUserId.ts`
- Delete: `src/features/game/hooks/useConsentPreferences.ts`
- Delete: `src/features/game/components/PreferenceConsentPrompt.tsx`
- Delete: `src/features/game/server/guessPersistence.ts`
- Delete: `src/features/game/server/bonusRoundPersistence.ts`
- Delete: `src/features/game/server/getGuessStatus.ts`
- Delete: `src/features/game/server/submitRateLimit.ts`
- Delete: `src/server/supabase/`
- Delete: `src/server/geo/ipCountry.ts`
- Delete: `src/server/geo/ipCountry.test.ts`
- Delete: `supabase/`

- [ ] **Step 1: Write failing preference and shell tests**

Assert view mode and locale persist automatically without a consent record or
prompt, and storage-required copy describes browser-local progress rather than
a stable identifier.

- [ ] **Step 2: Verify focused tests fail**

Run:

```bash
npx vitest run src/features/game/hooks/useViewPreference.test.tsx src/features/game/hooks/useLocalePreference.test.tsx src/features/game/components/GameShell.test.tsx
```

Expected: FAIL because consent gating still controls preference persistence.

- [ ] **Step 3: Remove obsolete infrastructure**

Simplify preference hooks, update dev reset to clear only the daily session and
development override, delete obsolete files, and remove all imports/references.

- [ ] **Step 4: Verify no obsolete references remain**

Run:

```bash
rg -n "supabase|clientUserId|client_user_id|ipCountry|ip_country|consentPreferences|PreferenceConsentPrompt|submitRateLimit" src package.json README.md
```

Expected: no runtime/code matches.

### Task 6: Documentation And Public Copy

**Files:**
- Modify: `README.md`
- Modify: `src/routes/privacy.tsx`
- Modify: `src/routes/about.tsx`
- Modify: `src/routes/legal.tsx`
- Modify: `src/routes/terms.tsx`
- Modify: `docs/current-architecture.md`
- Modify: `docs/release-readiness.md`

- [ ] **Step 1: Update runtime and privacy claims**

Document browser-only current-day progress/preferences, transient stateless
evaluation, device-local enforcement, replay after storage clearing/device
change, and removal of Supabase environment/migration steps.

- [ ] **Step 2: Verify stale claims are absent**

Run:

```bash
rg -n "Supabase|service role|client_user_id|ip_country|country-level analytics|database constraint|consent prompt" README.md src/routes docs/current-architecture.md docs/release-readiness.md
```

Expected: no active-runtime claims that contradict the new architecture.

### Task 7: Full Verification

**Files:**
- Verify all changed files.

- [ ] **Step 1: Preserve the Leaflet first-click regression**

Run:

```bash
npx vitest run src/features/game/components/MapView.test.tsx
```

Expected: PASS with the readiness guard and first-live-click assertion.

- [ ] **Step 2: Run complete automated verification**

Run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run format
```

Expected: all commands exit 0.

- [ ] **Step 3: Verify runtime flow in the browser**

Start the development server and verify: first map click registers, main result
survives refresh, each bonus result survives refresh, completion survives
refresh, no preference consent prompt appears, and browser network traffic
contains no stable player identifier.

- [ ] **Step 4: Review the final diff against the approved spec**

Confirm no server persistence, identity, analytics, historical sessions, or
client-bundled geometry was introduced.
