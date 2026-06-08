# AtlasGuess

AtlasGuess is a daily geography game built with TanStack Start, React,
TypeScript, Leaflet, `react-globe.gl`, and pure CSS.

## Local Development

Node.js 24 is required. The repository includes `.nvmrc` and `.node-version`.

```bash
nvm use
npm install
npm run dev
npm run build
npm run test
npm run lint
npm run typecheck
```

No database credentials or application secrets are required.

`data/daily-country-schedule.json` ships with a future schedule window. Update
entries directly when curating upcoming `dayKey -> ISO2` assignments.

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
```

- Route files stay thin and compose feature entrypoints.
- Gameplay UI and state live under `src/features/game`.
- TanStack Start server functions generate deterministic content and evaluate
  answers without retaining player state.
- Country geometry and canonical answers remain outside the client bundle.
- Pure CSS only. No Tailwind or component framework.

## Runtime Model

- The current browser is client-authoritative for whether it has already guessed today.
- `localStorage` stores the stable browser id, local daily game state, optional locale preference, and consent choices.
- The Country step always uses Leaflet; the Place It step always uses `react-globe.gl`.
- Supabase stores submitted guesses and anonymized country-level analytics fields such as `ip_country`.
- Daily rollover happens at local midnight in the player’s local time zone.

## Deployment

- Vercel is the intended deployment target.
- Use the Node.js 24 runtime.
- No Supabase project, SQL migrations, or database environment variables are
  required.
- Keep the Natural Earth data and daily schedule bundled with the server build.

## Related Docs

- `docs/current-architecture.md`
- `docs/release-readiness.md`
- `docs/superpowers/specs/2026-06-06-stateless-local-session-design.md`
