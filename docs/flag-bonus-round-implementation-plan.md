# AtlasGuess Flag Bonus Round: Engineering Implementation Plan

Last updated: 2026-03-25

## Objective

Implement the `Flag` bonus round as the fourth and final step in the post-reveal flow, using the agreed UX direction:

- keep the existing step navigation pattern
- show `Flag` in the step nav from the start as locked
- unlock `Flag` after `Capital Placement` is `answered` or `skipped`
- do not auto-enter `Flag` on unlock
- keep the resolved flag grid visible after answer or skip
- use 8 options total instead of 10

## Product Decisions Locked For Engineering

### Navigation and flow

- The step sequence is `Country -> Capital -> Place It -> Flag`.
- `Flag` is always visible in the step nav as step 4.
- `Flag` starts in a locked state.
- The user must explicitly enter step 4 after unlock.
- Before unlock, no dedicated locked `Flag` content panel should render.
- After submit or skip, the UI should remain on step 4.
- A compact “next step ready” cue may appear when `Flag` becomes available.

### Flag round UX

- Step label: `Flag`
- Section label: `Flag challenge`
- Prompt: `Which flag belongs to {{country}}?`
- The round uses 8 options total.
- The mobile layout uses a `2 x 4` grid.
- Single-select interaction with local draft state.
- `Submit answer` finalizes the round.
- `Skip bonus` is terminal.
- Country names stay hidden visually while answering.
- Country names should still be exposed via accessible labels for screen readers.

### Resolved-state rules

- Keep the full 8-flag grid visible after resolution.
- If answered correctly, emphasize the correct flag.
- If answered incorrectly, emphasize the correct flag and the user’s wrong selection.
- If skipped, emphasize only the correct flag.
- All other flags should be strongly muted.

### Distractor rules

- Distractors must remain deterministic for `dayKey + countryIso2`.
- Prefer geographically plausible distractors.
- Avoid near-duplicate flags within the same option set whenever reasonably possible.

## Scope Overview

Implementation touches:

- shared game types
- session restoration and bonus-round orchestration
- step navigation
- main game screen rendering and step progression
- server payload and persistence
- deterministic flag option generation
- translations and styles
- recap UI and tests

## Workstreams

### 1. Extend the state model

Update [src/features/game/types.ts](/Users/joaosaro/git/atlasguess/src/features/game/types.ts).

Required changes:

- Extend `DailyStep` with `flag`.
- Add a `FlagRoundState` type.
- Add a `FlagResult` type for persisted terminal results.
- Extend `DailySessionPayload.bonusRounds` with `flag`.
- Extend `DailySessionState.bonusRounds` with `flag`.

Recommended shape:

```ts
export interface FlagResult {
  answerIso2: string | null
  correctAnswerIso2: string | null
  isCorrect: boolean | null
}

export interface FlagRoundState {
  status: BonusRoundStatus
  options: string[]
  draftAnswerIso2: string | null
  answerIso2: string | null
  correctAnswerIso2: string | null
  isCorrect: boolean | null
}
```

Notes:

- Use `iso2` values as the canonical option identifiers.
- Keep draft state client-side only.
- Keep terminal result compatible with the existing bonus round lifecycle.

### 2. Add flag persistence to the server model

Extend the bonus result persistence layer to support `round_type = 'flag'`.

Required behavior:

- one terminal result per `dayKey + client_user_id + round_type`
- server-authoritative `answered` and `skipped` states
- draft selection must never persist as terminal state
- correctness must be evaluated server-side against the canonical revealed country

Persisted result should include:

- `answerIso2`
- `correctAnswerIso2`
- `isCorrect`

If the current bonus-round persistence is generalized already, add `flag` to the allowed round types and result decoding. If it is not generalized, add the same patterns used by `capitalGuess` and `capitalPlace`.

### 3. Add deterministic flag option generation

Implement server-side deterministic option generation for the flag round.

Requirements:

- total options: 8
- 1 correct option
- 7 distractors
- deterministic for a given `dayKey + countryIso2`
- stable ordering
- no duplicate options

Recommended generation order:

1. land-border neighbors
2. same-continent countries
3. deterministic global backfill

Additional filter:

- when candidate flags are near-duplicates of already selected options, prefer the next deterministic candidate when reasonably possible

Implementation note:

- the “avoid near-duplicates” rule should be pragmatic, not absolute
- do not allow that filter to cause missing options or nondeterministic fallback

### 4. Add local flag assets

Use bundled local SVG flags with deterministic local paths.

Recommended asset contract:

- asset path pattern: `/flags/{iso2}.svg`
- client rendering keyed from `iso2`
- no third-party runtime CDN

Content integrity requirement:

- every playable country in the flag option set must have a local asset
- missing assets should be treated as a build-time or content-validation failure, not a runtime fallback path

### 5. Extend session restoration and orchestration

Update the daily session hook and any session-mapping helpers under [src/features/game](/Users/joaosaro/git/atlasguess/src/features/game).

Required logic:

- `flag.status = 'locked'` until `capitalPlace` is terminal
- `flag.status = 'available'` after `capitalPlace` becomes `answered` or `skipped`
- restore local draft selection if present
- restore server terminal result if present
- closing the tab before submit must leave `flag` as `available`
- after terminal resolution, local draft must no longer control state

Add client actions parallel to the capital guess flow:

- `setFlagDraft(answerIso2)`
- `submitFlagAnswer()`
- `skipFlag()`

### 6. Extend the step navigation

