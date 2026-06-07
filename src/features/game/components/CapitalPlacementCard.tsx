import { formatGeoPointLabel } from '../lib/presentation'
import type { CapitalPlacementRoundState } from '../types'
import { useTranslation } from 'react-i18next'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Badge } from '../../../components/ui/Badge'

interface CapitalPlacementCardProps {
  countryName: string
  round: CapitalPlacementRoundState
  onSubmit: () => void
  onSkip: () => void
  resolvedActionLabel?: string
  onResolvedAction?: (() => void) | null
}

export function CapitalPlacementCard({
  countryName,
  round,
  onSubmit,
  onSkip,
  resolvedActionLabel,
  onResolvedAction,
}: CapitalPlacementCardProps) {
  const { t } = useTranslation()
  const isInteractive = round.status === 'available' || round.status === 'draft'
  const isResolved = round.status === 'answered' || round.status === 'skipped'
  const accuracyLabel =
    round.accuracyPercent === null || round.accuracyPercent === undefined
      ? null
      : round.accuracyPercent >= 85
        ? t('Excellent')
        : round.accuracyPercent >= 60
          ? t('Close')
          : t('Missed')

  return (
    <Card className="bonus-card info-card">
      <div className="bonus-card-head">
        <div>
          <p className="detail-label">{t('Capital Placement')}</p>
          <h3 className="bonus-card-title">
            {t('Place the capital of {{country}}', { country: countryName })}
          </h3>
        </div>
        <Badge
          className="bonus-status"
          tone={
            round.status === 'answered'
              ? 'success'
              : round.status === 'skipped'
                ? 'warn'
                : round.status === 'locked'
                  ? 'neutral'
                  : 'accent'
          }
        >
          {round.status === 'answered'
            ? t('Answered')
            : round.status === 'skipped'
              ? t('Skipped')
              : round.status === 'locked'
                ? t('Locked')
                : t('Open')}
        </Badge>
      </div>

      <p className="bonus-card-note">
        {round.distanceKm !== null
          ? accuracyLabel
            ? t(
                'Distance to capital: {{distance}} km · {{accuracy}}% {{label}}',
                {
                  distance: round.distanceKm.toFixed(1),
                  accuracy: round.accuracyPercent,
                  label: accuracyLabel,
                },
              )
            : t('Distance to capital: {{distance}} km', {
                distance: round.distanceKm.toFixed(1),
              })
          : isInteractive && round.draftPoint
            ? t('Selected point: {{point}}', {
                point: formatGeoPointLabel(round.draftPoint),
              })
            : t('Use the globe to place one point for the capital.')}
      </p>

      {round.actualPoint ? (
        <p className="bonus-card-note">
          {t('Actual capital point: {{point}}', {
            point: formatGeoPointLabel(round.actualPoint),
          })}
        </p>
      ) : null}

      <div className="bonus-card-actions">
        {isResolved && resolvedActionLabel && onResolvedAction ? (
          <Button className="cta-button" onClick={onResolvedAction}>
            {resolvedActionLabel}
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              className="cta-button cta-button-secondary"
              onClick={onSkip}
              disabled={!isInteractive}
            >
              {t('Skip bonus')}
            </Button>
            <Button
              className="cta-button"
              onClick={onSubmit}
              disabled={!isInteractive || !round.draftPoint}
            >
              {round.status === 'submitting'
                ? t('Submitting...')
                : t('Submit placement')}
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
