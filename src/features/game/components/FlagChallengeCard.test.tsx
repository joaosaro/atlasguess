import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FlagChallengeCard } from './FlagChallengeCard'

describe('FlagChallengeCard', () => {
  it('disables submit until a flag is selected', () => {
    render(
      <FlagChallengeCard
        countryName="Portugal"
        round={{
          status: 'available',
          options: ['PT', 'ES', 'IT', 'FR', 'AD', 'MC', 'SM', 'VA'],
          draftAnswerIso2: null,
          answerIso2: null,
          correctAnswerIso2: null,
          isCorrect: null,
        }}
        onDraftChange={vi.fn()}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Submit answer' }),
    ).toHaveProperty('disabled', true)
  })

  it('forwards draft changes with accessible country names', () => {
    const onDraftChange = vi.fn()

    render(
      <FlagChallengeCard
        countryName="Portugal"
        round={{
          status: 'available',
          options: ['PT', 'ES', 'IT', 'FR', 'AD', 'MC', 'SM', 'VA'],
          draftAnswerIso2: null,
          answerIso2: null,
          correctAnswerIso2: null,
          isCorrect: null,
        }}
        onDraftChange={onDraftChange}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Portugal' }))

    expect(onDraftChange).toHaveBeenCalledWith('PT')
  })

  it('keeps the resolved grid visible and marks both wrong and correct flags', () => {
    render(
      <FlagChallengeCard
        countryName="Portugal"
        round={{
          status: 'answered',
          options: ['PT', 'ES', 'IT', 'FR', 'AD', 'MC', 'SM', 'VA'],
          draftAnswerIso2: null,
          answerIso2: 'ES',
          correctAnswerIso2: 'PT',
          isCorrect: false,
        }}
        onDraftChange={vi.fn()}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    )

    expect(screen.getByText('Correct flag')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Spain' }).className).toContain(
      'is-wrong',
    )
    expect(
      screen.getByRole('button', { name: 'Portugal' }).className,
    ).toContain('is-correct')
    expect(screen.getAllByText('Spain').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Portugal').length).toBeGreaterThan(0)
  })

  it('replaces the default actions with a single recap CTA after the round resolves', () => {
    render(
      <FlagChallengeCard
        countryName="Portugal"
        round={{
          status: 'answered',
          options: ['PT', 'ES', 'IT', 'FR', 'AD', 'MC', 'SM', 'VA'],
          draftAnswerIso2: null,
          answerIso2: 'PT',
          correctAnswerIso2: 'PT',
          isCorrect: true,
        }}
        onDraftChange={vi.fn()}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
        resolvedActionLabel="Recap the results"
        onResolvedAction={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Recap the results' }),
    ).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Skip bonus' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Submit answer' })).toBeNull()
  })
})
