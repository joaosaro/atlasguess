# AtlasGuess Step-Oriented Game UI Design

Date: 2026-06-06

## Goal

Replace the current scroll-assisted daily flow with a step-oriented interface.
The player sees a centered progress stepper at the top of the play area and
exactly one active step experience beneath it.

The four steps remain:

1. Country
2. Capital
3. Place It
4. Flag

This change affects presentation and navigation only. Existing daily-session
state, persistence, server validation, and sequential bonus unlocking remain
authoritative.

## Approved Layout

The application header continues to contain the AtlasGuess identity, language
selection, and globe/map preference.

The daily stepper moves out of the header into a dedicated centered row between
the header and the active gameplay content. It is visible throughout the
session, including before the country guess is submitted.

Everything beneath the stepper belongs to the selected step:

- Country: prompt, globe/map interaction, actions, and result summary.
- Capital: multiple-choice challenge, submission actions, and result.
- Place It: capital-placement map, actions, and result.
- Flag: flag choices, submission actions, and result.
- Final recap: replaces the active step panel after the final progression CTA.

Only the selected step panel is rendered. Switching steps changes the panel
without scrolling the document to another section.

## Stepper Presentation

Use a connected horizontal progress stepper with four numbered nodes and short
labels. The control is centered and visually prominent.

Each step has one of these visual states:

- Active: filled accent node with the strongest label treatment.
- Current but inactive: enabled and visibly available.
- Complete: completed marker and subdued success treatment.
- Skipped: terminal marker with a neutral treatment.
- Locked: lock marker, muted treatment, and disabled interaction.

On narrow screens the stepper remains one horizontal row. Labels and connector
spacing become more compact rather than wrapping into multiple rows. The
stepper must fit common mobile widths without requiring horizontal page
scrolling.

## Navigation Rules

The existing session statuses determine reachability:

- Country is always reachable.
- Capital unlocks after the main country result is revealed.
- Place It unlocks after Capital is answered or skipped.
- Flag unlocks after Place It is answered or skipped.

Locked steps are visible but cannot be selected. Completed and skipped steps
remain selectable so players can review earlier results.

Submitting or skipping a step does not automatically change `activeStep`. The
resolved result remains visible and the newly available next step becomes
enabled in the stepper.

A primary CTA at the bottom of the resolved step advances the player:

- Country: `Continue to Capital`
- Capital: `Continue to Place It`
- Place It: `Continue to Flag`
- Flag: `View results`

The CTA changes `activeStep` directly. It does not call `scrollIntoView`.

The existing explicit skip actions remain. A successful skip follows the same
rule as a submitted answer: show the terminal result, unlock the next step, and
offer the bottom progression CTA.

## Active-Step State

`GameScreen` continues to own local `activeStep` presentation state. The daily
session reducer remains responsible for calculating the next unfinished step
in `session.ui.activeStep`.

Initialization and restoration follow these rules:

- Before the main round is resolved, select Country.
- On a restored resolved session, initialize or reconcile to
  `session.ui.activeStep`, the next unfinished reachable step.
- If every bonus round is terminal, initialize to Flag so its result and the
  `View results` CTA are available.
- A player manually reviewing a completed reachable step is not moved away
  when a later step becomes available.
- If the selected step becomes locked because the day or session changes,
  reconcile to the next reachable step.

The recap remains local presentation state. Selecting `View results` replaces
the active gameplay panel with `BonusResultsSummary`. Selecting a step in the
stepper exits the recap and opens that step for review.

## Component Changes

### `GameScreen`

`GameScreen` becomes the single-step host:

- render `DailyStepNav` below the header
- render one step panel based on `activeStep`
- pair each step's interaction surface with its summary or challenge content
- remove pending-scroll state and scrolling effects
- remove next-step instructional cards and arrow-based jump labels
- wire resolved-step CTAs directly to the next step
- keep existing celebration, loading, storage consent, and error behavior

The Country and Place It steps include maps. Capital and Flag do not render a
map or globe.

### `DailyStepNav`

