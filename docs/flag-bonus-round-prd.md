# AtlasGuess PRD: Flag Bonus Round

Last updated: 2026-03-25

## Feature Name

Flag Bonus Round

## Objective

Add a final post-reveal bonus round that tests visual recognition of the revealed country's flag without weakening the one-guess-per-day core loop.

## Product Intent

The flag round should make the revealed flow feel richer without changing the meaning of the main result. It is a fast, visual, optional challenge that rewards geography knowledge after the main country outcome is already final.

## User Story

As a player, after finishing the daily country guess and the existing bonus rounds, I want one final flag recognition challenge so the session ends on a quick, satisfying visual test rather than another map interaction.

## Primary Experience Principles

- The main country guess remains the only primary scored action of the day.
- The flag round is bonus content only and must never read as a retry.
- The flag round should be faster to parse than capital placement.
- The challenge should rely on visual recognition, not text labels.
- The result should be easy to understand at a glance on mobile.

## Developer Summary

This requirement extends the existing post-reveal progression model:

- the main round remains unchanged
- `Capital Guess` remains unchanged
- `Capital Placement` remains unchanged
- a new final bonus round, `Flag`, is added after `Capital Placement`

This requirement adds:

- one new sequential bonus round in the session state machine
- deterministic flag option generation per `dayKey + countryIso2`
- a new persisted terminal result for the flag round
- a new draft interaction state for local restore
- final recap support for a fourth step

This requirement does not change:

- the one-guess-per-day main round contract
- the meaning of a win or loss in the main round
- the server-authoritative storage model for terminal bonus outcomes

## Confirmed Product Decisions

- The new sequence is `Country -> Capital Guess -> Capital Placement -> Flag`.
- The flag round is the final bonus step.
- The round uses 8 options total.
- The round uses single-select interaction.
- Selecting a flag creates only a draft state.
- The user must press `Submit answer` to finalize.
- The user may press `Skip bonus`.
- Submit and skip are both terminal for the day.
- After submit or skip, the correct answer is revealed and the round is locked.
- Country names are hidden while the player is answering.
- Country names may be shown after resolution and in recap.
- The step nav label is `Flag`.
- The section label is `Flag challenge`.
- The prompt is `Which flag belongs to {{country}}?`

## Confirmed Navigation Behavior

- `Flag` appears in the step nav from the start as step 4 in a locked state.
- The `Flag` panel itself remains hidden until `Capital Placement` is answered or skipped.
- Unlocking `Flag` does not automatically navigate into the step.

## Functional Requirements

### 1. Round Availability

- The flag round must remain locked until `Capital Placement` is `answered` or `skipped`.
- The flag round must unlock regardless of whether the user performed well in earlier rounds.
- The flag round must not be available before the main round is revealed.
- The flag round must be restored correctly on reload for the same `client_user_id + dayKey`.

### 2. Interaction Model

- The round must present exactly 8 flag options.
- Exactly 1 option must be correct.
- Exactly 7 options must be distractors.
- The player must be able to select one flag as a draft.
- Draft selection must not count as a stored result.
- The player must explicitly press `Submit answer` to finalize.
- The player must be able to explicitly skip the round.
- Once submitted or skipped, the round must become non-interactive for that day.

### 3. Results and Feedback

- The system must evaluate correctness server-side using the canonical country for the daily challenge.
- After resolution, the UI must reveal the correct flag.
- If the player's submitted flag was incorrect, the UI must also show which wrong flag they selected.
- The round result must be stored separately from the other bonus rounds.
- The flag result must never overwrite, restate, or reinterpret the main-round outcome.

### 4. Persistence Rules

- Terminal states for the flag round must be authoritative on the server.
- Draft state may be stored locally for convenience only.
- Closing the tab before submitting must preserve the round as `available`, not `skipped`.
- Reloading after a draft selection may restore the selected flag as a draft only.
- Reloading after a terminal result must restore the locked resolved state from persisted data.

## UX Flow Definition

```text
User finishes Country round
-> User completes or skips Capital Guess
-> User completes or skips Capital Placement
-> Flag round unlocks
-> User sees 8 flags
-> User selects one flag
-> User presses Submit answer or Skip bonus
-> System locks the result
-> System reveals the correct flag
-> Final recap includes the flag result as Step 4
```

## Screen and State Model

The flag round should follow the same bonus-round state pattern already used elsewhere.

### Required per-round states

- `locked`
- `available`
- `draft`
- `submitting`
- `answered`
- `skipped`

