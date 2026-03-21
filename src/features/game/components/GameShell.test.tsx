import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import type { DailySessionState, GuessFeedback, MapPoint, ViewMode } from '../types'
import { GameShell } from './GameShell'

const mockSession = vi.hoisted(() => ({
  mainSelectedPoint: null as MapPoint | null,
  pointForPanel: null as MapPoint | null,
  feedback: null as GuessFeedback | null,
  hasGuessedToday: false,
  isSubmittingGuess: false,
  isSessionLoading: false,
  challengeErrorMessage: null as string | null,
  session: {
    dayKey: '2026-03-20',
    phase: 'ready-main',
    challenge: {
      targetCountryIso2: 'PT',
      targetCountryName: 'Portugal',
    },
    mainRound: {
      status: 'ready',
      selectedPoint: null,
      confirmedPoint: null,
      feedback: null,
    },
    bonusRounds: {
      capitalGuess: {
        status: 'locked',
        options: [],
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
      },
    },
    ui: {
      activeStep: 'daily-round',
      errorMessage: null,
    },
  } as DailySessionState,
}))

vi.mock('../hooks/useClientUserId', () => ({
  useClientUserId: () => 'client-id',
}))

vi.mock('../hooks/useViewPreference', () => ({
  useViewPreference: () => ({
    viewMode: 'map' as ViewMode,
    setViewMode: vi.fn(),
  }),
}))

vi.mock('../hooks/useDevCountryOverride', () => ({
  useDevCountryOverride: () => ({
    isDev: false,
    overrideIso2: '',
    setOverrideIso2: vi.fn(),
    countryOptions: [],
  }),
}))

vi.mock('../hooks/useDailySession', () => ({
  useDailySession: () => ({
    dayKey: '2026-03-20',
    session: mockSession.session,
    feedback: mockSession.feedback,
    mainSelectedPoint: mockSession.mainSelectedPoint,
    pointForPanel: mockSession.pointForPanel,
    hasGuessedToday: mockSession.hasGuessedToday,
    isSubmittingGuess: mockSession.isSubmittingGuess,
    isSessionLoading: mockSession.isSessionLoading,
    challengeErrorMessage: mockSession.challengeErrorMessage,
    targetCountry: 'Portugal',
    targetCountryIso2: 'PT',
    errorMessage: null,
    setMainSelectedPoint: vi.fn(),
    handleConfirmGuess: vi.fn(),
    handleResetGuess: vi.fn(),
    setCapitalGuessDraft: vi.fn(),
    submitCapitalGuess: vi.fn(),
    skipCapitalGuess: vi.fn(),
    setCapitalPlacementDraft: vi.fn(),
    resetCapitalPlacementDraft: vi.fn(),
    submitCapitalPlacement: vi.fn(),
    skipCapitalPlacement: vi.fn(),
  }),
}))

vi.mock('./MapView', () => ({
  MapView: () => <div>Map view</div>,
}))

vi.mock('./GlobeView', () => ({
  GlobeView: () => <div>Globe view</div>,
}))

vi.mock('./rendererLoaders', () => ({
  loadGameShell: vi.fn(),
  loadGlobeView: async () => ({
    GlobeView: () => <div>Globe view</div>,
    default: () => <div>Globe view</div>,
  }),
  loadMapView: async () => ({
    MapView: () => <div>Map view</div>,
    default: () => <div>Map view</div>,
  }),
}))

describe('GameShell action states', () => {
  beforeEach(() => {
    mockSession.mainSelectedPoint = null
    mockSession.pointForPanel = null
    mockSession.feedback = null
    mockSession.hasGuessedToday = false
    mockSession.isSubmittingGuess = false
    mockSession.isSessionLoading = false
    mockSession.challengeErrorMessage = null
    mockSession.session.mainRound.status = 'ready'
    mockSession.session.mainRound.selectedPoint = null
    mockSession.session.mainRound.confirmedPoint = null
    mockSession.session.mainRound.feedback = null
    mockSession.session.ui.activeStep = 'daily-round'
  })

  it('keeps the confirm action disabled before a pin is placed', () => {
    render(<GameShell />)

    expect(screen.queryByRole('tablist')).toBe(null)
    expect(
      screen.getByRole('button', { name: 'Lock my guess' }),
    ).toHaveProperty('disabled', true)
  })

  it('enables the confirm action after a pin is placed', () => {
    mockSession.mainSelectedPoint = { lat: 38.72, lng: -9.13 }
    mockSession.pointForPanel = mockSession.mainSelectedPoint

    render(<GameShell />)

    expect(
      screen.getByRole('button', { name: 'Lock my guess' }),
    ).toHaveProperty('disabled', false)
  })

  it('shows the locked action state after the guess is confirmed', () => {
    mockSession.mainSelectedPoint = { lat: 38.72, lng: -9.13 }
    mockSession.pointForPanel = mockSession.mainSelectedPoint
    mockSession.hasGuessedToday = true
    mockSession.session.mainRound.status = 'revealed'
    mockSession.feedback = {
      inside: true,
      distanceKm: 0,
      direction: 'On target',
      targetPoint: { lat: 38.72, lng: -9.13 },
      targetGeometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-10, 37],
            [-8, 37],
            [-8, 40],
            [-10, 40],
            [-10, 37],
          ],
        ],
      },
    }
    mockSession.session.mainRound.feedback = mockSession.feedback
    mockSession.session.ui.activeStep = 'capital-guess'

    render(<GameShell />)

    expect(screen.getByRole('tablist')).not.toBe(null)
    expect(screen.getByRole('tab', { name: /1\.\s*country/i }).getAttribute('aria-selected')).toBe(
      'false',
    )
    expect(screen.getByRole('tab', { name: /2\.\s*capital/i }).getAttribute('aria-selected')).toBe(
      'true',
    )
    expect(screen.getByRole('button', { name: 'Guess locked' })).toHaveProperty(
      'disabled',
      true,
    )
  })
})
