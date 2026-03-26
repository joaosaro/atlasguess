import type { DailySessionPayload, GuessFeedback } from '../types'
import {
  createInitialDailySessionState,
  dailySessionReducer,
} from './dailySessionReducer'

const feedback: GuessFeedback = {
  inside: false,
  distanceKm: 312,
  direction: 'NE',
  targetPoint: { lat: 40, lng: -3 },
  targetGeometry: {
    type: 'Polygon',
    coordinates: [
      [
        [-10, 35],
        [-5, 35],
        [-5, 45],
        [-10, 45],
        [-10, 35],
      ],
    ],
  },
}

const revealedPayload: DailySessionPayload = {
  dayKey: '2026-03-20',
  challenge: {
    targetCountryIso2: 'ES',
    targetCountryName: 'Spain',
  },
  mainRound: {
    hasGuessed: true,
    confirmedPoint: { lat: 38.72, lng: -9.13 },
    feedback,
  },
  bonusRounds: {
    capitalGuess: {
      status: 'available',
      options: ['Madrid', 'Barcelona', 'Seville', 'Lisbon', 'Paris'],
      result: null,
    },
    capitalPlace: {
      status: 'locked',
      result: null,
    },
    flag: {
      status: 'locked',
      options: ['ES', 'PT', 'IT', 'FR', 'AD', 'MC', 'SM', 'VA'],
      result: null,
    },
  },
}

describe('dailySessionReducer', () => {
  it('keeps capital placement locked when capital guess is only a draft', () => {
    const state = dailySessionReducer(createInitialDailySessionState('2026-03-20'), {
      type: 'BOOTSTRAP_SESSION',
      payload: revealedPayload,
      drafts: {
        capitalGuessDraft: 'Madrid',
        capitalPlacementDraft: null,
        flagDraft: null,
      },
    })

    expect(state.bonusRounds.capitalGuess.status).toBe('draft')
    expect(state.bonusRounds.capitalPlace.status).toBe('locked')
    expect(state.bonusRounds.flag.status).toBe('locked')
    expect(state.ui.activeStep).toBe('capital-guess')
  })

  it('unlocks flag after capital placement resolves but keeps the active step on place it', () => {
    let state = dailySessionReducer(createInitialDailySessionState('2026-03-20'), {
      type: 'BOOTSTRAP_SESSION',
      payload: {
        ...revealedPayload,
        bonusRounds: {
          ...revealedPayload.bonusRounds,
          capitalGuess: {
            status: 'answered',
            options: ['Madrid', 'Barcelona', 'Seville', 'Lisbon', 'Paris'],
            result: {
              answer: 'Madrid',
              isCorrect: true,
              correctAnswer: 'Madrid',
            },
          },
        },
      },
      drafts: null,
    })

    expect(state.bonusRounds.capitalPlace.status).toBe('available')

    state = dailySessionReducer(state, {
      type: 'CAPITAL_PLACEMENT_RESOLVE_SUCCEEDED',
      payload: {
        status: 'answered',
        result: {
          guessPoint: { lat: 40.4, lng: -3.7 },
          actualPoint: { lat: 40.4, lng: -3.7 },
          distanceKm: 0,
          accuracyPercent: 100,
        },
      },
    })

    expect(state.bonusRounds.flag.status).toBe('available')
    expect(state.ui.activeStep).toBe('flag')
  })

  it('resets previous bonus progression on day rollover', () => {
    let state = dailySessionReducer(createInitialDailySessionState('2026-03-20'), {
      type: 'BOOTSTRAP_SESSION',
      payload: revealedPayload,
      drafts: null,
    })

    state = dailySessionReducer(state, {
      type: 'CAPITAL_GUESS_RESOLVE_SUCCEEDED',
      payload: {
        status: 'answered',
        result: {
          answer: 'Madrid',
          isCorrect: true,
          correctAnswer: 'Madrid',
        },
      },
    })

    state = dailySessionReducer(state, {
      type: 'CAPITAL_PLACEMENT_DRAFT_SELECTED',
      point: { lat: 40.4, lng: -3.7 },
    })

    state = dailySessionReducer(state, {
      type: 'DAYKEY_CHANGED',
      dayKey: '2026-03-21',
    })

    expect(state).toEqual(createInitialDailySessionState('2026-03-21'))
  })

  it('restores the flag step from submitting to draft when submission fails', () => {
    let state = dailySessionReducer(createInitialDailySessionState('2026-03-20'), {
      type: 'BOOTSTRAP_SESSION',
      payload: {
        ...revealedPayload,
        bonusRounds: {
          ...revealedPayload.bonusRounds,
          capitalGuess: {
            status: 'answered',
            options: ['Madrid', 'Barcelona', 'Seville', 'Lisbon', 'Paris'],
            result: {
              answer: 'Madrid',
              isCorrect: true,
              correctAnswer: 'Madrid',
            },
          },
          capitalPlace: {
            status: 'answered',
            result: {
              guessPoint: { lat: 40.4, lng: -3.7 },
              actualPoint: { lat: 40.4, lng: -3.7 },
              distanceKm: 0,
              accuracyPercent: 100,
            },
          },
          flag: {
            status: 'available',
            options: ['ES', 'PT', 'IT', 'FR', 'AD', 'MC', 'SM', 'VA'],
            result: null,
          },
        },
      },
      drafts: null,
    })

    state = dailySessionReducer(state, {
      type: 'FLAG_DRAFT_SELECTED',
      answerIso2: 'PT',
    })

    state = dailySessionReducer(state, {
      type: 'FLAG_SUBMIT_STARTED',
    })

    state = dailySessionReducer(state, {
      type: 'FLAG_SUBMIT_FAILED',
      message: 'Unable to lock your guess right now.',
    })

    expect(state.bonusRounds.flag.status).toBe('draft')
    expect(state.bonusRounds.flag.draftAnswerIso2).toBe('PT')
    expect(state.ui.activeStep).toBe('flag')
    expect(state.ui.errorMessage).toBe('Unable to lock your guess right now.')
  })
})
