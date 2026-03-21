# AtlasGuess PRD: Daily Country Guess with Post-Reveal Bonus Rounds

Last updated: 2026-03-21

## Feature Name

Daily Round and Bonus Flow

## Objective

Create a daily geography game loop that preserves one meaningful high-stakes country guess per day while increasing session depth and retention through bonus rounds unlocked after the main result is revealed.

## Product Intent

The product must feel like a daily ritual, not a long arcade session. The first country guess is the core competitive moment. Bonus rounds exist to extend engagement and learning without weakening the finality of the main result.

## User Story

As a player, I want one meaningful daily country guess that feels final and important, and then I want additional geography challenges after the reveal so that even a wrong first guess still leads to a satisfying session.

## Primary Experience Principles

- The first country guess is the only primary scored action of the day.
- The first guess must feel scarce, final, and meaningful.
- Users must never receive a second attempt on the main country round.
- A failed first guess must not produce a dead-end experience.
- Bonus rounds must extend engagement without acting as retries or score recovery.

## Developer Summary

This requirement does not change the core game contract:

- there is still exactly one daily target country per `dayKey`
- there is still exactly one main country guess per `client_user_id + dayKey`
- the main round still determines the day's primary win/loss outcome

This requirement does add a post-reveal progression model:

- once the main round is resolved, the session transitions into a revealed state with bonus content available
- bonus rounds are subordinate to the main result and must be stored separately
- bonus progress must restore on reload for the same `client_user_id + dayKey`
- bonus results must not mutate or reinterpret the main-round outcome

## Recommended MVP Interpretation

To remove ambiguity for implementation, MVP should use these rules:

- Bonus Round 1 unlocks immediately after the main reveal.
- Bonus rounds are sequential in MVP: Capital Guess first, then Capital Placement.
- Capital Placement unlocks only after Capital Guess is answered or skipped.
- Each bonus round allows one final submission per day.
- Each bonus round may also be explicitly skipped.
- A skipped bonus round is terminal for that day unless product explicitly changes this later.
- Closing the tab before answering a bonus round leaves that bonus round in `available` state, not `skipped`.
- The main round remains the only result shown in the top summary/header status.

## Functional Requirements

### 1. Main Daily Round

- The system must present one target country per user per day.
- The user must be allowed exactly one click/guess for the main country round.
- Once the user submits the country guess, the result must be immediately locked for that day.
- The user must not be able to edit, undo, retry, or resubmit the main country guess.
- The system must evaluate the country guess and determine whether it is correct or incorrect according to the game's country-hit logic.
- After evaluation, the system must reveal the correct country.
- After evaluation, the system must display post-guess feedback including at minimum:
  - correctness
  - distance
  - direction

### 2. Bonus Round Availability

- After the main country result is locked and revealed, Bonus Round 1 must become available.
- Bonus rounds must unlock regardless of whether the user's main country guess was correct or incorrect.
- Bonus rounds must not be blocked behind success in the main round.
- Bonus rounds must not be positioned as retries, redemptions, or second chances.
- Bonus rounds must be sequential in MVP:
  - Bonus Round 1: Capital Guess
  - Bonus Round 2: Capital Placement
- Bonus Round 2 must remain locked until Bonus Round 1 is answered or skipped.

### 3. Bonus Round 1: Capital Guess

- After reveal, the user must be able to complete a capital-city challenge related to the revealed country.
- MVP recommendation: this round should use multiple-choice interaction for speed and usability.
- The result of the capital guess must be stored separately from the main country result.
- The user must be able to complete, skip, or abandon this round without affecting the main result.

### 4. Bonus Round 2: Capital Placement

- After reveal, the user must be able to place the revealed country's capital on the map/globe.
- The system must measure the distance between the user's selected point and the actual capital coordinates.
- The result of the capital placement round must be stored separately from both the main country result and the capital guess result.
- The capital placement result must not affect the correctness of the main round.

### 5. Results Presentation

- The daily results screen must present the main round and bonus rounds as separate outcomes.
- The main country result must remain the most visually prominent result.
- Bonus round results must never overwrite, restate, or reinterpret the main result.
- The product must display separate result states such as:
  - Country guess: Correct / Incorrect
  - Capital guess: Correct / Incorrect / Skipped
  - Capital placement: Distance from actual capital / Skipped

