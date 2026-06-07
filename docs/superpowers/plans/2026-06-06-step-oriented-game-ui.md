# Step-Oriented Game UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the scroll-assisted game flow with a centered, accessible four-step interface that renders one active step and advances through bottom CTAs.

**Architecture:** Keep the existing daily session reducer and server persistence unchanged. `DailyStepNav` derives reachability from session status, while `GameScreen` owns local presentation state and renders one tabpanel at a time. Existing challenge cards retain their submit/skip behavior and receive normalized progression CTA labels.

**Tech Stack:** React 19, TypeScript, Vitest, Testing Library, i18next, pure CSS, Leaflet.

---

### Task 1: Accessible Connected Stepper

**Files:**

- Modify: `src/features/game/components/DailyStepNav.tsx`
- Create: `src/features/game/components/DailyStepNav.test.tsx`

- [x] **Step 1: Write failing navigation tests**

Add tests that render a session with Country completed, Capital available, and later rounds locked. Verify:

```tsx
expect(screen.getByRole('tab', { name: /Country.*Done/ })).toBeEnabled()
expect(screen.getByRole('tab', { name: /Capital.*Current/ })).toBeEnabled()
expect(screen.getByRole('tab', { name: /Place It.*Locked/ })).toBeDisabled()
```

Also focus Country, press `ArrowRight`, and assert `onStepChange` receives
`capital-guess`. Press `End` and assert it selects the last reachable step,
not a locked step.

Assert the connected structure:

```tsx
expect(container.querySelectorAll('.step-nav-connector')).toHaveLength(3)
```

- [x] **Step 2: Run the focused test and verify RED**

Run:

```bash
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH \
  npm test -- src/features/game/components/DailyStepNav.test.tsx
```

Expected: FAIL because keyboard navigation and the connected stepper structure
do not exist.

- [x] **Step 3: Implement reachable keyboard navigation**

In `DailyStepNav.tsx`:

- give every tab a stable ID: `daily-step-tab-${step.id}`
- keep `aria-controls`, `aria-selected`, disabled state, and roving `tabIndex`
- add a connector element between adjacent steps
- handle `ArrowLeft`, `ArrowRight`, `Home`, and `End`
- filter navigation targets through `isStepReachable`
- focus the selected tab after calling `onStepChange`
- expose `getStepStatus` as before for `GameScreen`

- [x] **Step 4: Run the focused test and verify GREEN**

Run the Task 1 command and expect the new test file to pass.

### Task 2: Single Active Step And Bottom Progression

**Files:**

- Modify: `src/features/game/components/GameScreen.tsx`
- Modify: `src/features/game/components/GameShell.test.tsx`
- Modify: `src/features/game/components/CapitalGuessCard.test.tsx`
- Modify: `src/features/game/components/CapitalPlacementCard.test.tsx`
- Modify: `src/features/game/components/FlagChallengeCard.test.tsx`

- [x] **Step 1: Replace scroll-oriented expectations with failing step-flow tests**

Update `GameShell.test.tsx` to require:

```tsx
expect(screen.getByRole('tablist')).toBeTruthy()
expect(screen.getByRole('tab', { name: /Capital.*Locked/ })).toBeDisabled()
```

before the main guess.

After the main result unlocks Capital, assert Country remains selected and:

```tsx
fireEvent.click(screen.getByRole('button', { name: 'Continue to Capital' }))
expect(screen.getByRole('tab', { name: /Capital/ })).toHaveAttribute(
  'aria-selected',
  'true',
)
expect(scrollIntoView).not.toHaveBeenCalled()
```

Add equivalent Capital-to-Place-It and Place-It-to-Flag CTA assertions. Verify
the final `View results` CTA opens the recap, and selecting a completed tab
exits the recap. Verify only the active tabpanel content is present.

Update the three challenge-card tests to use:

- `Continue to Place It`
- `Continue to Flag`
- `View results`

- [x] **Step 2: Run focused flow tests and verify RED**

Run:

```bash
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH \
  npm test -- \
  src/features/game/components/GameShell.test.tsx \
  src/features/game/components/CapitalGuessCard.test.tsx \
  src/features/game/components/CapitalPlacementCard.test.tsx \
  src/features/game/components/FlagChallengeCard.test.tsx
```

Expected: FAIL on the always-visible stepper, new CTA labels, missing tabpanel
semantics, and remaining scroll behavior.

- [x] **Step 3: Refactor `GameScreen` into a single-step host**

