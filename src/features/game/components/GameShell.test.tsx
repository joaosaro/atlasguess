import { act, fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import type {
  CountryGeometry,
  DailySessionState,
  GuessFeedback,
  MapPoint,
} from '../types'
import { STORAGE_KEYS } from '../lib/localStorage'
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
      activeStep: 'daily-round',
      errorMessage: null,
    },
  } as DailySessionState,
}))

const mockUseDailySession = vi.hoisted(() => vi.fn())
const mockUseRequiredStorage = vi.hoisted(() => vi.fn())
const mockRendererLoaders = vi.hoisted(() => ({
  loadLeafletModule: vi.fn(() => Promise.resolve()),
}))
const mockMapView = vi.hoisted(() => vi.fn())

vi.mock('../hooks/useDevCountryOverride', () => ({
  useDevCountryOverride: () => mockDevOverride,
}))

vi.mock('../hooks/useRequiredStorage', () => ({
  useRequiredStorage: () => mockUseRequiredStorage(),
}))

vi.mock('../hooks/useDailySession', () => ({
  useDailySession: mockUseDailySession,
}))

vi.mock('../lib/rendererModules', () => mockRendererLoaders)

vi.mock('./MapView', () => ({
  MapView: (props: unknown) => {
    mockMapView(props)
    return <div>Map view</div>
  },
}))


