import { lazy, Suspense } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { loadGameShell } from '../features/game/components/rendererLoaders'

const GameShell = lazy(loadGameShell)

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <Suspense fallback={<main className="route-loading-shell">Loading AtlasGuess...</main>}>
      <GameShell />
    </Suspense>
  )
}
