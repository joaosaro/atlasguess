You are Codex acting as a senior product engineer and tech lead. Plan and bootstrap the project "AtlasGuess" (TanStack Start + Supabase + pure CSS).

Product summary

- Daily geography game: user gets exactly 1 guess per day to click where a target country is on a globe/map.
- One target country per day (single daily round). There are no multiple rounds in MVP.
- Two interchangeable views:
  1. 3D Globe (default)
  2. 2D Planisphere (world map)
- View preference must be stored in localStorage and restored on load.
- Identity:
  - client_user_id: stable UUID in localStorage (generated on first visit)
  - ip_country: derived server-side from Vercel geo headers (analytics only)
- Daily reset: based on user local timezone, but the game day flips at 04:00 local time (not midnight).
- Timezone rule: each user computes their own current dayKey from local time with a 04:00 rollover; two users with different timezones may be on different dayKeys at the same moment.
- "Global identical" means: for a given dayKey string, every user with that same dayKey must get the same target country and any deterministic ordering derived from it.
- No replay of past days.
- No country exclusions.
- Must use free/open map sources (no Mapbox). 2D uses Leaflet + OSM tiles with proper attribution.

Gameplay details

- Exactly one click/guess is allowed per user per dayKey.
- The guess applies only to that day target country (single-round model).
- Correctness rule (Option A): a guess is correct only if the clicked point lies inside the target country polygon (point-in-polygon).
- After guessing, show feedback: inside/outside + distance (km) + direction. Lock further input for that dayKey.

Tech choices (required)

- TanStack Start, React, TypeScript.
- Supabase Postgres for data.
- Pure CSS only (no Tailwind/shadcn). Build a tiny design system with CSS variables (tokens), minimal components (button, card, toggle, toast), and accessible focus-visible styles.
- 3D globe: choose a practical open library (e.g., react-globe.gl) and justify.
- 2D map: Leaflet.
- Country polygons: use a reputable open dataset (e.g., Natural Earth Admin 0). Use a simplified geometry version for performance.
- Point-in-polygon on the server (e.g., Turf boolean-point-in-polygon). Avoid shipping huge polygons to the client if possible.

Vercel requirements

- Assume deployment on Vercel.
- On the server side, derive ip_country using Vercel geolocation headers / helper.
- Enforce one guess per dayKey per client_user_id with a DB unique constraint.

What I want you to produce (deliverables)

1. A concrete architecture plan:
   - routes/views (landing, play, etc.)
   - components breakdown (GlobeView, MapView, GameShell, FeedbackPanel, ViewToggle, etc.)
   - server endpoints / TanStack Start server functions
   - DB schema (tables, columns, indices, constraints) for Supabase
2. An incremental implementation plan (MVP stages) with acceptance criteria per stage.
3. Folder/file structure proposal for TanStack Start.
4. Detailed daily logic:
   - how to compute dayKey with 4am local rollover
   - how to generate the deterministic daily country selection (seed strategy)
5. Data + algorithms:
   - polygon loading/caching strategy (server)
   - point-in-polygon
   - distance and direction calculations
   - anti-abuse basics (rate limit, payload validation)
6. UI/UX plan:
   - minimalist layout spec (mobile-first)
   - accessibility notes (keyboard focus, contrast, tap targets)
   - localStorage keys and when they are read/written

Bootstrap request

- After planning, scaffold the project structure and create placeholder routes/components/styles so the UI skeleton renders:
  - a header with "AtlasGuess"
  - a view toggle (Globe / Map)
  - a large interaction area (globe or map placeholder)
  - a compact info panel (dayKey, target country placeholder, feedback placeholder)

Important constraints

- Keep the UI clean/minimalist (more minimalist than flashy).
- Keep dependencies lean. Prefer small focused libs.
- Anything requiring secrets (Supabase service role) must be server-only and never shipped to the client.

MVP non-goals (to avoid scope creep)

- No authentication/account system in MVP.
- No social sharing/leaderboards.
- No historical play mode.
- No admin CMS.

Future-ready note (post-MVP)

- Keep the data model extensible for future country-level analytics without user auth.
- Store only anonymized geo analytics based on derived ip_country (never raw IP), with aggregation-friendly schema.

Finish by asking me only the most important missing decisions (max 6 questions) that block correct implementation.

Map interaction guardrail

- If you touch `src/features/game/hooks/useLeafletMap.ts`, `src/features/game/components/MapView.tsx`, or the map interaction flow, read `.codex/skills/leaflet-first-click-guard/SKILL.md` first.
- Preserve the invariant that the map must not appear interactive until Leaflet has attached its click handler.
- Keep `src/features/game/components/MapView.test.tsx` passing or replace it with equivalent regression coverage before merging map interaction changes.
