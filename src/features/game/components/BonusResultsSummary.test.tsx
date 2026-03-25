import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { DailySessionState } from '../types'
import { BonusResultsSummary } from './BonusResultsSummary'

const baseSession: DailySessionState = {
  dayKey: '2026-03-20',
  phase: 'revealed-bonus-complete',
  challenge: {
    targetCountryIso2: 'IR',
    targetCountryName: 'Iran',
  },
  mainRound: {
    status: 'revealed',
    selectedPoint: { lat: 35.7, lng: 51.42 },
    confirmedPoint: { lat: 35.7, lng: 51.42 },
    feedback: {
      inside: false,
      distanceKm: 376.4,
      direction: 'South',
      targetPoint: { lat: 32, lng: 53 },
      targetGeometry: {
        type: 'Polygon',
        coordinates: [],
      },
    },
  },
  bonusRounds: {
    capitalGuess: {
      status: 'answered',
      options: ['Tehran', 'Shiraz', 'Tabriz'],
      draftAnswer: null,
      answer: 'Shiraz',
      isCorrect: false,
      correctAnswer: 'Tehran',
    },
    capitalPlace: {
      status: 'answered',
      draftPoint: null,
      guessPoint: { lat: 35.7, lng: 51.42 },
      actualPoint: { lat: 35.7, lng: 51.42 },
      distanceKm: 376.4,
      accuracyPercent: 72,
    },
  },
  ui: {
    activeStep: 'daily-round',
    errorMessage: null,
  },
}

describe('BonusResultsSummary', () => {
  it('shows all three recap cards and separates chosen vs correct capital answer', () => {
    render(<BonusResultsSummary session={baseSession} />)

    expect(screen.getByText('All three results')).toBeTruthy()
    expect(screen.getByText('Country')).toBeTruthy()
    expect(screen.getByText('Capital challenge')).toBeTruthy()
    expect(screen.getByText('Capital placement')).toBeTruthy()
    expect(screen.getByText('Shiraz')).toBeTruthy()
    expect(screen.getByText('Tehran')).toBeTruthy()
    expect(screen.getByText('Close')).toBeTruthy()
    expect(screen.getByText('Distance to capital: 376.4 km · 72% Close')).toBeTruthy()
  })

  it('shows pending labels when capital challenge has not been answered or skipped', () => {
    render(
      <BonusResultsSummary
        session={{
          ...baseSession,
          phase: 'revealed-bonus-available',
          bonusRounds: {
            ...baseSession.bonusRounds,
            capitalGuess: {
              ...baseSession.bonusRounds.capitalGuess,
              status: 'available',
              answer: null,
              correctAnswer: null,
            },
          },
        }}
      />,
    )

    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0)
    expect(screen.queryByText('Skipped')).toBeNull()
  })
})
