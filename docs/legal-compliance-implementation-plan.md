# AtlasGuess Legal Compliance: Implementation Plan

Last updated: 2026-03-24

## Status

Status: In progress

Implemented in app:

- [x] Public `/privacy` route
- [x] Public `/terms` route
- [x] Public `/legal` route
- [x] Updated `/about` route to match the legal-page layout
- [x] Footer links from the main game shell
- [x] Shared legal page layout and styling
- [x] Preference-consent foundation for optional remembered settings
- [x] Blocking state when required browser storage is unavailable
- [x] Release checklist updates for legal-route verification

Still pending product/owner decisions:

- [ ] Final operator identity and public contact details
- [ ] Retention policy for gameplay rows and logs
- [ ] Age-position decision
- [ ] Governing law / terms jurisdiction language
- [ ] Internal runbook for deletion/support handling

## Purpose

This document translates [legal-compliance-prd.md](/Users/joaosaro/git/atlasguess/docs/legal-compliance-prd.md) into a small-task implementation plan for AtlasGuess.

The goal is to ship launch-ready legal and compliance surfaces without expanding the MVP into a full privacy operations system.

## Scope

This plan covers:

- public legal routes
- footer/navigation exposure
- attribution visibility
- internal data inventory alignment
- retention and support-process documentation
- accessibility checks for legal surfaces

This plan does not cover:

- adding auth or user accounts
- adding third-party analytics or adtech
- building a self-serve privacy portal
- custom state-law UX flows that do not apply at MVP scale

## Confirmed Assumptions

These assumptions are used unless product decisions change:

1. AtlasGuess uses `localStorage` for `client_user_id`, view preference, and local gameplay restore state.
2. AtlasGuess derives `ip_country` server-side and does not store raw IP as product analytics data.
3. AtlasGuess does not sell personal data and does not use targeted advertising in MVP.
4. AtlasGuess does not use non-essential analytics in MVP unless explicitly added later.
5. MVP satisfies privacy/support requests through a public contact channel rather than an account portal.
6. Optional remembered preferences are gated behind explicit device-level consent.
7. Essential browser storage for one-guess-per-day enforcement is mandatory; without it, gameplay is blocked.

## Deliverables

- [x] `/privacy` route
- [x] `/terms` route
- [x] `/legal` route
- [x] footer links visible from the main app shell
- [~] visible map/data attribution in the live product
  Current state: footer attribution and Leaflet attribution are present; broader licenses page is still optional.
- [ ] internal data inventory note aligned with public copy
- [x] release checklist updates for legal verification

## Execution Plan

### Phase 1: Confirm the Actual Data Surface

Objective:
Create a precise inventory of what the MVP actually stores, derives, and exposes so the legal pages describe reality.

Tasks:

- [x] Audit current `localStorage` keys used by gameplay and shell preferences.
- [x] Audit server-stored fields related to guesses, sessions, analytics, and abuse protection.
- [x] List all third-party processors and infrastructure providers used in production.
- [x] Confirm whether any non-essential analytics, replay, or ad tools are present.
- [ ] Confirm the production hosting region for Vercel and Supabase.
- [~] Confirm the current operator identity and public contact email.
  Current state: temporary placeholders are set in `src/lib/siteConfig.ts`.

Acceptance criteria:

- [ ] A short internal inventory exists for storage keys, server fields, processors, and hosting regions.
- [x] No public legal copy is drafted against guesswork for current MVP behavior.

### Phase 2: Define Policy Inputs

Objective:
Lock the minimum decisions needed to draft accurate policy pages.

Tasks:

- [ ] Decide the product age position: general audience or `13+`.
- [ ] Decide the retention position for gameplay rows.
- [ ] Decide the retention position for logs and abuse signals.
- [ ] Decide whether deletion requests will delete gameplay rows, detach identifiers, or explain technical limits.
- [ ] Decide the governing law and operator label for `Terms`.

Acceptance criteria:

- The unresolved decisions list is reduced to only items that truly need owner approval.
- Terms and privacy copy can be written without placeholders for core policy logic.

### Phase 3: Draft Public Privacy Content

Objective:
Produce a product-specific privacy page that accurately describes the AtlasGuess MVP.

Tasks:

- [x] Draft the overview section explaining what AtlasGuess stores and why.
- [x] Draft the browser storage section covering `client_user_id`, consent preferences, view preference, and local restore state.
- [x] Draft the server processing section covering guesses, result metadata, and `ip_country`.
- [x] Draft the legal-basis section for EU users.
- [~] Draft the retention section for local storage, gameplay rows, and logs.
  Current state: retention language is intentionally high-level until policy is decided.
- [x] Draft the processors/transfers section for Vercel, Supabase, and any other live providers.
- [x] Draft the rights/contact section with the supported request path.
- [x] Review the page for claims that overstate anonymity or compliance.

Acceptance criteria:

- The privacy page mentions only systems and data flows that actually exist.
- The privacy page does not claim `anonymous`, `fully anonymous`, or `no personal data`.

### Phase 4: Draft Public Terms Content

Objective:
Publish a simple terms page that matches the actual gameplay and operational model.

Tasks:

- [x] Draft the product/service description section.
- [x] Draft the one-guess-per-day gameplay rules.
- [x] Draft the prohibited-use section for bots, abuse, and interference.
- [x] Draft the IP/content ownership section.
- [x] Draft the availability/disclaimer section.
- [~] Draft the liability and governing-law section.
  Current state: liability copy exists; governing-law language is still deferred.
- [x] Review the page for promises about uptime, accounts, or features not in MVP.

Acceptance criteria:

- The terms match the current game rules and do not mention nonexistent features.
- Abuse restrictions are stated clearly enough to support future enforcement.

### Phase 5: Draft Legal / Contact Content

