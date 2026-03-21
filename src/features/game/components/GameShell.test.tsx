import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import type { GuessFeedback, MapPoint, ViewMode } from '../types'
import { GameShell } from './GameShell'

const mockSession = vi.hoisted(() => ({
  selectedPoint: null as MapPoint | null,
  pointForPanel: null as MapPoint | null,
  feedback: null as GuessFeedback | null,
  hasGuessedToday: false,
  isGuessConfirmed: false,
  isSubmittingGuess: false,
  isChallengeLoading: false,
  isGuessStatusLoading: false,
  challengeErrorMessage: null as string | null,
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

vi.mock('../hooks/useGameSession', () => ({
  useGameSession: () => ({
    dayKey: '2026-03-20',
    feedback: mockSession.feedback,
    selectedPoint: mockSession.selectedPoint,
    confirmedPoint: mockSession.selectedPoint,
    pointForPanel: mockSession.pointForPanel,
    hasGuessedToday: mockSession.hasGuessedToday,
    isGuessConfirmed: mockSession.isGuessConfirmed,
    isSubmittingGuess: mockSession.isSubmittingGuess,
    isChallengeLoading: mockSession.isChallengeLoading,
    isGuessStatusLoading: mockSession.isGuessStatusLoading,
    challengeErrorMessage: mockSession.challengeErrorMessage,
    targetCountry: 'Portugal',
    targetCountryIso2: 'PT',
    setSelectedPoint: vi.fn(),
    handleConfirmGuess: vi.fn(),
    handleResetGuess: vi.fn(),
  }),
}))

vi.mock('./MapView', () => ({
  MapView: () => <div>Map view</div>,
}))

vi.mock('./GlobeView', () => ({
  GlobeView: () => <div>Globe view</div>,
}))

describe('GameShell action states', () => {
  beforeEach(() => {
    mockSession.selectedPoint = null
    mockSession.pointForPanel = null
    mockSession.feedback = null
    mockSession.hasGuessedToday = false
    mockSession.isGuessConfirmed = false
    mockSession.isSubmittingGuess = false
    mockSession.isChallengeLoading = false
    mockSession.isGuessStatusLoading = false
    mockSession.challengeErrorMessage = null
  })

  it('keeps the confirm action disabled before a pin is placed', () => {
    render(<GameShell />)

    expect(
      screen.getByRole('button', { name: 'Lock my guess' }),
    ).toHaveProperty('disabled', true)
  })

  it('enables the confirm action after a pin is placed', () => {
    mockSession.selectedPoint = { lat: 38.72, lng: -9.13 }
    mockSession.pointForPanel = mockSession.selectedPoint

    render(<GameShell />)

    expect(
      screen.getByRole('button', { name: 'Lock my guess' }),
    ).toHaveProperty('disabled', false)
  })

  it('shows the locked action state after the guess is confirmed', () => {
    mockSession.selectedPoint = { lat: 38.72, lng: -9.13 }
    mockSession.pointForPanel = mockSession.selectedPoint
    mockSession.hasGuessedToday = true
    mockSession.isGuessConfirmed = true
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

    render(<GameShell />)

    expect(screen.getByRole('button', { name: 'Guess locked' })).toHaveProperty(
      'disabled',
      true,
    )
  })
})