Update [src/features/game/components/DailyStepNav.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/DailyStepNav.tsx).

Required changes:

- add step 4 with label `Flag`
- extend `getStepStatus()` to read `session.bonusRounds.flag`
- keep locked steps visible
- keep locked steps non-interactive
- preserve current active/current/done/skipped/locked semantics

Important UX invariant:

- `Flag` must appear in the nav before it unlocks
- `Flag` must not become a visible panel before it unlocks

### 7. Extend the main game screen flow

Update [src/features/game/components/GameScreen.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/GameScreen.tsx).

Required changes:

- extend `activeStep` handling to include `flag`
- update invalid-step recovery logic to consider step 4
- extend `suggestedStep` and `suggestedStepLabel` logic to include `flag`
- add a render branch for the `Flag` step panel
- keep the user on step 4 after submit or skip
- keep recap below the active panel

Behavior requirements:

- do not auto-enter `flag` when it unlocks
- do not render a locked `Flag` content card before unlock
- allow the compact “next step ready” cue to point from step 3 to step 4

### 8. Create the flag round component

Create [src/features/game/components/FlagChallengeCard.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/FlagChallengeCard.tsx).

Recommended props:

```ts
interface FlagChallengeCardProps {
  countryName: string
  round: FlagRoundState
  onDraftChange: (answerIso2: string) => void
  onSubmit: () => void
  onSkip: () => void
}
```

Required behavior:

- show `Flag challenge` heading
- show prompt `Which flag belongs to {{country}}?`
- render 8 interactive flag tiles in answering state
- disable `Submit answer` until a draft selection exists
- show `Skip bonus` as secondary action
- preserve full grid after resolution
- visually distinguish:
  - selected draft
  - correct answer
  - wrong submitted answer
  - muted irrelevant flags

Accessibility requirements:

- each flag tile must have an accessible name
- country names must not be shown visibly during answer state
- selected state must be exposed semantically

### 9. Update the recap

Update [src/features/game/components/BonusResultsSummary.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/BonusResultsSummary.tsx).

Required changes:

- add a Step 4 recap card for `Flag`
- update any copy that still assumes only three results
- show terminal states:
  - `Correct`
  - `Wrong`
  - `Skipped`
  - `Pending`

Recap content requirements:

- after resolution, country names may be shown in recap
- show the selected country and the correct country when applicable
- keep the main round visually dominant overall

### 10. Update styles

Update [src/features/game/styles.css](/Users/joaosaro/git/atlasguess/src/features/game/styles.css).

Required style additions:

- support step nav wrapping and density for 4 steps
- add flag tile grid for 8-option layout
- preserve comfortable tap targets on mobile
- prevent flag distortion
- support mixed flag aspect ratios with neutral padding/background treatment
- add resolved-state treatments:
  - selected
  - correct
  - wrong
  - muted

Mobile requirement:

- use a strict `2 x 4` grid unless implementation reveals a critical usability issue

### 11. Update translations

Update locale files including [src/locales/pt.ts](/Users/joaosaro/git/atlasguess/src/locales/pt.ts).

Required strings:

- `Flag`
- `Flag challenge`
- `Which flag belongs to {{country}}?`
- `Correct flag`
- `Your selection`
- `Submit answer`
- `Skip bonus`
- `Wrong`
- any compact cue copy used when step 4 unlocks

### 12. Add tests

Add or update coverage for the new step and round flow.

Minimum coverage:

- step nav shows `Flag` from initial revealed flow as locked
- `Flag` is not clickable before unlock
- `Flag` unlocks after `Capital Placement` is `answered`
- `Flag` unlocks after `Capital Placement` is `skipped`
- unlock does not auto-enter the step
- submit is disabled until a flag is selected
- skip is terminal
- reload restores draft-only state correctly
- reload restores terminal server state correctly
- resolved grid remains visible after answer
- resolved grid remains visible after skip
- incorrect answer highlights both selected and correct flags
- recap includes step 4

Recommended files:

- [src/features/game/components/DailyStepNav.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/DailyStepNav.tsx)
- [src/features/game/components/GameScreen.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/GameScreen.tsx)
- [src/features/game/components/BonusResultsSummary.tsx](/Users/joaosaro/git/atlasguess/src/features/game/components/BonusResultsSummary.tsx)
- new `FlagChallengeCard` test file

## Delivery Order

Implement in this order to reduce rework:

1. extend types and payload contracts
2. extend persistence and server decoding for `flag`
3. implement deterministic flag option generation
4. wire session restore and client actions
5. extend step nav and game screen flow
6. build `FlagChallengeCard`
7. update recap and translations
8. add styles
9. add tests and regression coverage

## Engineering Risks

### Asset completeness

If flag assets do not cover the same country set as gameplay, this feature will fail inconsistently. Validate the asset set before wiring UI behavior.

### Visual fairness

“Avoid near-duplicate flags” should not become an unstable heuristic. Keep the implementation deterministic and document any fallback path.

### Mobile density

Four steps in the nav plus an 8-option grid is still mobile-sensitive. Preserve tap target size and avoid shrinking labels too aggressively.

## Required PRD Alignment

The PRD at [docs/flag-bonus-round-prd.md](/Users/joaosaro/git/atlasguess/docs/flag-bonus-round-prd.md) still reflects the older 10-option requirement.

Before implementation is considered complete, align the PRD with the locked UX decisions:

- change flag options from 10 to 8
- change mobile layout from `2 x 5` to `2 x 4`
- preserve the final agreed navigation behavior
