# AtlasGuess

Daily geography game built with TanStack Start, React, TypeScript, Supabase, and pure CSS.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run test
npm run lint
```

## Frontend structure

```text
src/
  routes/
  features/
    game/
      components/
      lib/
      server/
      types.ts
  server/
    geo/
    supabase/
```

## Current refactor direction

- Pure CSS only. No Tailwind.
- Gameplay code lives under `src/features/game`.
- Route files stay thin and compose feature entrypoints.
- Server-only integrations remain outside the client bundle.
