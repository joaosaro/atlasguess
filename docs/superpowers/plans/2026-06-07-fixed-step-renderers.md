# Fixed Step Renderers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the renderer selector so Country always uses Leaflet and Place It always uses the 3D globe.

**Architecture:** `GameScreen` derives renderer choice from the active game step instead of preference state. Country continues submitting `viewMode: "map"` for server compatibility, while Place It keeps its existing submission contract and swaps only its client renderer. Preference consent remains available for locale persistence.

**Tech Stack:** React 19, TypeScript, TanStack Start, Vitest, Testing Library, Leaflet, react-globe.gl, pure CSS.

---

## File Structure

- Modify `src/features/game/components/GameShell.test.tsx`: add fixed-renderer, consent, and submission-wiring regressions.
- Modify `src/features/game/components/GameScreen.tsx`: remove preference-driven renderer state and assign renderers per step.
- Modify `src/features/game/components/GamePrompt.tsx`: make Country instructions map-specific.
- Modify `src/features/game/components/InteractionViewport.tsx`: make the default Country instruction map-specific.
- Modify `src/features/game/components/CapitalPlacementCard.tsx`: make Place It instructions globe-specific.
- Modify `src/features/game/components/PreferenceConsentPrompt.tsx`: describe locale preference storage instead of view-mode storage.
- Delete `src/features/game/components/ViewToggle.tsx`: remove the obsolete control.
- Delete `src/features/game/hooks/useViewPreference.ts`: remove obsolete renderer preference state.
- Delete `src/features/game/hooks/useViewPreference.test.tsx`: remove tests for deleted behavior.
- Create `src/features/game/lib/localStorage.test.ts`: cover removal of the active view-mode storage key.
- Modify `src/features/game/lib/localStorage.ts`: remove view-mode storage APIs and cleanup behavior.
- Modify `src/routes/index.tsx`, `src/routes/about.tsx`, `src/routes/privacy.tsx`, and `src/components/LegalPageLayout.tsx`: remove public claims that renderer choice is a preference.
- Modify `README.md`, `docs/current-architecture.md`, and `docs/release-readiness.md`: align technical documentation with fixed step renderers.
- Modify locale catalogs under `src/locales/`: add translations for the new active renderer-specific copy.
- Modify `vitest.config.ts`: exclude ignored linked-worktree directories from root test discovery.

### Task 1: Lock Renderer Behavior With Failing Tests

**Files:**

- Modify: `src/features/game/components/GameShell.test.tsx`

- [ ] **Step 1: Replace the view-preference mock with consent and renderer-loader mocks**

Use hoisted state so each test can control consent and inspect preload calls:

```tsx
const mockConsent = vi.hoisted(() => ({
  needsPreferenceConsent: false,
  setCategoryConsent: vi.fn(),
}))

const mockRendererLoaders = vi.hoisted(() => ({
  loadLeafletModule: vi.fn(() => Promise.resolve()),
  loadGlobeModule: vi.fn(() => Promise.resolve()),
}))

vi.mock('../hooks/useConsentPreferences', () => ({
  useConsentPreferences: () => mockConsent,
}))

vi.mock('../lib/rendererModules', () => mockRendererLoaders)
```

Remove the `ViewMode` type import and the `useViewPreference` mock. Reset the new mocks in `beforeEach`.

- [ ] **Step 2: Add a failing Country renderer and submission-contract test**

```tsx
it('uses the map for Country without exposing a renderer toggle', () => {
  render(<GameShell />)

  expect(screen.getByText('Map view')).toBeTruthy()
  expect(screen.queryByText('Globe view')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Globe' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Map' })).toBeNull()
  expect(mockUseDailySession).toHaveBeenCalledWith(
    expect.objectContaining({ viewMode: 'map' }),
  )
})
```

- [ ] **Step 3: Add a failing Place It globe test**

Set the main round to revealed, Capital to answered, and Place It to available.
Render, select the `3. Place It` tab, then assert:

```tsx
expect(screen.getByText('Globe view')).toBeTruthy()
expect(screen.queryByText('Map view')).toBeNull()
expect(screen.getByLabelText('Capital placement globe')).toBeTruthy()
```

The mocked `GlobeView` should accept props and render inside the real
`InteractionViewport`; the accessible label assertion verifies that both the
renderer and viewport mode changed.

- [ ] **Step 4: Add a failing consent-wiring test**

```tsx
it('keeps preference consent for remembered locale settings', () => {
  mockConsent.needsPreferenceConsent = true

  render(<GameShell />)

  fireEvent.click(
    screen.getByRole('button', { name: 'Yes, remember preferences' }),
  )

  expect(mockConsent.setCategoryConsent).toHaveBeenCalledWith(
    'preferences',
    true,
  )
})
```

