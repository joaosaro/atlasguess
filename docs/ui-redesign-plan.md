# AtlasGuess UI Redesign Plan

Last updated: 2026-03-19

## Goal

Move the MVP from "functional prototype" to "confident product" without widening scope. The redesign should make AtlasGuess feel clearer, calmer, and more game-like while preserving the minimalist direction.

## Design Principles

- Put the daily challenge at the center of the screen and reduce secondary noise.
- Use player-facing language instead of developer-facing labels.
- Make the post-guess result feel like the payoff of the interaction.
- Improve mobile action flow before adding visual complexity.
- Keep the system lean and consistent with the existing CSS token approach.

## Phases

### Phase 1: UI Cleanup

Status: In progress

- [x] Create a redesign plan and progress document.
- [x] Refine shell hierarchy and product copy.
- [x] Redesign the side panel into a player-facing status panel.
- [x] Remove or demote debug-facing UI from the main experience.
- [x] Tighten spacing, typography, and state styling for the first pass.

Acceptance criteria:

- The main screen reads as a finished daily game instead of a scaffold.
- The question, action area, and result panel have a clearer hierarchy.
- The panel emphasizes player outcome over implementation details.

### Phase 2: Mobile Action Flow

Status: Completed

- [x] Audit mobile viewport behavior after pin placement.
- [x] Consider sticky action tray or sticky confirm button on small screens.
- [x] Reduce scroll friction between map selection and confirmation.

Acceptance criteria:

- Confirming a guess on mobile requires minimal scrolling.
- The next action remains obvious after a user places a pin.

### Phase 3: Result Moment

Status: Completed

- [x] Add a more expressive result state for correct / incorrect outcomes.
- [x] Separate verdict, distance, and direction into clearer visual units.
- [x] Improve lock-state messaging after submission.

Acceptance criteria:

- The result feels like a deliberate game moment.
- Users can parse outcome and guidance at a glance.

### Phase 4: Brand Character

Status: Completed

- [x] Introduce subtle cartographic identity cues.
- [x] Refine color and surface treatment so the product feels more ownable.
- [x] Audit illustration, icon, and typography consistency.

Acceptance criteria:

- The visual language feels more specific to AtlasGuess.
- The interface remains minimalist and performance-conscious.

## Current Progress Notes

- Initial review completed across the game shell, map/globe views, local storage, and server game flow.
- Core trust mechanics still need persistence wiring, but the first redesign pass can improve perceived quality immediately.
- Phase 1 implementation landed in `GameShell`, `InfoPanel`, the home route wiring, and shared CSS.
- The shell now emphasizes round framing, reset timing, and a cleaner question-led hierarchy.
- The panel now uses player-facing copy, a clearer result state, and more deliberate card structure for feedback.
- The debug-facing `Client ID` footnote has been removed from the main experience.
- Phase 2 added a mobile-only fixed action dock so confirm and clear controls stay visible after map interaction.
- The in-panel CTA is now desktop-first, avoiding duplicated action stacks on small screens.
- Phase 3 added a dedicated result hero, clearer success/failure messaging, and better lock-state language after submission.
- The result metrics remain compact, but the verdict now lands first and reads more like a game outcome than a debug panel.
- Phase 4 shifted the app toward a more ownable cartographic identity with warmer atlas-like neutrals, teal/copper accents, ornamental prompt detailing, and more distinctive map/globe labeling.
- The visual system remains minimalist, but the surfaces and overlays now feel more specific to AtlasGuess rather than a generic soft-blue dashboard.
- Verification completed: `npm run lint` and `npm run build` both pass.
