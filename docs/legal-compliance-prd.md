# AtlasGuess PRD: Launch Legal and Compliance Surfaces

Last updated: 2026-03-24

## Feature Name

Legal and Compliance Readiness

## Objective

Define the minimum legal, privacy, disclosure, and accessibility product work required to launch AtlasGuess in a way that is defensible for EU and US users without expanding MVP scope into auth, ads, or account management.

## Product Intent

AtlasGuess should feel lightweight and trustworthy. The product should collect the smallest amount of user-linked data needed to operate the daily game, explain that collection in plain language, and avoid introducing legal complexity through unnecessary tracking or unclear disclosures.

## User Story

As a player, I want to understand what AtlasGuess stores about my daily play, why it stores it, and what control I have, without having to navigate a confusing legal experience.

## Primary Experience Principles

- Keep legal surfaces accurate, short, and easy to find.
- Disclose the actual MVP data model rather than using generic boilerplate.
- Do not ask for consent where the product does not need it.
- Do not silently add non-essential tracking to an MVP positioned as privacy-light.
- Treat accessibility as launch-critical product quality, not post-launch polish.

## Developer Summary

AtlasGuess already uses a stable `client_user_id` in `localStorage`, server-side derived `ip_country`, gameplay event storage, and abuse-protection logging. That is enough to require clear privacy disclosures and a basic rights-handling process even without accounts or raw IP retention.

For MVP, the goal is not full enterprise privacy operations. The goal is:

- accurate public legal pages
- visible third-party/data-source attributions
- a documented data inventory and retention position
- a basic user contact and deletion-request flow
- no hidden non-essential tracking
- accessible core product surfaces

## Problem Statement

The product currently documents some privacy assumptions internally, but it does not yet expose launch-grade public legal surfaces. That creates avoidable risk in four areas:

- users cannot easily understand what localStorage and server-side analytics data are used for
- EU transparency obligations are not met by internal docs alone
- US consumer-protection risk increases if product behavior and privacy copy diverge
- open map/data licenses and attributions may be under-surfaced

## Goals

- Publish a product-specific privacy policy before public launch.
- Publish terms of use before public launch.
- Publish an operator contact/legal page before public launch.
- Publish source attributions for map tiles, geographic data, and open-source dependencies where required.
- Define the MVP user-rights handling path for access and deletion requests.
- Confirm accessibility baseline expectations for the core play flow.

## Non-Goals

- Full auth-based privacy portal.
- Age verification or parental consent tooling unless the product is intentionally directed to children under 13.
- State-by-state custom US privacy UX for laws that do not apply at MVP scale.
- Cookie consent management for adtech or marketing tools not present in MVP.
- Human review workflows or enterprise governance systems.

## Current MVP Data Inventory

The PRD assumes AtlasGuess collects or derives the following data:

- `client_user_id` stored in `localStorage`
- local gameplay state such as preferred map mode and current-day restoration state
- submitted guess coordinates
- `day_key`
- result metadata such as distance, direction, and correctness
- server-derived `ip_country`
- anti-abuse and operational logs

The PRD assumes AtlasGuess does not store:

- raw IP addresses as product analytics data
- account credentials
- precise device fingerprinting for marketing or profiling
- adtech identifiers

## Functional Requirements

### 1. Public Privacy Policy

- The app must publish a public privacy policy at a stable route such as `/privacy`.
- The privacy policy must describe, in plain language:
  - what data AtlasGuess stores locally in the browser
  - what data AtlasGuess sends to the server
  - what data AtlasGuess derives server-side
  - why each category is processed
  - the legal basis used for EU users
  - retention expectations or retention logic
  - third-party processors or infrastructure categories
  - cross-border transfer position if infrastructure is outside the EEA
  - how users can contact the operator and exercise available rights
- The policy must accurately state whether AtlasGuess sells, shares, or uses personal data for targeted advertising.
- The policy must be specific to AtlasGuess and must not include irrelevant boilerplate for features that do not exist.

### 2. Public Terms of Use

- The app must publish a public terms page at a stable route such as `/terms`.
- The terms must cover:
  - one-guess-per-day gameplay rule
  - abuse, bots, or automated access restrictions
  - intellectual property ownership for product code, branding, and content where applicable
  - disclaimer that gameplay availability may change or be interrupted
  - limitation of liability to the extent allowed by law
  - governing law and dispute/contact baseline
- The terms must not promise features, uptime, or account protections that do not exist in MVP.

### 3. Public Legal / Contact Surface

- The app must expose a legal or about page at a stable route such as `/legal` or `/about`.
- The page must include:
  - operator name
  - contact email
  - country or business address information sufficient for the chosen operating entity
  - additional provider details required by the operator’s jurisdiction if applicable
- Footer navigation must make this page easy to reach from the main experience.

### 4. Attribution and Licenses

- The product must display any required tile/provider attribution in the live map UI.
- The product must publish a route or section for project attributions and licenses.
- At minimum, the app must credit:
  - OpenStreetMap and the selected tile provider
  - Natural Earth or the actual polygon/data source used
  - other data catalogs used for country or city facts if shipped
- Attribution copy must reflect the actual providers in production rather than aspirational placeholders.

### 5. User Rights and Support Flow