describe('GameShell action states', () => {
  const scrollIntoView = vi.fn()
  const focus = vi.fn()
  let reducedMotionMatches = false

  beforeEach(() => {
    vi.useFakeTimers()
    window.localStorage.clear()
    scrollIntoView.mockReset()
    focus.mockReset()
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    })
    Object.defineProperty(HTMLElement.prototype, 'focus', {
      configurable: true,
      value: focus,
    })
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches:
          query === '(prefers-reduced-motion: reduce)'
            ? reducedMotionMatches
            : false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })
    mockUseDailySession.mockImplementation(
      (options: { resetNonce?: number }) => ({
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
        setFlagDraft: vi.fn(),
        submitFlagAnswer: vi.fn(),
        skipFlag: vi.fn(),
        resetNonce: options.resetNonce,
      }),
    )
    mockUseDailySession.mockClear()
    mockUseRequiredStorage.mockReset()
    mockUseRequiredStorage.mockReturnValue({
      isStorageAvailable: true,
      requiresStorage: true,
    })
    mockRendererLoaders.loadLeafletModule.mockClear()
    mockMapView.mockClear()
    mockDevOverride.resetNonce = 0
    mockSession.mainSelectedPoint = null
    mockSession.pointForPanel = null
    mockSession.feedback = null
    mockSession.hasGuessedToday = false
    mockSession.isSubmittingGuess = false
    mockSession.isSessionLoading = false
    mockSession.challengeErrorMessage = null
    mockSession.session.phase = 'ready-main'
    mockSession.session.mainRound.status = 'ready'
    mockSession.session.mainRound.selectedPoint = null
    mockSession.session.mainRound.confirmedPoint = null
    mockSession.session.mainRound.feedback = null
    mockSession.session.ui.activeStep = 'daily-round'
    mockSession.session.bonusRounds.capitalGuess.status = 'locked'
    mockSession.session.bonusRounds.capitalGuess.options = []
    mockSession.session.bonusRounds.capitalGuess.answer = null
    mockSession.session.bonusRounds.capitalGuess.isCorrect = null
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = null
    mockSession.session.bonusRounds.capitalPlace.status = 'locked'
    mockSession.session.bonusRounds.capitalPlace.draftPoint = null
    mockSession.session.bonusRounds.capitalPlace.guessPoint = null
    mockSession.session.bonusRounds.capitalPlace.actualPoint = null
    mockSession.session.bonusRounds.capitalPlace.distanceKm = null
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = null
    mockSession.session.bonusRounds.flag.status = 'locked'
    mockSession.session.bonusRounds.flag.options = []
    mockSession.session.bonusRounds.flag.answerIso2 = null
    mockSession.session.bonusRounds.flag.correctAnswerIso2 = null
    mockSession.session.bonusRounds.flag.isCorrect = null
    reducedMotionMatches = false
  })

  afterEach(() => {
    act(() => {
      vi.runOnlyPendingTimers()
    })
    vi.useRealTimers()
  })

  it('forwards the dev reset nonce into the daily session hook', () => {
    mockDevOverride.resetNonce = 3

    render(<GameShell />)

    expect(mockUseDailySession).toHaveBeenCalledWith(
      expect.objectContaining({ resetNonce: 3 }),
    )
  })

  it('uses the map for Country without exposing a renderer toggle', () => {
    render(<GameShell />)

    expect(screen.getByText('Map view')).toBeTruthy()
    expect(screen.queryByText('Globe view')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Globe' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Map' })).toBeNull()
    expect(
      screen.getAllByText(
        'Place one pin on the map, then lock in your only guess for today.',
      ),
    ).toHaveLength(2)
    expect(mockUseDailySession).toHaveBeenCalledWith(
      expect.objectContaining({ viewMode: 'map' }),
    )
    expect(mockMapView).toHaveBeenCalledWith(
      expect.objectContaining({
        focusGeometry: null,
        showBorders: true,
      }),
    )

    const bordersGroup = screen.getByRole('group', { name: 'Map borders' })
    const bordersOn = screen.getByRole('button', { name: 'On' })
    const bordersOff = screen.getByRole('button', { name: 'Off' })

    expect(screen.getByText('Map borders')).toBeTruthy()
    expect(bordersGroup).toBeTruthy()
    expect(bordersOn.getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(bordersOff)

    expect(bordersOff.getAttribute('aria-pressed')).toBe('true')
    expect(window.localStorage.getItem(STORAGE_KEYS.mapBorders)).toBe('off')
    expect(mockMapView).toHaveBeenLastCalledWith(
      expect.objectContaining({ showBorders: false }),
    )
  })

  it('uses the map for Place It', () => {
    const targetGeometry: CountryGeometry = {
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
    }
    mockSession.hasGuessedToday = true
    mockSession.feedback = {
      inside: true,
      distanceKm: 0,
      direction: 'On target',
      targetPoint: { lat: 38.72, lng: -9.13 },
      targetGeometry,
    }
    mockSession.session.mainRound.status = 'revealed'
    mockSession.session.mainRound.feedback = mockSession.feedback
    mockSession.session.bonusRounds.capitalGuess.status = 'answered'
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalPlace.status = 'available'
    mockSession.session.ui.activeStep = 'capital-place'

    render(<GameShell />)

    fireEvent.click(screen.getByRole('tab', { name: /3\.\s*place it/i }))

    expect(screen.queryByText('Globe view')).toBeNull()
    expect(screen.getByLabelText('Map')).toBeTruthy()
    expect(mockMapView).toHaveBeenCalledWith(
      expect.objectContaining({ focusGeometry: targetGeometry }),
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
    expect(
      screen.getByText(
        /save today's progress and restore your current session/i,
      ),
    ).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Lock my guess' })).toBe(null)
  })

  it('keeps the confirm action disabled before a pin is placed', () => {
    render(<GameShell />)

    expect(screen.getByRole('tablist')).toBeTruthy()
    expect(
      screen.getByRole('tab', { name: /2\.\s*capital.*locked/i }),
    ).toHaveProperty('disabled', true)
    expect(
      screen.getByRole('tab', { name: /3\.\s*place it.*locked/i }),
    ).toHaveProperty('disabled', true)
    expect(
      screen.getByRole('tab', { name: /4\.\s*flag.*locked/i }),
    ).toHaveProperty('disabled', true)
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

  it('keeps Country active after confirmation and advances through its bottom CTA', () => {
    mockSession.mainSelectedPoint = { lat: 38.72, lng: -9.13 }
    mockSession.pointForPanel = mockSession.mainSelectedPoint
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

    const { rerender } = render(<GameShell />)

    mockSession.hasGuessedToday = true
    mockSession.session.mainRound.status = 'revealed'
    mockSession.session.mainRound.feedback = mockSession.feedback
    mockSession.session.bonusRounds.capitalGuess.status = 'available'
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]
    mockSession.session.ui.activeStep = 'capital-guess'

    rerender(<GameShell />)

    expect(
      screen
        .getByRole('tab', { name: /1\.\s*country/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      screen
        .getByRole('tab', { name: /2\.\s*capital/i })
        .getAttribute('aria-selected'),
    ).toBe('false')
    expect(screen.queryByText('What is the capital of Portugal?')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Continue to Capital' }))

    expect(
      screen
        .getByRole('tab', { name: /2\.\s*capital/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(screen.getByText('What is the capital of Portugal?')).toBeTruthy()
    expect(screen.queryByText('Map view')).toBeNull()
    expect(scrollIntoView).not.toHaveBeenCalled()
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it('keeps step 3 active when the session unlocks step 4 after capital placement', () => {
    mockSession.mainSelectedPoint = { lat: 38.72, lng: -9.13 }
    mockSession.pointForPanel = mockSession.mainSelectedPoint
    mockSession.hasGuessedToday = true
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
    mockSession.session.mainRound.status = 'revealed'
    mockSession.session.mainRound.feedback = mockSession.feedback
    mockSession.session.bonusRounds.capitalGuess.status = 'answered'
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalPlace.status = 'available'
    mockSession.session.bonusRounds.capitalPlace.actualPoint = null
    mockSession.session.bonusRounds.capitalPlace.guessPoint = null
    mockSession.session.bonusRounds.capitalPlace.distanceKm = null
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = null
    mockSession.session.bonusRounds.flag.status = 'locked'
    mockSession.session.bonusRounds.flag.options = []
    mockSession.session.ui.activeStep = 'capital-place'

    const { rerender } = render(<GameShell />)

    fireEvent.click(screen.getByRole('tab', { name: /3\.\s*place it/i }))

    mockSession.session.bonusRounds.capitalPlace.status = 'answered'
    mockSession.session.bonusRounds.capitalPlace.actualPoint = {
      lat: 38.7223,
      lng: -9.1393,
    }
    mockSession.session.bonusRounds.capitalPlace.guessPoint = {
      lat: 38.72,
      lng: -9.13,
    }
    mockSession.session.bonusRounds.capitalPlace.distanceKm = 1.1
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = 98
    mockSession.session.bonusRounds.flag.status = 'available'
    mockSession.session.bonusRounds.flag.options = [
      'PT',
      'ES',
      'FR',
      'IT',
      'AD',
      'MC',
      'SM',
      'VA',
    ]
    mockSession.session.ui.activeStep = 'flag'

    rerender(<GameShell />)

    expect(
      screen
        .getByRole('tab', { name: /3\.\s*place it/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      screen
        .getByRole('tab', { name: /4\.\s*flag/i })
        .getAttribute('aria-selected'),
    ).toBe('false')
    expect(
      screen.getByRole('button', { name: 'Continue to Flag' }),
    ).toBeTruthy()
  })

  it('restores the next unfinished reachable step', () => {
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
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]
    mockSession.session.ui.activeStep = 'capital-guess'

    render(<GameShell />)

    expect(
      screen
        .getByRole('tab', { name: /2\.\s*capital/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(screen.getByText('What is the capital of Portugal?')).toBeTruthy()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('uses the Capital result CTA to open Place It without scrolling', () => {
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
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalPlace.status = 'available'
    mockSession.session.ui.activeStep = 'capital-place'

    render(<GameShell />)

    fireEvent.click(screen.getByRole('tab', { name: /2\.\s*capital/i }))

    expect(screen.queryByRole('button', { name: 'Submit answer' })).toBeNull()

    fireEvent.click(
      screen.getByRole('button', { name: 'Continue to Place It' }),
    )

    expect(
      screen
        .getByRole('tab', { name: /3\.\s*place it/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(screen.getByLabelText('Map')).toBeTruthy()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('keeps step 2 active when step 3 unlocks after the capital answer resolves', () => {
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
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]
    mockSession.session.bonusRounds.capitalPlace.status = 'locked'
    mockSession.session.ui.activeStep = 'capital-guess'

    const { rerender } = render(<GameShell />)

    fireEvent.click(screen.getByRole('tab', { name: /2\.\s*capital/i }))

    mockSession.session.bonusRounds.capitalGuess.status = 'answered'
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalPlace.status = 'available'
    mockSession.session.ui.activeStep = 'capital-place'

    rerender(<GameShell />)

    expect(
      screen
        .getByRole('tab', { name: /2\.\s*capital/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      screen
        .getByRole('tab', { name: /3\.\s*place it/i })
        .getAttribute('aria-selected'),
    ).toBe('false')
    expect(
      screen.getByRole('button', { name: 'Continue to Place It' }),
    ).toBeTruthy()
  })

  it('uses the Place It result CTA to open Flag', () => {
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
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalPlace.status = 'answered'
    mockSession.session.bonusRounds.capitalPlace.actualPoint = {
      lat: 38.7223,
      lng: -9.1393,
    }
    mockSession.session.bonusRounds.capitalPlace.distanceKm = 12.2
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = 88
    mockSession.session.bonusRounds.flag.status = 'available'
    mockSession.session.bonusRounds.flag.options = [
      'PT',
      'ES',
      'FR',
      'IT',
      'AD',
      'MC',
      'SM',
      'VA',
    ]

    render(<GameShell />)

    fireEvent.click(screen.getByRole('tab', { name: /3\.\s*place it/i }))

    expect(
      screen.queryByRole('button', { name: 'Submit placement' }),
    ).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Continue to Flag' }))

    expect(
      screen
        .getByRole('tab', { name: /4\.\s*flag/i })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      screen.getByRole('heading', {
        name: 'Which flag belongs to Portugal?',
      }),
    ).toBeTruthy()
  })

  it('opens the recap from Flag and exits it when a completed step is selected', () => {
    mockSession.hasGuessedToday = true
    mockSession.session.phase = 'revealed-bonus-complete'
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
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true
    mockSession.session.bonusRounds.capitalPlace.status = 'answered'
    mockSession.session.bonusRounds.capitalPlace.actualPoint = {
      lat: 38.7223,
      lng: -9.1393,
    }
    mockSession.session.bonusRounds.capitalPlace.distanceKm = 12.2
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = 88
    mockSession.session.bonusRounds.flag.status = 'answered'
    mockSession.session.bonusRounds.flag.options = [
      'PT',
      'ES',
      'FR',
      'IT',
      'AD',
      'MC',
      'SM',
      'VA',
    ]
    mockSession.session.bonusRounds.flag.answerIso2 = 'PT'
    mockSession.session.bonusRounds.flag.correctAnswerIso2 = 'PT'
    mockSession.session.bonusRounds.flag.isCorrect = true

    render(<GameShell />)

    expect(screen.getByRole('button', { name: 'View results' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Skip bonus' })).toBeNull()
    expect(screen.queryByText('All four results')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'View results' }))

    expect(screen.queryByRole('button', { name: 'View results' })).toBeNull()
    expect(screen.getByText('All four results')).toBeTruthy()
    expect(
      screen.queryByRole('heading', {
        name: 'Which flag belongs to Portugal?',
      }),
    ).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /1\.\s*country/i }))

    expect(screen.queryByText('All four results')).toBeNull()
    expect(screen.getByRole('tabpanel')).toHaveProperty(
      'id',
      'daily-step-panel-daily-round',
    )
  })

  it('fires confetti once when step 1 becomes correct', () => {
    const { rerender } = render(<GameShell />)

    expect(screen.queryByTestId('celebration-burst')).toBeNull()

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
    mockSession.session.bonusRounds.capitalGuess.options = [
      'Lisbon',
      'Porto',
      'Madrid',
    ]

    act(() => {
      rerender(<GameShell />)
    })

    expect(screen.getByTestId('celebration-burst')).toBeTruthy()

    act(() => {
      rerender(<GameShell />)
    })
    expect(screen.getByTestId('celebration-burst')).toBeTruthy()

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(screen.queryByTestId('celebration-burst')).toBeNull()
  })

  it('does not fire confetti for an incorrect country guess', () => {
    const { rerender } = render(<GameShell />)

    mockSession.hasGuessedToday = true
    mockSession.session.mainRound.status = 'revealed'
    mockSession.feedback = {
      inside: false,
      distanceKm: 241.2,
      direction: 'NE',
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

    act(() => {
      rerender(<GameShell />)
    })

    expect(screen.queryByTestId('celebration-burst')).toBeNull()
  })

  it('fires confetti when step 3 becomes excellent', () => {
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
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true

    const { rerender } = render(<GameShell />)

    expect(screen.queryByTestId('celebration-burst')).toBeNull()

    mockSession.session.bonusRounds.capitalPlace.status = 'answered'
    mockSession.session.bonusRounds.capitalPlace.distanceKm = 18.4
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = 91

    act(() => {
      rerender(<GameShell />)
    })

    expect(screen.getByTestId('celebration-burst')).toBeTruthy()
  })

  it('does not fire step 3 confetti below the excellence threshold', () => {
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
    mockSession.session.bonusRounds.capitalGuess.answer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.correctAnswer = 'Lisbon'
    mockSession.session.bonusRounds.capitalGuess.isCorrect = true

    const { rerender } = render(<GameShell />)

    mockSession.session.bonusRounds.capitalPlace.status = 'answered'
    mockSession.session.bonusRounds.capitalPlace.distanceKm = 82.7
    mockSession.session.bonusRounds.capitalPlace.accuracyPercent = 64

    act(() => {
      rerender(<GameShell />)
    })

    expect(screen.queryByTestId('celebration-burst')).toBeNull()
  })

  it('suppresses confetti when reduced motion is enabled', () => {
    reducedMotionMatches = true
    const { rerender } = render(<GameShell />)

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

    rerender(<GameShell />)

    expect(screen.queryByTestId('celebration-burst')).toBeNull()
  })
})
