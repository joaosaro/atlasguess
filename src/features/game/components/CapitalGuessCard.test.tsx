import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CapitalGuessCard } from './CapitalGuessCard'

describe('CapitalGuessCard', () => {
  it('shows explicit incorrect feedback and marks the selected wrong answer', () => {
    render(
      <CapitalGuessCard
        countryName="Portugal"
        round={{
          status: 'answered',
          options: ['Lisbon', 'Porto', 'Madrid'],
          draftAnswer: null,
          answer: 'Porto',
          isCorrect: false,
          correctAnswer: 'Lisbon',
        }}
        onDraftChange={vi.fn()}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    )

    expect(screen.getByText('Incorrect')).toBeTruthy()
    expect(screen.getByText('Incorrect. You selected Porto.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Porto' }).className).toContain(
      'is-wrong',
    )
    expect(screen.getByRole('button', { name: 'Lisbon' }).className).toContain(
      'is-correct',
    )
  })

  it('forwards draft changes while the round is interactive', () => {
    const onDraftChange = vi.fn()

    render(
      <CapitalGuessCard
        countryName="Portugal"
        round={{
          status: 'available',
          options: ['Lisbon', 'Porto'],
          draftAnswer: null,
          answer: null,
          isCorrect: null,
          correctAnswer: null,
        }}
        onDraftChange={onDraftChange}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Lisbon' }))

    expect(onDraftChange).toHaveBeenCalledWith('Lisbon')
  })

  it('replaces submit with a resolved CTA when the round is complete', () => {
    const onResolvedAction = vi.fn()

    render(
      <CapitalGuessCard
        countryName="Portugal"
        round={{
          status: 'answered',
          options: ['Lisbon', 'Porto'],
          draftAnswer: null,
          answer: 'Lisbon',
          isCorrect: true,
          correctAnswer: 'Lisbon',
        }}
        onDraftChange={vi.fn()}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
        resolvedActionLabel="Continue to Place It"
        onResolvedAction={onResolvedAction}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Submit answer' })).toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: 'Continue to Place It' }),
    )

    expect(onResolvedAction).toHaveBeenCalledTimes(1)
  })
})
