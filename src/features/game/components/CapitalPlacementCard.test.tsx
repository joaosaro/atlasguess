import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CapitalPlacementCard } from './CapitalPlacementCard'

describe('CapitalPlacementCard', () => {
  it('directs the player to place the capital on the globe', () => {
    render(
      <CapitalPlacementCard
        countryName="Portugal"
        round={{
          status: 'available',
          draftPoint: null,
          guessPoint: null,
          actualPoint: null,
          distanceKm: null,
          accuracyPercent: null,
        }}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Use the globe to place one point for the capital.'),
    ).toBeTruthy()
  })

  it('replaces submit with a resolved CTA when the round is complete', () => {
    const onResolvedAction = vi.fn()

    render(
      <CapitalPlacementCard
        countryName="Portugal"
        round={{
          status: 'answered',
          draftPoint: null,
          guessPoint: { lat: 38.72, lng: -9.13 },
          actualPoint: { lat: 38.7223, lng: -9.1393 },
          distanceKm: 1.1,
          accuracyPercent: 98,
        }}
        onSubmit={vi.fn()}
        onSkip={vi.fn()}
        resolvedActionLabel="Continue to Flag"
        onResolvedAction={onResolvedAction}
      />,
    )

    expect(
      screen.queryByRole('button', { name: 'Submit placement' }),
    ).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Continue to Flag' }))

    expect(onResolvedAction).toHaveBeenCalledTimes(1)
  })
})
