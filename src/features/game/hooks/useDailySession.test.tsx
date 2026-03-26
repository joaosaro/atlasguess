import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDailySession } from './useDailySession'

const mocks = vi.hoisted(() => ({
  getDailySessionServerFn: vi.fn(),
  submitCapitalPlacementServerFn: vi.fn(),
}))

vi.mock('./useCurrentDayKey', () => ({
  useCurrentDayKey: () => '2026-03-25',
}))

vi.mock('../server/functions', async () => {
  const actual = await vi.importActual('../server/functions')

  return {
    ...actual,
    getDailySessionServerFn: (...args: unknown[]) =>
      mocks.getDailySessionServerFn(...args),
    submitCapitalPlacementServerFn: (...args: unknown[]) =>
      mocks.submitCapitalPlacementServerFn(...args),
  }
})

function HookHarness() {
  const session = useDailySession({
    clientUserId: '550e8400-e29b-41d4-a716-446655440000',
    viewMode: 'map',
    persist: false,
  })

  return (
    <div>
      <span data-testid="capital-place-status">
        {session.session.bonusRounds.capitalPlace.status}
      </span>
      <span data-testid="flag-status">{session.session.bonusRounds.flag.status}</span>
      <span data-testid="flag-options-count">
        {session.session.bonusRounds.flag.options.length}
      </span>
      <button
        type="button"
        onClick={() => session.setCapitalPlacementDraft({ lat: 38.72, lng: -9.13 })}
      >
        Draft placement
      </button>
      <button type="button" onClick={session.submitCapitalPlacement}>
        Submit placement
      </button>
    </div>
  )
}

describe('useDailySession capital placement refresh', () => {
  beforeEach(() => {
    mocks.getDailySessionServerFn.mockReset()
    mocks.submitCapitalPlacementServerFn.mockReset()

    mocks.getDailySessionServerFn
      .mockResolvedValueOnce({
        dayKey: '2026-03-25',
        challenge: {
          targetCountryIso2: 'PT',
          targetCountryName: 'Portugal',
        },
        mainRound: {
          hasGuessed: true,
          confirmedPoint: { lat: 38.72, lng: -9.13 },
          feedback: {
            inside: true,
            distanceKm: 0,
            direction: 'On target',
            targetPoint: { lat: 38.72, lng: -9.13 },
            targetGeometry: {
              type: 'Polygon',
              coordinates: [],
            },
          },
        },
        bonusRounds: {
          capitalGuess: {
            status: 'answered',
            options: ['Lisbon', 'Porto', 'Madrid'],
            result: {
              answer: 'Lisbon',
              correctAnswer: 'Lisbon',
              isCorrect: true,
            },
          },
          capitalPlace: {
            status: 'available',
            result: null,
          },
          flag: {
            status: 'locked',
            options: null,
            result: null,
          },
        },
      })
      .mockResolvedValueOnce({
        dayKey: '2026-03-25',
        challenge: {
          targetCountryIso2: 'PT',
          targetCountryName: 'Portugal',
        },
        mainRound: {
          hasGuessed: true,
          confirmedPoint: { lat: 38.72, lng: -9.13 },
          feedback: {
            inside: true,
            distanceKm: 0,
            direction: 'On target',
            targetPoint: { lat: 38.72, lng: -9.13 },
            targetGeometry: {
              type: 'Polygon',
              coordinates: [],
            },
          },
        },
        bonusRounds: {
          capitalGuess: {
            status: 'answered',
            options: ['Lisbon', 'Porto', 'Madrid'],
            result: {
              answer: 'Lisbon',
              correctAnswer: 'Lisbon',
              isCorrect: true,
            },
          },
          capitalPlace: {
            status: 'answered',
            result: {
              guessPoint: { lat: 38.72, lng: -9.13 },
              actualPoint: { lat: 38.7223, lng: -9.1393 },
              distanceKm: 1.1,
              accuracyPercent: 98,
            },
          },
          flag: {
            status: 'available',
            options: ['PT', 'ES', 'FR', 'IT', 'AD', 'MC', 'SM', 'VA'],
            result: null,
          },
        },
      })

    mocks.submitCapitalPlacementServerFn.mockResolvedValue({
      status: 'answered',
      result: {
        guessPoint: { lat: 38.72, lng: -9.13 },
        actualPoint: { lat: 38.7223, lng: -9.1393 },
        distanceKm: 1.1,
        accuracyPercent: 98,
      },
    })
  })

  it('rehydrates the session after round 3 resolves so flag unlocks', async () => {
    render(<HookHarness />)

    await waitFor(() => {
      expect(screen.getByTestId('capital-place-status').textContent).toBe('available')
    })

    fireEvent.click(screen.getByRole('button', { name: 'Draft placement' }))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Submit placement' }))
    })

    await waitFor(() => {
      expect(screen.getByTestId('capital-place-status').textContent).toBe('answered')
      expect(screen.getByTestId('flag-status').textContent).toBe('available')
      expect(screen.getByTestId('flag-options-count').textContent).toBe('8')
    })
  })
})