### Restore behavior

- If `Capital Placement` is unresolved, the flag round must not be actionable.
- If the flag round is `available`, the user returns to the revealed flow with the flag round ready.
- If a local draft exists, the previously selected flag may be restored visually as a draft.
- If no local draft exists, the flag round reopens with no selection.
- If the flag round is `answered` or `skipped`, the user returns to a fully resolved revealed flow for that day.

## Detailed Interaction Spec

### Prompt and Labels

- prompt: `Which flag belongs to {{country}}?`
- step label: `Flag`
- section label: `Flag challenge`

### Answering State

- Show flags only.
- Do not show country names under the options.
- Provide a visual selected state for the chosen draft flag.
- Keep `Submit answer` disabled until a flag is selected.
- Show `Skip bonus` as a secondary action.

### Resolved State

- Show the correct flag with a positive resolved state.
- If applicable, show the wrong selected flag with a negative resolved state.
- Softly mute non-relevant flags so the answer reads faster.
- Country names may be shown after resolution.
- Recap may also show the selected country name and the correct country name.

## Distractor Generation Rules

Distractor selection is deterministic and should prefer geographically plausible answers.

### Required priority order

1. Shared land-border neighbors
2. Other countries in the same continent
3. Deterministic global backfill if still below 7 distractors

### Island and no-border rule

- For islands and countries without land borders, use geographically nearest countries.
- Same-continent countries should still be preferred first when possible.

### Continent rule

- Each country uses one canonical continent from the game dataset.
- Transcontinental countries must still resolve to a single continent bucket for distractor generation.

## Data and Asset Requirements

### Flag assets

- Use bundled local SVG flag assets from an open dataset.
- Do not depend on a third-party runtime CDN for gameplay.
- The client should reference a deterministic local asset path per country.

### Country coverage

- The playable country set and the flag-option country set should remain aligned.
- The correct answer must always exist in the local flag asset set.
- Missing flag assets should be treated as a build-time or content integrity issue, not a runtime fallback pattern.

## Mobile-First Layout Requirements

- The answering UI must use a `2 x 4` grid on mobile.
- The layout must avoid horizontal scrolling.
- Tap targets must remain comfortable on small screens.
- The card should remain visually lighter than the main result module.

## Tile Design Requirements

- Each option should use a fixed-size interactive tile.
- The flag image should preserve its native country proportion when possible.
- Extra space inside the tile should be handled using neutral padding or background treatment.
- Flags must not be distorted to fit a forced shared aspect ratio.

## Required Visual States

- default
- hover
- focus-visible
- selected
- correct
- wrong-selected
- locked-disabled

### Resolved-state emphasis

- The correct flag should receive the strongest positive state.
- The wrong selected flag should receive a clearly distinct negative state.
- Remaining flags should be softly muted after resolution.

## Accessibility Requirements

- Every tile must be keyboard reachable.
- Focus state must be clearly visible.
- The full tile, not just the image, must be tappable/clickable.
- Correctness must not rely on color alone.
- White or low-contrast flags must remain legible against the surrounding UI.
- Screen-reader labels must identify each flag option even though country names are hidden visually during answering.

## Information Hierarchy

The revealed screen should continue to prioritize the main round first.

Recommended order:

1. Main round verdict
2. Main round feedback
3. Capital Guess
4. Capital Placement
5. Flag challenge
6. Final recap

The flag module must feel secondary to the main result and appropriately weighted relative to the earlier bonus steps.

## Results Presentation

The final recap should expand from three steps to four steps:

- Step 1: Country
- Step 2: Capital Guess
- Step 3: Capital Placement
- Step 4: Flag

Recommended recap content for the flag step:

- result state: Correct / Wrong / Skipped / Pending
- selected country name after resolution when available
- correct country name after resolution

## Non-Goals

- No text labels during the active answering state
- No instant-submit-on-tap behavior
- No score recovery or re-interpretation of the main result
- No dependency on external runtime flag services

## Acceptance Criteria

- A player who reaches the end of `Capital Placement` can access one final flag round.
- The round presents exactly 8 flags with exactly 1 correct answer.
- The player can select a flag without auto-submitting.
- `Submit answer` finalizes the round once per day.
- `Skip bonus` finalizes the round once per day.
- Reloading preserves draft-only state locally and terminal state from the server.
- The correct flag is revealed after submit or skip.
- The final recap includes the flag result as a fourth step.
- The round remains readable and tappable on mobile in a `2 x 4` grid.
