# AtlasGuess

AtlasGuess is a daily geography game built with TanStack Start, React, TypeScript, Supabase, Leaflet, `react-globe.gl`, and pure CSS.

## Local development

```bash
npm install
npm run dev
npm run build
npm run test
npm run lint
npm run typecheck
```

## Environment

The server-side Supabase integration expects:

```bash
SUPABASE_URL=
SUPABASE_SECRET_KEY=
DAILY_CHALLENGE_SECRET=
```

`SUPABASE_SERVICE_ROLE_KEY` is also supported as a fallback when `SUPABASE_SECRET_KEY` is not set.
`DAILY_CHALLENGE_SECRET` should be a strong random value. If omitted, AtlasGuess falls back to the legacy public dayKey seed.
`data/daily-country-schedule.json` can pin specific `YYYY-MM-DD -> ISO2` targets ahead of time (for curated or pre-randomized runs) without requiring daily code changes.
Generate schedule blocks with:
`python scripts/generate_daily_country_schedule.py --start 2026-03-25 --days 120`

## Architecture

```text
src/
  routes/
  features/
    game/
      components/
      hooks/
      lib/
      server/
      types.ts
  server/
    geo/
    supabase/
supabase/
  migrations/
```

- Route files stay thin and compose feature entrypoints.
- Gameplay UI and state live under `src/features/game`.
- Server-only integrations remain outside the client bundle.
- Pure CSS only. No Tailwind or component framework.

## Runtime model

- The current browser is client-authoritative for whether it has already guessed today.
- `localStorage` stores the stable browser id, the preferred view mode, and the local daily guess state.
- Supabase stores submitted guesses and anonymized country-level analytics fields such as `ip_country`.
- Daily rollover happens at `04:00` in the player’s local time zone.

## Privacy and data handling

- No authentication in MVP.
- No raw IP storage.
- `ip_country` is derived server-side from Vercel headers and stored only as anonymized country metadata.
- The MVP does not rely on cookies for gameplay state; the browser stores local game state in `localStorage`.

## Deployment notes

- Vercel is the intended deployment target.
- Supabase service credentials must remain server-only.
- Apply the SQL migrations in `supabase/migrations/` before expecting production persistence to work.

## Related docs

- `docs/current-architecture.md`
- `docs/architecture-refactor-plan.md`
- `docs/post-redesign-plan.md`
- `docs/release-readiness.md`
