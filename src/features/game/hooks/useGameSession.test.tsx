import { act, render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import type { GuessFeedback } from '../types'
import { useGameSession } from './useGameSession'

const mockGetStoredDailyGuess = vi.fn()
const mockSetStoredDailyGuess = vi.fn()
const mockClearStoredDailyGuess = vi.fn()
const mockChallengeServerFn = vi.fn()
const mockGuessStatusServerFn = vi.fn()
const mockSubmitGuessServerFn = vi.fn()

vi.mock('./useCurrentDayKey', () => ({
  useCurrentDayKey: () => '2026-03-20',
}))

vi.mock('../lib/localStorage', () => ({
  getStoredDailyGuess: (...args: unknown[]) => mockGetStoredDailyGuess(...args),
  setStoredDailyGuess: (...args: unknown[]) => mockSetStoredDailyGuess(...args),
  clearStoredDailyGuess: () => mockClearStoredDailyGuess(),
}))

vi.mock('../server/functions', () => ({
  getDailyChallengeServerFn: (...args: unknown[]) => mockChallengeServerFn(...args),
  getGuessStatusServerFn: (...args: unknown[]) => mockGuessStatusServerFn(...args),
  submitGuessServerFn: (...args: unknown[]) => mockSubmitGuessServerFn(...args),
}))

function SessionHarness() {
  const session = useGameSession({
    clientUserId: 'client-id',
    viewMode: 'map',
    overrideIso2: null,
  })

  return (
    <div>
      <span data-testid="dayKey">{session.dayKey}</span>
      <span data-testid="selected">
        {session.selectedPoint
          ? `${session.selectedPoint.lat},${session.selectedPoint.lng}`
          : 'none'}
      </span>
      <span data-testid="feedback">
        {session.feedback ? session.feedback.direction : 'none'}
      </span>
      <span data-testid="confirmed">
        {session.isGuessConfirmed ? 'yes' : 'no'}
      </span>
      <span data-testid="submitting">
        {session.isSubmittingGuess ? 'yes' : 'no'}
      </span>
      <button
        type="button"
        onClick={() => session.setSelectedPoint({ lat: 38.72, lng: -9.13 })}
      >
        select
      </button>
      <button type="button" onClick={session.handleConfirmGuess}>
        confirm
      </button>
    </div>
  )
}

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

describe('useGameSession', () => {
  beforeEach(() => {
    mockGetStoredDailyGuess.mockReturnValue(null)
    mockSetStoredDailyGuess.mockReset()
    mockClearStoredDailyGuess.mockReset()
    mockChallengeServerFn.mockResolvedValue({
      targetCountryName: 'Spain',
      targetCountryIso2: 'ES',
    })
    mockGuessStatusServerFn.mockResolvedValue({
      hasGuessed: false,
      confirmedPoint: null,
      feedback: null,
    })
    mockSubmitGuessServerFn.mockResolvedValue(feedback)
  })

  it('recovers a pending stored guess and resolves it', async () => {
    mockGetStoredDailyGuess.mockReturnValue({
      status: 'pending',
      clientUserId: 'client-id',
      dayKey: '2026-03-20',
      confirmedPoint: { lat: 38.72, lng: -9.13 },
    })

    render(<SessionHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('confirmed').textContent).toBe('yes')
      expect(screen.getByTestId('feedback').textContent).toBe('NE')
    })

    expect(mockSubmitGuessServerFn).toHaveBeenCalledTimes(1)
    expect(mockSetStoredDailyGuess).toHaveBeenCalledWith({
      status: 'resolved',
      clientUserId: 'client-id',
      dayKey: '2026-03-20',
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback,
    })
  })

  it('rolls back to ready when confirm submission fails', async () => {
    mockSubmitGuessServerFn.mockRejectedValueOnce(new Error('network'))

    render(<SessionHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('confirmed').textContent).toBe('no')
    })

    await act(async () => {
      screen.getByText('select').click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('selected').textContent).toBe('38.72,-9.13')
    })

    await act(async () => {
      screen.getByText('confirm').click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('confirmed').textContent).toBe('no')
      expect(screen.getByTestId('selected').textContent).toBe('38.72,-9.13')
    })

    expect(mockClearStoredDailyGuess).toHaveBeenCalled()
  })

  it('reconciles from persisted status when submit response fails after the guess is saved', async () => {
    mockSubmitGuessServerFn.mockRejectedValueOnce(new Error('response decode failed'))
    mockGuessStatusServerFn
      .mockResolvedValueOnce({
        hasGuessed: false,
        confirmedPoint: null,
        feedback: null,
      })
      .mockResolvedValueOnce({
        hasGuessed: true,
        confirmedPoint: { lat: 38.72, lng: -9.13 },
        feedback,
      })

    render(<SessionHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('confirmed').textContent).toBe('no')
    })

    await act(async () => {
      screen.getByText('select').click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('selected').textContent).toBe('38.72,-9.13')
    })

    await act(async () => {
      screen.getByText('confirm').click()
    })

    await waitFor(() => {
      expect(screen.getByTestId('confirmed').textContent).toBe('yes')
      expect(screen.getByTestId('feedback').textContent).toBe('NE')
    })

    expect(mockClearStoredDailyGuess).not.toHaveBeenCalled()
    expect(mockSetStoredDailyGuess).toHaveBeenLastCalledWith({
      status: 'resolved',
      clientUserId: 'client-id',
      dayKey: '2026-03-20',
      confirmedPoint: { lat: 38.72, lng: -9.13 },
      feedback,
    })
  })
})
