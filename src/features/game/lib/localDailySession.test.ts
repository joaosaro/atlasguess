import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DailySessionState } from '../types'
import {
  DAILY_SESSION_STORAGE_KEY,
  clearLegacyStorageKeys,
  getStoredDailySession,
  setStoredDailySession,
} from './localDailySession'

function createStoredState(): DailySessionState {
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
      feedback: {
        inside: true,
        distanceKm: 0,
        direction: 'On target',
        targetPoint: { lat: 38.72, lng: -9.13 },
        targetGeometry: {
          type: 'Polygon',
          coordinates: [
            [
              [-9.5, 38.5],
              [-8.5, 38.5],
              [-8.5, 39],
              [-9.5, 38.5],
            ],
          ],
        },
      },
    },
    bonusRounds: {
      capitalGuess: {
        status: 'answered',
        options: ['Lisbon', 'Madrid'],
        draftAnswer: null,
        answer: 'Lisbon',
        isCorrect: true,
        correctAnswer: 'Lisbon',
      },
      capitalPlace: {
        status: 'draft',
        draftPoint: { lat: 38.7, lng: -9.1 },
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
      },
      flag: {
        status: 'locked',
        options: ['PT', 'ES'],
        draftAnswerIso2: null,
        answerIso2: null,
        correctAnswerIso2: null,
        isCorrect: null,
      },
    },
    ui: {
      activeStep: 'capital-place',
      errorMessage: null,
    },
  }
}

describe('local daily session storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('round trips a valid current-day session', () => {
    const state = createStoredState()

    expect(setStoredDailySession(state)).toBe(true)
    expect(getStoredDailySession('2026-06-06', 'PT')).toEqual(state)
  })

  it('rejects sessions from another local day or target', () => {
    setStoredDailySession(createStoredState())

    expect(getStoredDailySession('2026-06-07', 'PT')).toBeNull()
    expect(getStoredDailySession('2026-06-06', 'ES')).toBeNull()
  })

  it('rejects malformed and impossible progression state', () => {
    window.localStorage.setItem(DAILY_SESSION_STORAGE_KEY, '{bad json')
    expect(getStoredDailySession('2026-06-06', 'PT')).toBeNull()

    const impossible = createStoredState()
    impossible.mainRound.status = 'ready'
    impossible.mainRound.confirmedPoint = null
    impossible.mainRound.feedback = null

    window.localStorage.setItem(
      DAILY_SESSION_STORAGE_KEY,
      JSON.stringify({ version: 2, state: impossible }),
    )

    expect(getStoredDailySession('2026-06-06', 'PT')).toBeNull()
  })

  it('returns false when the browser cannot persist the session', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(setStoredDailySession(createStoredState())).toBe(false)
  })

  it('round trips bonus skip submissions without draft answers', () => {
    const state = createStoredState()
    state.bonusRounds.capitalGuess = {
      status: 'submitting',
      options: ['Lisbon', 'Madrid'],
      draftAnswer: null,
      answer: null,
      isCorrect: null,
      correctAnswer: null,
    }
    state.bonusRounds.capitalPlace = {
      status: 'locked',
      draftPoint: null,
      guessPoint: null,
      actualPoint: null,
      distanceKm: null,
      accuracyPercent: null,
    }
    state.bonusRounds.flag = {
      status: 'locked',
      options: ['PT', 'ES'],
      draftAnswerIso2: null,
      answerIso2: null,
      correctAnswerIso2: null,
      isCorrect: null,
    }
    state.ui.activeStep = 'capital-guess'

    expect(setStoredDailySession(state)).toBe(true)
    expect(getStoredDailySession('2026-06-06', 'PT')).toEqual(state)
  })

  it('removes legacy gameplay and consent keys without clearing preferences', () => {
    window.localStorage.setItem('atlasguess:clientUserId', 'legacy-user')
    window.localStorage.setItem('atlasguess:dailyGuess', 'legacy-guess')
    window.localStorage.setItem('atlasguess:bonusDrafts', 'legacy-bonus')
    window.localStorage.setItem(
      'atlasguess:consentPreferences',
      'legacy-consent',
    )
    window.localStorage.setItem('atlasguess:viewMode', 'globe')
    window.localStorage.setItem('atlasguess:locale', 'pt')

    clearLegacyStorageKeys()
    clearLegacyStorageKeys()

    expect(window.localStorage.getItem('atlasguess:clientUserId')).toBeNull()
    expect(window.localStorage.getItem('atlasguess:dailyGuess')).toBeNull()
    expect(window.localStorage.getItem('atlasguess:bonusDrafts')).toBeNull()
    expect(
      window.localStorage.getItem('atlasguess:consentPreferences'),
    ).toBeNull()
    expect(window.localStorage.getItem('atlasguess:viewMode')).toBe('globe')
    expect(window.localStorage.getItem('atlasguess:locale')).toBe('pt')
  })
})
