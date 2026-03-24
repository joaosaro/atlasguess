import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import type { DailySessionState, GuessFeedback, MapPoint, ViewMode } from '../types'
import { GameShell } from './GameShell'

const mockDevOverride = vi.hoisted(() => ({
  isDev: false,
  overrideIso2: '',
  setOverrideIso2: vi.fn(),
  countryOptions: [],
  resetNonce: 0,
  resetLocalGuess: vi.fn(),
}))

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

const mockUseDailySession = vi.hoisted(() => vi.fn())
const mockUseRequiredStorage = vi.hoisted(() => vi.fn())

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
  useDevCountryOverride: () => mockDevOverride,
}))

vi.mock('../hooks/useRequiredStorage', () => ({
  useRequiredStorage: () => mockUseRequiredStorage(),
}))

vi.mock('../hooks/useDailySession', () => ({
  useDailySession: mockUseDailySession,
}))

vi.mock('./MapView', () => ({
  MapView: () => <div>Map view</div>,
}))

vi.mock('./GlobeView', () => ({
  GlobeView: () => <div>Globe view</div>,
}))

describe('GameShell action states', () => {
  const scrollIntoView = vi.fn()

  beforeEach(() => {
    scrollIntoView.mockReset()
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    mockUseDailySession.mockImplementation((options: { resetNonce?: number }) => ({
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
      resetNonce: options.resetNonce,
    }))
    mockUseDailySession.mockClear()
    mockUseRequiredStorage.mockReset()
    mockUseRequiredStorage.mockReturnValue({
      isStorageAvailable: true,
      requiresStorage: true,
    })
    mockDevOverride.resetNonce = 0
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

  it('forwards the dev reset nonce into the daily session hook', () => {
    mockDevOverride.resetNonce = 3

    render(<GameShell />)

    expect(mockUseDailySession).toHaveBeenCalledWith(
      expect.objectContaining({ resetNonce: 3 }),
    )
  })

  it('blocks gameplay when required browser storage is unavailable', () => {
    mockUseRequiredStorage.mockReturnValue({
      isStorageAvailable: false,
      requiresStorage: true,
    })

    render(<GameShell />)

    expect(
      screen.getByRole('heading', {
        name: 'AtlasGuess requires browser storage to play',
      }),
    ).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Lock my guess' })).toBe(null)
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

  it('shows a CTA to continue after the guess is confirmed', () => {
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
    mockSession.session.bonusRounds.capitalGuess.status = 'available'
    mockSession.session.bonusRounds.capitalGuess.options = ['Lisbon', 'Porto', 'Madrid']
    mockSession.session.ui.activeStep = 'capital-guess'

    render(<GameShell />)

    expect(screen.getByRole('tablist')).not.toBe(null)
    expect(screen.getByRole('tab', { name: /1\.\s*country/i }).getAttribute('aria-selected')).toBe(
      'true',
    )
    expect(screen.getByRole('tab', { name: /2\.\s*capital/i }).getAttribute('aria-selected')).toBe(
      'false',
    )
    expect(
      screen.getByText((_, element) =>
        element?.textContent === 'Click Capital in the step bar to continue.',
      ),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: '↓ Jump to Capital guess ↓' })).toBeTruthy()
  })

  it('uses the CTA to move to the next unlocked step', () => {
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
    mockSession.session.bonusRounds.capitalGuess.status = 'available'
    mockSession.session.bonusRounds.capitalGuess.options = ['Lisbon', 'Porto', 'Madrid']

    render(<GameShell />)

    fireEvent.click(screen.getByRole('button', { name: '↓ Jump to Capital guess ↓' }))

    expect(screen.getByRole('tab', { name: /2\.\s*capital/i }).getAttribute('aria-selected')).toBe(
      'true',
    )
    expect(scrollIntoView).toHaveBeenCalled()
  })

  it('replaces the step 2 submit action with a jump to step 3 CTA', () => {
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
    mockSession.session.bonusRounds.capitalGuess.status = 'answered'
    mockSession.session.bonusRounds.capitalGuess.options = ['Lisbon', 'Porto', 'Madrid']
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalPlace.status = 'available'
    mockSession.session.ui.activeStep = 'capital-place'

    render(<GameShell />)

    fireEvent.click(screen.getByRole('tab', { name: /2\.\s*capital/i }))

    expect(screen.queryByRole('button', { name: 'Submit answer' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '↑ Jump to step 3 ↑' }))

    expect(screen.getByRole('tab', { name: /3\.\s*place it/i }).getAttribute('aria-selected')).toBe(
      'true',
    )
    expect(scrollIntoView).toHaveBeenCalled()
  })
})
