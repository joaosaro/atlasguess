import { formatGeoPointLabel } from '../lib/presentation'
import type { CapitalPlacementRoundState } from '../types'
import { useTranslation } from 'react-i18next'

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
  const { t } = useTranslation()
  const isInteractive = round.status === 'available' || round.status === 'draft'

  return (
    <section className="bonus-card info-card">
      <div className="bonus-card-head">
        <div>
          <p className="detail-label">{t('Capital Placement')}</p>
          <h3 className="bonus-card-title">
            {t('Place the capital of {{country}}', { country: countryName })}
          </h3>
        </div>
        <span className="bonus-status">
          {round.status === 'answered'
            ? t('Answered')
            : round.status === 'skipped'
              ? t('Skipped')
              : round.status === 'locked'
                ? t('Locked')
                : t('Open')}
        </span>
      </div>

      <p className="bonus-card-note">
        {round.distanceKm !== null
          ? t('Distance to capital: {{distance}} km', {
              distance: round.distanceKm.toFixed(1),
            })
          : isInteractive
            ? t('Selected point: {{point}}', {
                point: formatGeoPointLabel(round.draftPoint),
              })
            : t('Use the map to place one point for the capital.')}
      </p>

      {round.actualPoint ? (
        <p className="bonus-card-note">
          {t('Actual capital point: {{point}}', {
            point: formatGeoPointLabel(round.actualPoint),
          })}
        </p>
      ) : null}

      <div className="bonus-card-actions">
        <button
          type="button"
          className="cta-button cta-button-secondary"
          onClick={onSkip}
          disabled={!isInteractive}
        >
          {t('Skip bonus')}
        </button>
        <button
          type="button"
          className="cta-button"
          onClick={onSubmit}
          disabled={!isInteractive || !round.draftPoint}
        >
          {round.status === 'submitting'
            ? t('Submitting...')
            : t('Submit placement')}
        </button>
      </div>
    </section>
  )
}
