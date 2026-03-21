import { formatGeoPointLabel } from '../lib/presentation'
import type { CapitalPlacementRoundState } from '../types'

interface CapitalPlacementCardProps {
  countryName: string
  round: CapitalPlacementRoundState
  onSubmit: () => void
  onSkip: () => void
}

export function CapitalPlacementCard({
  countryName,
  round,
  onSubmit,
  onSkip,
}: CapitalPlacementCardProps) {
  const isInteractive = round.status === 'available' || round.status === 'draft'

  return (
    <section className="bonus-card info-card">
      <div className="bonus-card-head">
        <div>
          <p className="detail-label">Capital Placement</p>
          <h3 className="bonus-card-title">Place the capital of {countryName}</h3>
        </div>
        <span className="bonus-status">
          {round.status === 'answered'
            ? 'Answered'
            : round.status === 'skipped'
              ? 'Skipped'
              : round.status === 'locked'
                ? 'Locked'
                : 'Open'}
        </span>
      </div>

      <p className="bonus-card-note">
        {round.distanceKm !== null
          ? `Distance to capital: ${round.distanceKm.toFixed(1)} km`
          : isInteractive
            ? `Selected point: ${formatGeoPointLabel(round.draftPoint)}`
            : 'Use the map to place one point for the capital.'}
      </p>

      {round.actualPoint ? (
        <p className="bonus-card-note">
          Actual capital point: {formatGeoPointLabel(round.actualPoint)}
        </p>
      ) : null}

      <div className="bonus-card-actions">
        <button
          type="button"
          className="cta-button cta-button-secondary"
          onClick={onSkip}
          disabled={!isInteractive}
        >
          Skip bonus
        </button>
        <button
          type="button"
          className="cta-button"
          onClick={onSubmit}
          disabled={!isInteractive || !round.draftPoint}
        >
          {round.status === 'submitting' ? 'Submitting...' : 'Submit placement'}
        </button>
      </div>
    </section>
  )
}
