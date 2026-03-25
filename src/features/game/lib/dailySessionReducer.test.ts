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
      },
    })

    expect(state.bonusRounds.capitalGuess.status).toBe('draft')
    expect(state.bonusRounds.capitalPlace.status).toBe('locked')
    expect(state.ui.activeStep).toBe('capital-guess')
  })

  it('resets previous bonus progression on day rollover', () => {
    let state = dailySessionReducer(createInitialDailySessionState('2026-03-20'), {
      type: 'BOOTSTRAP_SESSION',
      payload: revealedPayload,
      drafts: null,
    })

    state = dailySessionReducer(state, {
      type: 'CAPITAL_GUESS_SUBMIT_SUCCEEDED',
      result: {
        answer: 'Madrid',
        isCorrect: true,
        correctAnswer: 'Madrid',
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

  it('unlocks bonus rounds again when a bonus submission fails', () => {
    let state = dailySessionReducer(createInitialDailySessionState('2026-03-20'), {
      type: 'BOOTSTRAP_SESSION',
      payload: revealedPayload,
      drafts: {
        capitalGuessDraft: 'Madrid',
        capitalPlacementDraft: null,
      },
    })

    state = dailySessionReducer(state, {
      type: 'CAPITAL_GUESS_SUBMIT_STARTED',
    })
    state = dailySessionReducer(state, {
      type: 'SET_ERROR',
      message: 'Temporary failure',
    })

    expect(state.bonusRounds.capitalGuess.status).toBe('draft')
    expect(state.ui.errorMessage).toBe('Temporary failure')

    state = dailySessionReducer(state, {
      type: 'CAPITAL_GUESS_SUBMIT_SUCCEEDED',
      result: {
        answer: 'Madrid',
        isCorrect: true,
        correctAnswer: 'Madrid',
      },
    })
    state = dailySessionReducer(state, {
      type: 'CAPITAL_PLACEMENT_DRAFT_SELECTED',
      point: { lat: 40.4, lng: -3.7 },
    })
    state = dailySessionReducer(state, {
      type: 'CAPITAL_PLACEMENT_SUBMIT_STARTED',
    })
    state = dailySessionReducer(state, {
      type: 'SET_ERROR',
      message: 'Temporary failure',
    })

    expect(state.bonusRounds.capitalPlace.status).toBe('draft')
    expect(state.bonusRounds.capitalPlace.draftPoint).toEqual({
      lat: 40.4,
      lng: -3.7,
    })
  })
})