- The product must define a human-readable route for privacy and support requests.
- MVP may satisfy this through a contact email if:
  - the address is public
  - the privacy policy names the supported request types
  - internal handling can identify or explain the limits of identifying a browser-only user
- The documented process must cover:
  - access requests
  - deletion requests
  - objection/opt-out requests where relevant
  - complaint/escalation route for EU users
- The product must not claim that it can fully verify or recover all history for users beyond the identifiers it actually stores.

### 6. Storage and Consent Boundaries

- The product must document the localStorage keys used by MVP and their purpose.
- The product must clearly distinguish strictly necessary storage from optional storage.
- MVP should avoid non-essential cookies or browser storage unless they are introduced deliberately and documented first.
- If non-essential analytics or advertising tools are added later, the product must revisit consent and state-privacy requirements before launch of those tools.

### 7. Accessibility Baseline

- The core routes, header, mode toggle, game surface, feedback, and legal pages must be keyboard reachable.
- Focus-visible states must remain visible across the app shell and legal/footer navigation.
- Contrast, tap target size, and semantic heading structure must meet a practical WCAG 2.1 AA baseline.
- Legal copy must remain readable on mobile without horizontal scrolling or low-contrast text.

## EU Compliance Interpretation for MVP

This PRD assumes the product should prepare for GDPR transparency requirements at launch because the stable browser identifier and related gameplay records can qualify as personal data.

MVP product requirements derived from that assumption:

- define and disclose the controller identity
- state the processing purposes and legal basis
- disclose recipients and transfer posture
- explain retention logic
- provide a contact method for rights requests
- avoid collecting more data than the game needs

This PRD also assumes browser storage used to operate the requested gameplay may be treated as strictly necessary, but that interpretation depends on the exact implementation and jurisdiction. Product copy should therefore be clear about local storage even if a consent banner is not shown.

## US Compliance Interpretation for MVP

This PRD assumes AtlasGuess should launch with truth-in-privacy and anti-deception discipline first, while designing for expansion if state privacy thresholds are reached later.

MVP product requirements derived from that assumption:

- keep privacy and terms disclosures accurate and current
- state clearly whether data is sold or shared for targeted advertising
- avoid dark patterns around privacy choices
- avoid child-directed positioning unless COPPA implications are intentionally accepted
- keep records and page structure extensible if California or other state-law thresholds are later reached

## Content and Copy Requirements

Preferred wording:

- `Privacy`
- `Terms`
- `Legal`
- `How AtlasGuess stores data`
- `Contact`
- `Map attribution`

Avoid wording that overstates the product:

- `We never track anything`
- `Anonymous by design` unless counsel approves that framing
- `Fully anonymous`
- `GDPR compliant` as a marketing claim
- `No personal data collected` while using a stable device/browser identifier

## Operational Requirements

- The team must maintain a short internal data inventory that matches the privacy policy.
- The team must define a retention position for gameplay rows, logs, and abuse signals.
- New analytics vendors must not be added without updating the privacy policy and launch checklist.
- Secrets and privileged service keys must remain server-only.
- Provider regions and transfer implications must be recorded in deployment docs.

## Acceptance Criteria

- `/privacy` exists and accurately reflects the MVP implementation.
- `/terms` exists and reflects the actual gameplay contract.
- `/legal` or equivalent exists with operator contact details.
- Footer navigation exposes the legal routes from gameplay screens.
- Live map attribution is visible where required.
- The release checklist references legal-route verification before launch.
- The product does not ship non-essential analytics or adtech without explicit follow-up legal review.
- Accessibility checks cover legal pages and primary navigation in addition to gameplay views.

## Open Product Decisions

These decisions affect final legal copy and should be resolved before public launch:

1. Is the product intended for a general audience including children, or should it state a minimum age such as `13+`?
2. Will AtlasGuess use any non-essential analytics, session replay, or advertising tools at launch?
3. Which legal entity or individual operator name should appear on public legal pages?
4. In which region(s) will Vercel and Supabase data be hosted in production?
5. What retention window should apply to gameplay rows and operational logs?

## Recommended Implementation Stages

### Stage 1: Public Legal Surfaces

- Create `/privacy`, `/terms`, and `/legal`.
- Add footer links in the main shell.
- Add attribution route/section if not already covered elsewhere.

Acceptance criteria:

- All routes render on mobile and desktop.
- Route content matches the current MVP implementation.

### Stage 2: Data Inventory and Retention Alignment

- Document storage keys, server-side fields, processors, and retention rules.
- Update deploy and release docs with region/transfer notes.

Acceptance criteria:

- Internal docs and public policy no longer contradict one another.

### Stage 3: Accessibility and Launch QA

- Verify keyboard navigation, focus treatment, contrast, and readability.
- Add legal-route verification to release readiness.

Acceptance criteria:

- Legal surfaces are reachable, legible, and consistent with the main UI shell.

## Risks

- Boilerplate legal pages that misdescribe the actual data flow create consumer-protection risk.
- Calling the product anonymous while using stable identifiers creates avoidable GDPR and FTC risk.
- Adding third-party analytics later without revisiting disclosures can invalidate MVP assumptions.
- A child-friendly presentation without a clear age position may create COPPA questions.

## Notes

- This PRD is a product and engineering requirements document, not legal advice.
- Source law and regulator guidance should be rechecked immediately before launch if launch timing changes.
