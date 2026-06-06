import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DailySessionState, GuessFeedback } from '../types'
import {
  clearStoredDailySession,
  getStoredDailySession,
  setStoredDailySession,
} from '../lib/localDailySession'
import { useDailySession } from './useDailySession'

const mocks = vi.hoisted(() => ({
  getDailySessionServerFn: vi.fn(),
  submitGuessServerFn: vi.fn(),
  submitCapitalGuessServerFn: vi.fn(),
  skipCapitalGuessServerFn: vi.fn(),
  submitCapitalPlacementServerFn: vi.fn(),
  skipCapitalPlacementServerFn: vi.fn(),
  submitFlagServerFn: vi.fn(),
  skipFlagServerFn: vi.fn(),
}))

vi.mock('./useCurrentDayKey', () => ({
  useCurrentDayKey: () => '2026-06-06',
}))

vi.mock('../server/functions', () => ({
  getDailySessionServerFn: (...args: unknown[]) =>
    mocks.getDailySessionServerFn(...args),
  submitGuessServerFn: (...args: unknown[]) =>
    mocks.submitGuessServerFn(...args),
  submitCapitalGuessServerFn: (...args: unknown[]) =>
    mocks.submitCapitalGuessServerFn(...args),
  skipCapitalGuessServerFn: (...args: unknown[]) =>
    mocks.skipCapitalGuessServerFn(...args),
  submitCapitalPlacementServerFn: (...args: unknown[]) =>
    mocks.submitCapitalPlacementServerFn(...args),
  skipCapitalPlacementServerFn: (...args: unknown[]) =>
    mocks.skipCapitalPlacementServerFn(...args),
  submitFlagServerFn: (...args: unknown[]) => mocks.submitFlagServerFn(...args),
  skipFlagServerFn: (...args: unknown[]) => mocks.skipFlagServerFn(...args),
}))

const feedback: GuessFeedback = {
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
}

const bootstrapPayload = {
  dayKey: '2026-06-06',
  challenge: {
    targetCountryIso2: 'PT',
    targetCountryName: 'Portugal',
  },
  bonusRounds: {
    capitalGuess: {
      options: ['Lisbon', 'Madrid', 'Paris'],
    },
    flag: {
      options: ['PT', 'ES', 'FR'],
    },
  },
}

function createStoredState(
  mainStatus: 'submitting' | 'revealed' = 'revealed',
): DailySessionState {
  return {
    dayKey: '2026-06-06',
    phase:
      mainStatus === 'submitting'
        ? 'submitting-main'
        : 'revealed-bonus-available',
    challenge: {
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    },
    mainRound: {
      status: mainStatus,
      selectedPoint: { lat: 38.72, lng: -9.13 },
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback: mainStatus === 'revealed' ? feedback : null,
    },
    bonusRounds: {
      capitalGuess: {
        status: mainStatus === 'revealed' ? 'answered' : 'locked',
        options: ['Lisbon', 'Madrid', 'Paris'],
        draftAnswer: null,
        answer: mainStatus === 'revealed' ? 'Lisbon' : null,
        isCorrect: mainStatus === 'revealed' ? true : null,
        correctAnswer: mainStatus === 'revealed' ? 'Lisbon' : null,
      },
      capitalPlace: {
        status: mainStatus === 'revealed' ? 'available' : 'locked',
        draftPoint: null,
        guessPoint: null,
        actualPoint: null,
        distanceKm: null,
        accuracyPercent: null,
      },
      flag: {
        status: 'locked',
        options: ['PT', 'ES', 'FR'],
        draftAnswerIso2: null,
        answerIso2: null,
        correctAnswerIso2: null,
        isCorrect: null,
      },
    },
    ui: {
      activeStep: mainStatus === 'revealed' ? 'capital-place' : 'daily-round',
      errorMessage: null,
    },
  }
}

function HookHarness() {
  const session = useDailySession({
    viewMode: 'map',
  })

  return (
    <div>
      <span data-testid="main-status">{session.session.mainRound.status}</span>
      <span data-testid="capital-answer">
        {session.session.bonusRounds.capitalGuess.answer ?? ''}
      </span>
      <span data-testid="capital-place-status">
        {session.session.bonusRounds.capitalPlace.status}
      </span>
      <span data-testid="flag-status">
        {session.session.bonusRounds.flag.status}
      </span>
      <button
        type="button"
        onClick={() =>
          session.setCapitalPlacementDraft({ lat: 38.7, lng: -9.1 })
        }
      >
        Draft placement
      </button>
      <button type="button" onClick={session.submitCapitalPlacement}>
        Submit placement
      </button>
    </div>
  )
}

describe('useDailySession local restore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    clearStoredDailySession()
    Object.values(mocks).forEach((mock) => mock.mockReset())
    mocks.getDailySessionServerFn.mockResolvedValue(bootstrapPayload)
  })

  it('restores completed progress from the current local session', async () => {
    setStoredDailySession(createStoredState())

    render(<HookHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('capital-answer').textContent).toBe('Lisbon')
      expect(screen.getByTestId('capital-place-status').textContent).toBe(
        'available',
      )
    })

    expect(mocks.getDailySessionServerFn).toHaveBeenCalledWith({
      data: {
        dayKey: '2026-06-06',
        overrideIso2: undefined,
      },
    })
  })

  it('unlocks and persists flag locally without a second bootstrap request', async () => {
    setStoredDailySession(createStoredState())
    mocks.submitCapitalPlacementServerFn.mockResolvedValue({
      status: 'answered',
      result: {
        guessPoint: { lat: 38.7, lng: -9.1 },
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: 4.2,
        accuracyPercent: 97,
      },
    })

    render(<HookHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('capital-place-status').textContent).toBe(
        'available',
      )
    })

    fireEvent.click(screen.getByRole('button', { name: 'Draft placement' }))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Submit placement' }))
    })

    await waitFor(() => {
      expect(screen.getByTestId('flag-status').textContent).toBe('available')
    })

    expect(mocks.getDailySessionServerFn).toHaveBeenCalledTimes(1)
    expect(
      getStoredDailySession('2026-06-06', 'PT')?.bonusRounds.capitalPlace
        .status,
    ).toBe('answered')
  })

  it('retries an interrupted main guess with the exact stored point', async () => {
    setStoredDailySession(createStoredState('submitting'))
    mocks.submitGuessServerFn.mockResolvedValue(feedback)

    render(<HookHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('main-status').textContent).toBe('revealed')
    })

    expect(mocks.submitGuessServerFn).toHaveBeenCalledWith({
      data: {
        dayKey: '2026-06-06',
        lat: 38.72,
        lng: -9.13,
        viewMode: 'map',
        overrideIso2: undefined,
      },
    })
    expect(getStoredDailySession('2026-06-06', 'PT')?.mainRound.status).toBe(
      'revealed',
    )
  })
})
