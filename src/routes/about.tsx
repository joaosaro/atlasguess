import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <main className="app-page">
      <section className="panel">
        <h1 className="panel-title">About AtlasGuess</h1>
        <p className="panel-text">
          AtlasGuess is a daily geography game. One day, one country, one guess.
        </p>
      </section>
    </main>
  )
}