- [ ] **Step 5: Run the focused tests and verify RED**

Run:

```bash
npm test -- src/features/game/components/GameShell.test.tsx
```

Expected: FAIL because the renderer toggle still exists, Place It still uses
`MapView`, and `GameScreen` still reads consent through `useViewPreference`.

### Task 2: Implement Fixed Step Renderers

**Files:**

- Modify: `src/features/game/components/GameScreen.tsx`
- Delete: `src/features/game/components/ViewToggle.tsx`
- Delete: `src/features/game/hooks/useViewPreference.ts`
- Delete: `src/features/game/hooks/useViewPreference.test.tsx`
- Test: `src/features/game/components/GameShell.test.tsx`
- Test: `src/features/game/components/MapView.test.tsx`

- [ ] **Step 1: Replace view preference state with direct consent state**

In `GameScreen`, import `useConsentPreferences`, remove `useViewPreference` and
`ViewToggle`, then use:

```tsx
const { needsPreferenceConsent, setCategoryConsent } = useConsentPreferences({
  persist,
})
```

Wire the prompt with:

```tsx
<PreferenceConsentPrompt
  onAccept={() => setCategoryConsent('preferences', true)}
  onDecline={() => setCategoryConsent('preferences', false)}
/>
```

- [ ] **Step 2: Keep Country submission analytics fixed to map**

Pass the constant renderer into the session hook:

```tsx
const dailySession = useDailySession({
  clientUserId,
  viewMode: 'map',
  persist,
  overrideIso2,
  resetNonce,
})
```

Destructure the existing session fields from `dailySession` as before. Do not
change server validation, `submitGuess`, or the database schema.

- [ ] **Step 3: Replace preference-based preloading**

Keep the existing idle callback structure, but always preload Leaflet:

```tsx
useEffect(() => {
  if (typeof window === 'undefined') {
    return
  }

  const preloadMap = () => {
    void loadLeafletModule()
  }

  if (typeof window.requestIdleCallback === 'function') {
    const idleId = window.requestIdleCallback(preloadMap, { timeout: 800 })
    return () => window.cancelIdleCallback(idleId)
  }

  const timeoutId = globalThis.setTimeout(preloadMap, 250)
  return () => globalThis.clearTimeout(timeoutId)
}, [])
```

Preload the globe once Place It is reachable:

```tsx
const canLoadCapitalPlacementGlobe =
  getStepStatus(session, 'capital-place') !== 'locked'

useEffect(() => {
  if (canLoadCapitalPlacementGlobe) {
    void loadGlobeModule()
  }
}, [canLoadCapitalPlacementGlobe])
```

- [ ] **Step 4: Assign renderers in JSX**

Remove `ViewToggle` from the header. Country becomes:

```tsx
<InteractionViewport mode="map" ...>
  <RendererSwitcher viewMode="map" ... />
</InteractionViewport>
```

Place It becomes:

```tsx
<InteractionViewport
  mode="globe"
  ariaLabel="Capital placement globe"
  surfaceLabelOverride="Capital globe"
  ...
>
  <RendererSwitcher viewMode="globe" ... />
</InteractionViewport>
```

Keep the existing selection, reveal point, distance, geometry, disabled state,
and callbacks unchanged.

- [ ] **Step 5: Delete obsolete preference modules**

Delete:

```text
src/features/game/components/ViewToggle.tsx
src/features/game/hooks/useViewPreference.ts
src/features/game/hooks/useViewPreference.test.tsx
```

- [ ] **Step 6: Run renderer tests and verify GREEN**

Run:

```bash
npm test -- src/features/game/components/GameShell.test.tsx src/features/game/components/MapView.test.tsx
```

Expected: both suites PASS, including the existing delayed-Leaflet first-click
regression.

### Task 3: Remove View-Mode Storage And Update Active Copy

**Files:**

- Create: `src/features/game/lib/localStorage.test.ts`
- Modify: `src/features/game/lib/localStorage.ts`
- Modify: `src/features/game/components/GamePrompt.tsx`
- Modify: `src/features/game/components/InteractionViewport.tsx`
- Modify: `src/features/game/components/CapitalPlacementCard.tsx`
- Modify: `src/features/game/components/PreferenceConsentPrompt.tsx`
- Modify: `src/routes/index.tsx`
- Modify: `src/routes/about.tsx`
- Modify: `src/routes/privacy.tsx`
- Modify: `src/components/LegalPageLayout.tsx`
- Modify: `src/locales/en.ts`
- Modify: `src/locales/pt.ts`
- Modify: `src/locales/fr.ts`
- Modify: `src/locales/es.ts`
- Modify: `src/locales/cs.ts`
- Modify: `src/locales/pl.ts`
- Modify: `src/locales/da.ts`

