import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { DailySessionState } from '../types'
import { DailyStepNav } from './DailyStepNav'

function createSession(): DailySessionState {
  return {
    dayKey: '2026-06-06',
    phase: 'revealed-bonus-available',
    challenge: {
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    },
    mainRound: {
      status: 'revealed',
      selectedPoint: { lat: 38.72, lng: -9.13 },
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: null,
    },
    bonusRounds: {
      capitalGuess: {
        status: 'available',
        options: ['Lisbon', 'Porto'],
        draftAnswer: null,
        answer: null,
        isCorrect: null,
        correctAnswer: null,
      },
      capitalPlace: {
        status: 'locked',
        draftPoint: null,
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
      },
      flag: {
        status: 'locked',
        options: [],
        draftAnswerIso2: null,
        answerIso2: null,
        correctAnswerIso2: null,
        isCorrect: null,
      },
    },
    ui: {
      activeStep: 'capital-guess',
      errorMessage: null,
    },
  }
}

describe('DailyStepNav', () => {
  it('shows connected progress and disables future locked steps', () => {
    const { container } = render(
      <DailyStepNav
        session={createSession()}
        activeStep="daily-round"
        onStepChange={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('tab', { name: /1\.\s*Country\.\s*Done/i }),
    ).toHaveProperty('disabled', false)
    expect(
      screen.getByRole('tab', { name: /2\.\s*Capital\.\s*Current/i }),
    ).toHaveProperty('disabled', false)
    expect(
      screen.getByRole('tab', { name: /3\.\s*Place It\.\s*Locked/i }),
    ).toHaveProperty('disabled', true)
    expect(
      screen.getByRole('tab', { name: /4\.\s*Flag\.\s*Locked/i }),
    ).toHaveProperty('disabled', true)
    expect(container.querySelectorAll('.step-nav-connector')).toHaveLength(3)
  })

  it('moves between reachable steps with the keyboard', () => {
    const onStepChange = vi.fn()

    render(
      <DailyStepNav
        session={createSession()}
        activeStep="daily-round"
        onStepChange={onStepChange}
      />,
    )

    const countryTab = screen.getByRole('tab', {
      name: /1\.\s*Country\.\s*Done/i,
    })

    countryTab.focus()
    fireEvent.keyDown(countryTab, { key: 'ArrowRight' })
    expect(onStepChange).toHaveBeenLastCalledWith('capital-guess')

    fireEvent.keyDown(countryTab, { key: 'End' })
    expect(onStepChange).toHaveBeenLastCalledWith('capital-guess')

    fireEvent.keyDown(countryTab, { key: 'Home' })
    expect(onStepChange).toHaveBeenLastCalledWith('daily-round')
  })

  it('becomes a vertical list in the rail and follows the up and down keys', () => {
    const onStepChange = vi.fn()

    render(
      <DailyStepNav
        session={createSession()}
        activeStep="daily-round"
        onStepChange={onStepChange}
        orientation="vertical"
      />,
    )

    expect(screen.getByRole('tablist').getAttribute('aria-orientation')).toBe(
      'vertical',
    )

    const countryTab = screen.getByRole('tab', {
      name: /1\.\s*Country\.\s*Done/i,
    })

    fireEvent.keyDown(countryTab, { key: 'ArrowDown' })
    expect(onStepChange).toHaveBeenLastCalledWith('capital-guess')

    fireEvent.keyDown(countryTab, { key: 'ArrowUp' })
    expect(onStepChange).toHaveBeenLastCalledWith('capital-guess')
  })
})
