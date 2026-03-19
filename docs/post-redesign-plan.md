# AtlasGuess Post-Redesign Plan

Last updated: 2026-03-19

## Goal

Turn the redesigned prototype into a trustworthy MVP by completing gameplay persistence, production hardening, and launch-critical product work without reopening UI scope unless needed.

## Principles

- Trust before polish: users must feel the daily round is authoritative.
- Keep the server as the source of truth for daily lock state and results.
- Improve performance where it most affects first play and return visits.
- Avoid scope creep into non-MVP features like auth, leaderboards, or social.

## Phase A: Gameplay Authority

Status: Not started

- [ ] Persist guesses to Supabase on submit.
- [ ] Enforce one guess per `day_key + client_user_id` using the DB constraint as the source of truth.
- [ ] Implement real `getGuessStatus` loading on page load / reload.
- [ ] Restore locked state and prior feedback after refresh.
- [ ] Handle duplicate-submit and race-condition cases cleanly in the UI.

Acceptance criteria:

- Reloading after a guess shows the same locked state and feedback.
- A second guess for the same day is rejected server-side.
- The UI reflects server truth rather than local component state.

## Phase B: Validation and Abuse Controls

Status: Not started

- [ ] Validate `submitGuess` payloads defensively on the server.
- [ ] Add guardrails for invalid coordinates, malformed IDs, and invalid day keys.
- [ ] Add lightweight rate limiting or throttling for guess submissions.
- [ ] Return user-safe error states for rejected or malformed requests.

Acceptance criteria:

- Invalid payloads are rejected consistently.
- Abuse protection exists for repeated submit attempts.
- User-facing failures are understandable and non-destructive.

## Phase C: Performance and Delivery

Status: Not started

- [ ] Review `react-globe.gl` delivery cost and reduce first-load impact where practical.
- [ ] Audit route and component loading strategy for the play screen.
- [ ] Confirm mobile dock, map, and globe behavior on real device sizes.
- [ ] Trim avoidable render or bundle overhead in the current shell.

Acceptance criteria:

- Initial play experience feels responsive on mobile and laptop-class devices.
- The 3D globe does not disproportionately harm first meaningful interaction.
- No regressions in map/globe switching or mobile controls.

## Phase D: MVP Completion Surfaces

Status: Not started

- [ ] Add stable empty/error/loading states where server data can fail.
- [ ] Review privacy/cookie/legal requirements for launch readiness.
- [ ] Replace remaining placeholder or internal-facing copy if found.
- [ ] Update README or docs to reflect the actual product architecture and runbook.

Acceptance criteria:

- The app has coherent fallback states for expected operational failures.
- MVP documentation matches current implementation.
- Launch-critical legal/product surfaces are accounted for.

## Phase E: QA and Release Readiness

Status: Not started

- [ ] Add tests for `dayKey` rollover behavior and deterministic daily country selection.
- [ ] Add tests for one-guess-per-day enforcement.
- [ ] Smoke test both map modes and the post-guess restore flow.
- [ ] Produce a short release checklist for deploy configuration and env vars.

Acceptance criteria:

- Core gameplay logic is covered by automated tests.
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
- The highest product risk is still trust: the app must remember and enforce the user’s daily guess.
- The highest technical risk is still bundle weight around the globe experience.