## UX Flow Definition

```text
User opens daily game
-> User sees target country prompt
-> User makes one country guess
-> System locks result
-> System reveals correct country
-> System shows correctness, distance, and direction
-> Bonus Round 1 unlocks
-> User completes or skips Bonus Round 1
-> Bonus Round 2 unlocks
-> User completes or skips Bonus Round 2
-> Results panel updates per completed bonus
-> End-of-day summary shows main result first, bonus results second
```

## Screen and State Model

Developers should treat this as a state-machine addition, not a small panel swap.

### Required top-level session states

- `booting`: restoring day state and server data
- `ready-main`: player can place one country guess
- `submitting-main`: main guess is locked locally and awaiting resolution
- `revealed-bonus-available`: main result is final, and the next sequential bonus round is available
- `revealed-bonus-complete`: main result is final, all bonus rounds are either answered or skipped

### Required per-bonus states

Each bonus round should have its own independent status:

- `locked`: not accessible until main reveal
- `available`: unlocked, untouched, and currently actionable
- `draft`: the user has made a local selection but has not submitted
- `submitting`: submission in flight
- `answered`: completed with stored result
- `skipped`: explicitly skipped

### Important restore behavior

- If the main round is unresolved, the player always returns to the main interaction state.
- If the main round is resolved and no bonus rounds were completed, the player returns directly to the revealed state with Capital Guess available and Capital Placement locked.
- If the user selected a capital option but did not submit before leaving, the session must not treat that as a final result.
- If a local draft restore exists, the previously selected capital option may be restored as a draft only.
- If no local draft restore exists, the Capital Guess round should reopen with no option selected.
- If Capital Guess is completed or skipped and Capital Placement is still unresolved, the player returns to the revealed state with Capital Guess shown as complete or skipped and Capital Placement available.
- If all bonus rounds are answered or skipped, the player returns to the final results view for that day.

## Detailed Interaction Spec

### Main round

- Existing behavior stays intact: place one map/globe point, confirm once, lock immediately.
- After submit, the action CTA for the main round must disappear or become clearly non-interactive.
- The reveal must include the correct country name plus the existing distance and direction feedback.

### Bonus Round 1: Capital Guess

Recommended MVP structure:

- prompt: `What is the capital of {countryName}?`
- interaction: 5 answer choices
- answer order: deterministic per `dayKey + countryIso2` so restore and analytics are consistent
- exactly 1 correct answer
- exactly 4 distractors
- submit once, then lock the result
- optional explicit `Skip` action

Developer notes:

- The option set should intentionally mix:
  - real capitals from other countries
  - well-known non-capital cities that are commonly mistaken for capitals
  - tricky capitals from countries users often confuse with nearby or similar countries
- Distractors should be plausible enough to avoid trivial elimination, but should not feel arbitrary or unfair.
- Bonus multiple choice should not depend on typing or free-form input in MVP.
- Capital answer correctness should be evaluated server-side from canonical country/capital data.
- Choosing an option without pressing submit is only a draft interaction state, not a stored result.
- A draft capital choice may be restored locally for convenience, but it must never unlock the next bonus or appear in analytics.
- Option generation should be deterministic for a given `dayKey + countryIso2`.
- The same city should not appear twice in one option set.
- Prefer varied distractor types so the question feels like geography knowledge, not test-taking pattern recognition.

### Bonus Round 2: Capital Placement

Recommended MVP structure:

- prompt: `Place the capital of {countryName}`
- interaction: one map/globe click using the existing surface model
- result: distance in km to the capital coordinates
- reveal: show both the user's selected point and the actual capital point
- optional explicit `Skip` action

Developer notes:

- This round should reuse the existing viewport interaction model where possible, but must not mutate the main-round confirmed point.
- Bonus placement should use a separate local selection state from the main-round point.
- Distance should use the same geographic math conventions already used by the main result flow.

## Non-Functional UX Requirements

- The first daily guess must be visually and behaviorally framed as a single final action.
- After the main guess is submitted, the UI must clearly communicate that the result is locked.
- Bonus content must feel like post-reveal progression, not unresolved primary gameplay.
- UX copy must reinforce clarity and finality.
- The flow must remain understandable on first use without tutorial dependency.