Objective:
Expose a simple operator-identification and contact surface.

Tasks:

- [x] Draft the operator name and contact block.
- [~] Add region/address details appropriate for the chosen operator structure.
  Current state: region is present; full legal identity/address still needs owner input.
- [x] Add a short explanation of what requests should go to the contact channel.
- [x] Add links from this page to `Privacy` and `Terms`.

Acceptance criteria:

- Users can identify the operator and a valid contact path from one page.

### Phase 6: Implement Routes and Navigation

Objective:
Ship the legal pages in the app shell so they are always reachable.

Tasks:

- [x] Create route files for `/privacy`, `/terms`, and `/legal` or `/about`.
- [x] Build a minimal reusable legal-page layout component if useful.
- [x] Add footer links to the shared shell or home/play layout.
- [x] Ensure the links are visible on mobile and desktop.
- [x] Ensure legal routes work without gameplay data loading.
- [x] Add a preferences-consent prompt for optional remembered settings.
- [x] Add a blocking state when required local browser storage is unavailable.

Acceptance criteria:

- Every legal route is reachable from the live app.
- Legal routes render cleanly in the existing visual system.

### Phase 7: Implement Attribution Surfaces

Objective:
Ensure open-source and map/data attribution is visible where required.

Tasks:

- [x] Confirm the exact tile provider and attribution text used in the 2D map.
- [x] Confirm the exact country/polygon data source used in production.
- [ ] Confirm whether any city/capital datasets need public credit.
- [x] Verify live map attribution remains visible in map mode.
- [~] Add an attribution or licenses section/page if current UI coverage is insufficient.
  Current state: attribution is covered in the footer and legal page; a dedicated licenses page is optional if dependency attribution needs expansion.

Acceptance criteria:

- Required attributions are visible in product context or one click away.
- Attribution text matches the actual provider set in production.

### Phase 8: Document Internal Handling

Objective:
Make the support and compliance posture repeatable for future changes.

Tasks:

- [ ] Add a short internal data inventory doc or section to an existing runbook.
- [ ] Document the deletion-request handling path and limitations.
- [ ] Document the retention policy for gameplay rows and logs.
- [ ] Document the current processor list and deployment region notes.
- [x] Document the rule that new analytics vendors require legal-copy review before launch.

Acceptance criteria:

- Internal docs and public legal pages stay aligned.
- A future contributor can tell what must be updated when data flows change.

### Phase 9: Accessibility and QA

Objective:
Treat legal surfaces as first-class product pages rather than static afterthoughts.

Tasks:

- [ ] Verify keyboard navigation across footer links and all legal routes.
- [x] Verify visible focus states on links and section navigation.
- [x] Verify color contrast and text legibility on mobile and desktop.
- [x] Verify heading hierarchy and semantic structure.
- [x] Verify long paragraphs do not create cramped or unreadable mobile layouts.
- [x] Add legal-route checks to the release-readiness checklist.

Acceptance criteria:

- Legal routes meet the same baseline accessibility quality as the core app shell.
- Release QA explicitly includes legal pages.

## Small-Task Backlog

Use this section as the practical checklist for implementation order:

- [x] Inventory `localStorage` keys from current code.
- [x] Inventory guess-related DB fields and server payload fields.
- [ ] Inventory live providers and deployment regions.
- [ ] Confirm age-position decision.
- [~] Confirm operator name and support email.
- Temporary values live in `src/lib/siteConfig.ts`.
- [ ] Confirm retention defaults.
- [x] Write `/privacy` content draft.
- [x] Write `/terms` content draft.
- [x] Write `/legal` content draft.
- [x] Add legal route files.
- [x] Add a shared legal-page style block or component.
- [x] Add footer links in the shell.
- [x] Verify map attribution text.
- [~] Add attribution page or section if needed.
- [x] Update release-readiness checklist.
- [ ] Run keyboard/focus/mobile QA on legal routes.

## Current Implementation Notes

Implemented files:

- `src/routes/privacy.tsx`
- `src/routes/terms.tsx`
- `src/routes/legal.tsx`
- `src/routes/about.tsx`
- `src/components/LegalPageLayout.tsx`
- `src/components/SiteFooter.tsx`
- `src/features/game/hooks/useConsentPreferences.ts`
- `src/features/game/hooks/useRequiredStorage.ts`
- `src/features/game/components/PreferenceConsentPrompt.tsx`
- `src/features/game/components/RequiredStorageNotice.tsx`
- `src/lib/siteConfig.ts`
- `docs/release-readiness.md`

Follow-up required before public launch:

- Replace placeholder operator details in `src/lib/siteConfig.ts`.
- Decide and document real retention windows.
- Decide age-position and governing-law copy.
- Add a short internal data inventory / support handling note.
- Run explicit manual accessibility QA on the legal routes.

## Suggested Implementation Order

1. Phase 1: Confirm the Actual Data Surface
2. Phase 2: Define Policy Inputs
3. Phase 3: Draft Public Privacy Content
4. Phase 4: Draft Public Terms Content
5. Phase 5: Draft Legal / Contact Content
6. Phase 6: Implement Routes and Navigation
7. Phase 7: Implement Attribution Surfaces
8. Phase 8: Document Internal Handling
9. Phase 9: Accessibility and QA

## Risks

- Writing the public pages before confirming the real data inventory will produce misleading copy.
- Leaving operator identity unresolved will block final publication.
- Adding analytics later without updating legal copy will invalidate the launch posture.
- Shipping route links without accessibility checks will create avoidable legal and product quality risk.

## Definition of Done

This work is done when:

- legal pages exist in the app
- the pages match the real MVP implementation
- attribution is visible and correct
- release docs include legal verification
- support and retention expectations are documented internally
- the legal pages pass basic accessibility review
