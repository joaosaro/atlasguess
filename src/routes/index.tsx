import { createFileRoute } from '@tanstack/react-router'
import { GameShell } from '../features/game/components/GameShell'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return <GameShell />
}