## Information Hierarchy

The revealed screen should follow this order:

1. Main round verdict
2. Country reveal and primary feedback
3. Bonus Round 1 module
4. Bonus Round 2 module
5. Completed bonus results

UI guidance:

- Main result card/panel must be visually dominant.
- Bonus rounds should appear as secondary modules beneath the main result.
- Only the current sequentially available bonus should present a primary CTA.
- A later bonus may appear on the same page, but it must read as locked until the earlier bonus is answered or skipped.
- Bonus modules may be collapsible on mobile only if completion status remains obvious.
- Do not visually stack bonus CTAs above the main result summary.

## Content and Copy Requirements

Use preferred labels such as:

- `Daily Round`
- `Result locked`
- `Bonus Round`
- `Capital Challenge`
- `Capital Placement`
- `Skip bonus`

Avoid labels such as:

- `Second chance`
- `Retry`
- `Try again`
- `Redemption round`
- `Win back`

Copy rules:

- The main result copy should state finality directly.
- Bonus copy should imply optional follow-up exploration.
- Bonus success copy must never imply the player recovered the daily loss.

## Persistence and Data Modeling Notes

The current architecture persists only the main guess row. Bonus rounds require separate persistence.

### Recommended schema direction

Keep the existing `guesses` row for the main round. Add a second table for bonus-round results rather than overloading the main table.

Recommended MVP table:

`bonus_round_results`

Suggested columns:

- `id`
- `day_key`
- `client_user_id`
- `round_type`
  Allowed values: `capital_guess`, `capital_place`
- `status`
  Allowed values: `answered`, `skipped`
- `answer_text`
  For the chosen capital option slug or value
- `guess_lat`
- `guess_lng`
- `distance_km`
- `is_correct`
- `created_at`
- `updated_at`

Recommended constraints:

- unique on `(day_key, client_user_id, round_type)`
- check constraint limiting allowed `round_type`
- check constraint limiting allowed `status`

Why:

- the main guess remains authoritative and analytically distinct
- bonus rows remain extensible for future bonus types
- restore logic is simpler than embedding nullable bonus columns into `guesses`

## Server Contract Implications

MVP likely needs these server capabilities:

- load daily challenge and main result status
- load bonus result status for the current `dayKey`
- submit `capital_guess`
- skip `capital_guess`
- submit `capital_place`
- skip `capital_place`

Recommended response shape for a single daily session:

- `dayKey`
- `mainRound`
  Includes locked status, confirmed point, feedback, revealed country
- `bonusRounds.capitalGuess`
  Includes status, options if still available, stored result if answered/skipped
- `bonusRounds.capitalPlace`
  Includes status, stored placement result if answered/skipped

Developer note:

- once bonus rounds exist, the app will be cleaner if restore logic loads a single daily session payload rather than piecing the screen together from multiple partially overlapping requests

## Determinism Rules

The product already uses deterministic daily country selection. Bonus content should follow the same principle where determinism matters.

Required deterministic values:

- the main target country for a given `dayKey`
- capital multiple-choice option ordering for a given `dayKey + target country`
- any deterministic distractor selection if generated algorithmically

Values that do not need to be deterministic:

- whether the player skips a bonus round
- the player's capital placement

Recommended seed examples:

- main target: existing `atlasguess:v1:${dayKey}`
- capital options: `atlasguess:capital-options:v1:${dayKey}:${countryIso2}`

## Capital Data Requirements

Developers need a canonical server-side country metadata source that includes:

- `country_iso2`
- `country_name`
- `capital_name`
- `capital_lat`
- `capital_lng`

This dataset should be server-owned and not inferred from client UI labels.

MVP recommendation:

- keep this as a small server-side catalog checked into the repo or bundled at build time
- use the same ISO keys as the country polygon dataset where possible
- avoid live third-party lookup calls at runtime

## Edge Cases

