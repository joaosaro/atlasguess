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
    flag: {
      status: 'answered',
      options: ['IR', 'IQ', 'SY', 'EG', 'TR', 'TN', 'JO', 'AE'],
      draftAnswerIso2: null,
      answerIso2: 'IQ',
      correctAnswerIso2: 'IR',
      isCorrect: false,
    },
  },
  ui: {
    activeStep: 'daily-round',
    errorMessage: null,
  },
}

describe('BonusResultsSummary', () => {
  it('shows all four recap cards and includes the flag result', () => {
    const { container } = render(<BonusResultsSummary session={baseSession} />)

    expect(screen.getByText('All four results')).toBeTruthy()
    expect(screen.getByText('Country')).toBeTruthy()
    expect(screen.getByText('Capital challenge')).toBeTruthy()
    expect(screen.getByText('Capital placement')).toBeTruthy()
    expect(screen.getByText('Flag challenge')).toBeTruthy()
    expect(screen.getByText('Shiraz')).toBeTruthy()
    expect(screen.getByText('Tehran')).toBeTruthy()
    expect(screen.getAllByText('Iraq').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Iran').length).toBeGreaterThan(0)
    expect(screen.getByText('Close')).toBeTruthy()
    expect(
      screen.getByText('Distance to capital: 376.4 km · 72% Close'),
    ).toBeTruthy()
    expect(container.querySelector('.result-card-success')).toBeTruthy()
  })

  it('styles capital placement recap as success for excellent accuracy', () => {
    const { container } = render(
      <BonusResultsSummary
        session={{
          ...baseSession,
          bonusRounds: {
            ...baseSession.bonusRounds,
            capitalPlace: {
              ...baseSession.bonusRounds.capitalPlace,
              accuracyPercent: 88,
              distanceKm: 58.5,
            },
          },
        }}
      />,
    )

    const label = screen.getByText('Distance to capital: 58.5 km · 88% Excellent')
    const card = label.closest('.result-card')

    expect(card?.className).toContain('result-card-success')
    expect(container.querySelector('.bonus-recap-badge-success')).toBeTruthy()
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
            flag: {
              ...baseSession.bonusRounds.flag,
              status: 'available',
              answerIso2: null,
              correctAnswerIso2: null,
            },
          },
        }}
      />,
    )

    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0)
    expect(screen.queryByText('Skipped')).toBeNull()
  })
})