`DailyStepNav` retains the status derivation but changes its presentation to a
connected stepper. It exposes only reachable steps through enabled tab
interaction.

The component supports:

- click selection
- left/right arrow movement among reachable steps
- Home and End movement among reachable steps
- visible active, complete, skipped, current, and locked states
- an explicit lock icon or equivalent accessible marker for locked steps

### Challenge Cards

`CapitalGuessCard`, `CapitalPlacementCard`, and `FlagChallengeCard` continue to
own their challenge-specific display and actions. Their resolved action
contract is normalized to a bottom progression CTA without directional arrow
copy.

No server or persistence behavior changes are required.

## Accessibility

Use tab semantics consistently:

- the stepper has `role="tablist"` and an accessible `Daily steps` label
- each step has `role="tab"`, `aria-selected`, and `aria-controls`
- each active content container has `role="tabpanel"`, a matching ID, and
  `aria-labelledby`
- locked tabs use the native `disabled` attribute and include `Locked` in their
  accessible name

Keyboard navigation uses a roving tab index. Arrow keys, Home, and End move
focus and selection only among reachable steps.

All controls retain visible `:focus-visible` styling, sufficient contrast, and
at least a 44px touch target on mobile.

When a progression CTA changes the active step, focus moves to the new active
tabpanel heading or another stable focus target. The page must not perform a
scroll animation.

## Responsive Behavior

Desktop and tablet:

- center the stepper within the same maximum width as the play area
- give it clear vertical separation from the header and active panel
- allow the active map to use the existing large viewport dimensions

Mobile:

- preserve a single horizontal stepper row
- abbreviate spacing before hiding meaningful labels
- keep the active panel full width
- retain existing fixed bottom action treatment where appropriate
- reserve enough panel padding that fixed CTAs do not cover content

## Removed Behavior

The implementation removes:

- `pendingScrollStep`
- `pendingScrollTarget`
- the `scrollIntoView` effect
- `focusStep` scroll-target arguments
- `Click {{step}} in the step bar to continue.` cues
- arrow-decorated labels such as `↑ Jump to step 3 ↑`
- map-locked CTAs used only to jump and scroll to another step

The globe/map view toggle remains relevant to the Country step. Place It
continues to use its current map-only interaction.

## Testing

Update `GameShell.test.tsx` to cover:

- the stepper is visible before the country guess
- all bonus steps are initially locked and disabled
- submitting the country guess unlocks Capital but leaves Country active
- the Country bottom CTA selects Capital without calling `scrollIntoView`
- resolving or skipping Capital unlocks Place It while Capital remains active
- resolving or skipping Place It unlocks Flag while Place It remains active
- resolved-step CTAs select the next step
- completed steps can be reopened for review
- locked steps cannot be selected
- the final CTA opens the results recap
- selecting a completed tab exits the recap
- restored sessions select the next unfinished reachable step
- keyboard navigation skips locked steps

Keep `MapView.test.tsx` passing. Because switching to Place It mounts its map,
preserve the invariant that the map does not appear interactive until Leaflet
has attached its click handler. Read and follow
`.codex/skills/leaflet-first-click-guard/SKILL.md` before changing the map
interaction flow.

Add focused `DailyStepNav` tests if keyboard behavior becomes cumbersome to
verify through `GameShell`.

## Out Of Scope

- changing round order
- changing server APIs or Supabase schema
- changing daily-session persistence
- adding route-level URLs for individual steps
- allowing future bonus steps to be previewed
- automatic progression after submission or skip
- redesigning the individual challenge content beyond what is needed for the
  unified active-panel layout

## Acceptance Criteria

- The stepper is centered above gameplay and visually communicates progress.
- Exactly one step experience is visible at a time.
- No progression action relies on scrolling.
- Future bonus rounds remain visibly locked until sequential prerequisites are
  terminal.
- Completion stays on the result until the player clicks the bottom CTA or an
  enabled tab.
- Earlier completed steps remain reviewable.
- The flow works with mouse, touch, and keyboard.
- Existing gameplay persistence and Leaflet first-click behavior do not
  regress.