- If the main round submission succeeds but bonus data fails to load, the main result still renders and bonus surfaces show a stable unavailable state.
- If the player reloads during bonus submission, the restore flow must resolve to the persisted bonus state if the write succeeded.
- If a bonus submit races twice, the DB unique constraint and idempotent server response should preserve one stored result.
- If the day rolls over after the player finished yesterday's bonuses, the new day must start with a fresh main round and no previous bonus state.
- If the player leaves bonus rounds untouched, the product should not auto-mark them as skipped.

## Anti-Abuse and Validation Notes

- Bonus submit payloads must be validated server-side just like the main round.
- Capital guess submissions must validate the selected option against the presented option set or canonical answer.
- Capital placement submissions must validate coordinate bounds.
- Bonus-round writes should enforce one final result per `client_user_id + dayKey + round_type`.
- Bonus-round skip endpoints should also be terminal and idempotent.

## Analytics Guidance

For future analytics, track main and bonus rounds separately.

Recommended event concepts:

- `main_round_locked`
- `main_round_resolved`
- `bonus_round_opened`
- `bonus_round_draft_changed`
- `bonus_round_answered`
- `bonus_round_skipped`

Recommended aggregate dimensions:

- `day_key`
- `target_country_iso2`
- `client_user_id`
- `round_type`
- `ip_country`
- `view_mode`

Do not combine bonus success into the primary daily win-rate metric.

## QA Notes for Devs

At minimum, add coverage for:

- bonus rounds unlock only after main reveal
- bonus rounds progress sequentially and cannot be answered out of order
- bonus rounds restore correctly after reload
- unsubmitted capital-choice drafts do not count as answered
- bonus skip is terminal and does not affect main result
- bonus result rows are unique per round type and day
- main result remains visually and semantically primary after bonus completion
- day rollover clears access to yesterday's bonus progression

## Acceptance Criteria

### 1. Main Round Finality

- Given a user has not yet played today, when they submit a country guess, then the system records exactly one main-round result for that day.
- Given a user has already submitted a main country guess today, when they return to the game, then they cannot submit another main guess.
- Given a user has submitted the main guess, when they view the interface, then the UI clearly shows that the main result is locked.

### 2. Reveal and Feedback

- Given a user submits the main guess, when evaluation completes, then the correct country is revealed.
- Given a user submits the main guess, when results are shown, then correctness, distance, and direction are displayed.

### 3. Bonus Unlock Logic

- Given a user finishes the main guess, whether correct or incorrect, when the reveal is displayed, then Bonus Round 1 is available and Bonus Round 2 is locked.
- Given a user answers or skips Bonus Round 1, when the UI updates or reloads, then Bonus Round 2 becomes available.
- Given a user fails the main round, when bonus rounds open, then the UI does not imply the user is retrying the main challenge.

### 4. Separate Scoring

- Given a user completes bonus rounds, when results are displayed, then main and bonus outcomes are shown separately.
- Given a user fails the main country round but succeeds in bonus rounds, when results are displayed, then the main round still remains marked incorrect.
- Given a user skips one or both bonus rounds, when results are displayed, then the main round result remains complete and unchanged.

### 5. Bonus Persistence

- Given a user completes one bonus round and reloads, when the session restores, then the completed bonus result remains visible and locked.
- Given a user skips a bonus round and reloads, when the session restores, then that bonus round remains skipped and unavailable.
- Given a user has not interacted with a bonus round and reloads, when the session restores, then that bonus round remains available.
- Given a user selects a capital option but leaves before submitting, when the session restores, then the round remains unanswered and Capital Placement remains locked.

### 6. UX Clarity

- Given a new user plays for the first time, when they move from main round to bonus rounds, then the difference between primary daily challenge and bonus content is understandable without extra explanation.
- Given a user sees the results screen, when scanning the UI, then the main round is more prominent than bonus round outcomes.

## Out of Scope

- Bonus rounds do not grant extra attempts on the main country round.
- Bonus rounds do not change the day's win/loss state for the main country challenge.
- Bonus rounds do not require authentication in MVP.
- Bonus rounds do not introduce streak multipliers, leaderboards, or social mechanics in MVP.
- Bonus rounds do not require typed text input in MVP.

## Open Product Recommendation

For MVP, use:

- Main round: one map/globe click for country
- Bonus round 1: multiple-choice capital question
- Bonus round 2: capital placement on map/globe

This is the simplest version that preserves the core product identity while improving session depth.