- [ ] **Step 1: Add a failing storage-key regression**

Create:

```ts
import { clearStoredGameState, STORAGE_KEYS } from './localStorage'

describe('renderer preference storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('does not expose or migrate the retired view-mode key', () => {
    window.localStorage.setItem('atlasguess:viewMode', 'globe')
    window.localStorage.setItem(STORAGE_KEYS.clientUserId, 'client-id')

    expect(STORAGE_KEYS).not.toHaveProperty('viewMode')

    clearStoredGameState()

    expect(window.localStorage.getItem(STORAGE_KEYS.clientUserId)).toBeNull()
    expect(window.localStorage.getItem('atlasguess:viewMode')).toBe('globe')
  })
})
```

- [ ] **Step 2: Run the storage test and verify RED**

Run:

```bash
npm test -- src/features/game/lib/localStorage.test.ts
```

Expected: FAIL because `STORAGE_KEYS.viewMode` still exists and
`clearStoredGameState` removes the legacy key.

- [ ] **Step 3: Remove active view-mode storage**

In `localStorage.ts`:

- remove `ViewMode` from the type import
- remove `viewMode` from `STORAGE_KEYS`
- remove `getStoredViewMode`, `setStoredViewMode`, and `clearStoredViewMode`
- stop removing `atlasguess:viewMode` in `clearStoredGameState`

Do not delete or migrate the legacy browser key.

- [ ] **Step 4: Make active game copy renderer-specific**

Use these English source strings:

```text
Country: Place one pin on the map, then lock in your only guess for today.
Place It: Use the globe to place one point for the capital.
Consent: AtlasGuess can remember optional settings like language on this device. Core gameplay storage stays separate and still works either way.
```

Apply the Country string in `GamePrompt` and the default status in
`InteractionViewport`. Apply the Place It string in `CapitalPlacementCard`.
Apply the consent string in `PreferenceConsentPrompt`.

Add corresponding entries to every locale catalog. Remove the replaced active
keys only when they are no longer referenced.

- [ ] **Step 5: Update product and legal copy**

Make these statements accurate:

- home metadata: `Find the daily country on the map, then tackle the capital bonus round.`
- About intro: one daily challenge with map and globe steps, not two selectable views
- Privacy: remove the `atlasguess:viewMode` list item and describe optional
  remembered language instead of saved view mode
- Legal layout: describe stable client storage and optional language preference,
  not view preferences

- [ ] **Step 6: Run focused copy and storage tests**

Run:

```bash
npm test -- src/features/game/lib/localStorage.test.ts src/features/game/components/GameShell.test.tsx src/features/game/components/CapitalPlacementCard.test.tsx
```

Expected: PASS.

### Task 4: Align Technical Documentation And Verify The Whole Change

**Files:**

- Modify: `README.md`
- Modify: `docs/current-architecture.md`
- Modify: `docs/release-readiness.md`
- Modify: `vitest.config.ts`

- [ ] **Step 1: Exclude linked worktrees from root test discovery**

Add the ignored worktree directory to Vitest's exclusions while preserving
Vitest's defaults:

```ts
import { configDefaults, defineConfig } from 'vitest/config'

test: {
  exclude: [...configDefaults.exclude, '.worktrees/**'],
  // existing test settings
}
```

- [ ] **Step 2: Update technical documentation**

Document these current invariants:

```text
Country uses Leaflet and submits viewMode="map".
Place It uses react-globe.gl.
There is no renderer preference or renderer localStorage key.
Renderer switching is driven by the game step.
Leaflet readiness must guard the first live click.
```

Remove release checks for a player-controlled Globe/Map toggle and replace them
with checks that Country and Place It use their assigned renderers.

- [ ] **Step 3: Scan for stale active references**

Run:

```bash
rg -n -i "atlasguess:viewMode|saved view mode|view preference|two map views|globe or map|view switching between" src README.md docs/current-architecture.md docs/release-readiness.md
```

Expected: no active code, product copy, or current documentation matches.
Legacy strings may remain only in locale catalogs if required for historical
translation compatibility; remove them when unreferenced.

- [ ] **Step 4: Run formatting and static checks**

Run:

```bash
npm run format
npm run typecheck
npm run lint
```

Expected: all commands exit 0.

- [ ] **Step 5: Run the complete test suite**

Run:

```bash
npm test
```

Expected: all Vitest suites pass with 0 failures.

- [ ] **Step 6: Run the production build**

Run:

```bash
npm run build
```

Expected: Vite production build exits 0.

- [ ] **Step 7: Review the final diff**

Run:

```bash
git diff --check
git status --short
git diff --stat
```

Expected: no whitespace errors, only the planned renderer, storage, copy,
locale, test, and documentation files changed, and the unrelated
`.superpowers/` directory remains untouched.