Implement these changes:

- render `DailyStepNav` below the header for all game states
- remove `pendingScrollStep`, `pendingScrollTarget`, `focusStep`, and the
  `scrollIntoView` effect
- remove `renderNextStepReadyCue`, `suggestedStepLabel`, arrow labels, and
  map-locked jump actions
- add `selectStep(step)` that clears recap state and sets `activeStep`
- reconcile initial/restored state to Country, the next unfinished step, or
  Flag when all bonuses are terminal
- render `GamePrompt` only inside the Country tabpanel
- render only one `role="tabpanel"` with matching `aria-labelledby`
- Country renders the main viewport and `MainRoundSummary`
- Capital renders `CapitalGuessCard`
- Place It renders the placement viewport and `CapitalPlacementCard`
- Flag renders `FlagChallengeCard`
- wire resolved CTAs to `Continue to Capital`, `Continue to Place It`,
  `Continue to Flag`, and `View results`
- selecting a tab while recap is visible closes the recap

Keep `MapView`, `useLeafletMap`, and their readiness guard unchanged.

- [x] **Step 4: Run focused flow and map tests and verify GREEN**

Run the Task 2 command, then:

```bash
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH \
  npm test -- src/features/game/components/MapView.test.tsx
```

Expected: all focused tests pass, including first-click map readiness.

### Task 3: Centered Visual Treatment, Localization, And Verification

**Files:**

- Modify: `src/features/game/styles.css`
- Modify: `src/locales/en.ts`
- Modify: `src/locales/pt.ts`
- Modify: `src/locales/es.ts`
- Modify: `src/locales/fr.ts`
- Modify: `src/locales/pl.ts`
- Modify: `src/locales/cs.ts`
- Modify: `src/locales/da.ts`

- [x] **Step 1: Implement the centered connected stepper styles**

Update `styles.css` so:

- `.step-nav-card` spans the play width and centers its content
- `.step-nav-list` is a four-column horizontal grid with connectors
- step nodes are at least 44px touch targets
- active, done, skipped, current, and locked states are distinct
- locked steps are visibly muted
- mobile spacing and type shrink without wrapping into multiple rows
- `.daily-step-panel` and `.daily-step-content` provide a centered single-panel
  layout
- fixed bottom CTAs do not cover card content

- [x] **Step 2: Add progression copy to every locale**

Add keys for:

```ts
'Continue to Capital'
'Continue to Place It'
'Continue to Flag'
'View results'
```

Use these translations:

| Locale | Capital                    | Place It                 | Flag                    | Results            |
| ------ | -------------------------- | ------------------------ | ----------------------- | ------------------ |
| `en`   | Continue to Capital        | Continue to Place It     | Continue to Flag        | View results       |
| `pt`   | Continuar para Capital     | Continuar para Localizar | Continuar para Bandeira | Ver resultados     |
| `es`   | Continuar a Capital        | Continuar a Ubicar       | Continuar a Bandera     | Ver resultados     |
| `fr`   | Continuer vers Capitale    | Continuer vers Placement | Continuer vers Drapeau  | Voir les résultats |
| `pl`   | Przejdź do Stolicy         | Przejdź do Lokalizacji   | Przejdź do Flagi        | Zobacz wyniki      |
| `cs`   | Pokračovat na Hlavní město | Pokračovat na Umístění   | Pokračovat na Vlajku    | Zobrazit výsledky  |
| `da`   | Fortsæt til Hovedstad      | Fortsæt til Placering    | Fortsæt til Flag        | Se resultater      |

Remove no existing keys in this change.

- [x] **Step 3: Run formatting, type, lint, test, and build verification**

Run:

```bash
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH npm run format
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH npm run typecheck
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH npm run lint
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH npm test
PATH=/Users/joaosaro/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH npm run build
```

Expected: format check, typecheck, lint, all tests, and production build pass.

- [x] **Step 4: Verify the rendered UX in the browser**

Start the development server with Node 24, open `http://localhost:3000` in the
in-app browser, and verify:

- centered four-step navigation
- locked future steps
- one visible active panel
- bottom progression CTA after a resolved step
- no console errors
- the Place It map shows loading before becoming interactive

Verified on desktop and at a 390 px mobile viewport. The stepper stays centered,
future steps remain locked, the first map click places a pin, and the result CTA
switches from Country to Capital with one active tabpanel and no change to
`window.scrollY`. The stable reload produced no new console errors.
