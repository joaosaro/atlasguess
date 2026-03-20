import { createFileRoute } from '@tanstack/react-router'
import { GameShell } from '../features/game'

export const Route = createFileRoute('/teste')({
  component: TesteRoute,
})

function TesteRoute() {
  return <GameShell persist={false} />
}
