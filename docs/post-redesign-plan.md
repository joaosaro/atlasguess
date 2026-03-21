# AtlasGuess Post-Redesign Plan

Last updated: 2026-03-21

## Goal

Turn the redesigned prototype into a trustworthy MVP by completing gameplay persistence, production hardening, and launch-critical product work without reopening UI scope unless needed.

## Principles

- Trust before polish: users must feel the daily round is authoritative.
- Keep the server as the source of truth for daily lock state and results.
- Improve performance where it most affects first play and return visits.
- Avoid scope creep into non-MVP features like auth, leaderboards, or social.

## Phase A: Gameplay Authority

Status: In progress

- [x] Persist guesses to Supabase on submit in production.
- [x] Enforce one guess per `day_key + client_user_id` using the DB constraint as the source of truth.
- [x] Implement real `getGuessStatus` loading on page load / reload.
- [x] Restore locked state and prior feedback after refresh.
- [x] Handle duplicate-submit and race-condition cases cleanly in the UI.
- [x] Verify the local-first persistence flow against the real production schema and deployment config.
- [x] Tighten the client-authoritative flow so local guessed state and persisted results stay consistent.

Acceptance criteria:

- [x] Reloading after a guess shows the same locked state and feedback.
- [x] A second guess for the same day is rejected server-side.
- [~] The UI reflects the intended local-first lock state consistently across boot, submit, and restore flows.
  Note: the current flow is local-first for lock state, with server persistence and reconciliation as support rather than authority.

## Phase B: Validation and Abuse Controls

Status: Done

- [x] Validate `submitGuess` payloads defensively on the server.
- [x] Add guardrails for invalid coordinates, malformed IDs, and invalid day keys.
- [x] Add lightweight rate limiting or throttling for guess submissions.
- [x] Return user-safe error states for rejected or malformed requests.

Acceptance criteria:

- [x] Invalid payloads are rejected consistently.
- [x] Abuse protection exists for repeated submit attempts.
- [x] User-facing failures are understandable and non-destructive.

## Phase C: Performance and Delivery

Status: In progress

- [x] Review `react-globe.gl` delivery cost and reduce first-load impact where practical.
- [x] Audit route and component loading strategy for the play screen.
- [ ] Confirm mobile dock, map, and globe behavior on real device sizes.
- [x] Trim avoidable render or bundle overhead in the current shell.

Acceptance criteria:

- [x] Initial play experience feels responsive on mobile and laptop-class devices.
- [x] The 3D globe does not disproportionately harm first meaningful interaction.
- [x] No regressions in map/globe switching or mobile controls.

## Phase D: MVP Completion Surfaces

Status: In progress

- [~] Add stable empty/error/loading states where server data can fail.
  Note: some fallback behavior exists today for challenge loading and failed submit reconciliation, but this has not been rounded out into a complete MVP error-state pass.
- [ ] Review privacy/cookie/legal requirements for launch readiness.
- [ ] Replace remaining placeholder or internal-facing copy if found.
- [~] Update README or docs to reflect the actual product architecture and runbook.
  Note: internal architecture docs exist, but release-facing runbook and MVP docs are still incomplete.

Acceptance criteria:

- [~] The app has coherent fallback states for expected operational failures.
- [~] MVP documentation matches current implementation.
- Launch-critical legal/product surfaces are accounted for.

## Phase E: QA and Release Readiness

Status: In progress

- [x] Add tests for `dayKey` rollover behavior.
- [ ] Add tests for deterministic daily country selection.
- [~] Add tests for one-guess-per-day enforcement.
  Note: duplicate-submit and restore/reconciliation flows are covered, but direct enforcement coverage at the persistence boundary still needs to be added.
- [ ] Smoke test both map modes and the post-guess restore flow.
- [ ] Produce a short release checklist for deploy configuration and env vars.

Acceptance criteria:

- [~] Core gameplay logic is covered by automated tests.
  Note: `dayKey` rollover and session restore flows are covered, but validation, persistence enforcement, and deterministic selection coverage are still incomplete.
- Manual smoke tests are documented.
- Deploy-critical configuration is explicit.

## Recommended Execution Order

1. Phase A: Gameplay Authority
2. Phase B: Validation and Abuse Controls
3. Phase E: QA and Release Readiness
4. Phase C: Performance and Delivery
5. Phase D: MVP Completion Surfaces

## Notes

- The redesign phases are complete and tracked separately in `docs/ui-redesign-plan.md`.
- The current implementation already includes deterministic daily challenge selection, persisted guess restore, duplicate-submit recovery, and local 04:00 day rollover handling.
- The product model is client-authoritative for daily lock state, with localStorage as the source of truth for whether the current browser has already guessed.
- The highest remaining product risk is consistency: local guessed state, submit recovery, and persisted analytics need to stay aligned under failure cases.
- The highest remaining technical risk is still bundle weight around the globe experience.
