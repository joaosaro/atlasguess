import { useTranslation } from 'react-i18next'
import { Button } from '../../../components/ui/Button'

interface ViewportActionsProps {
  disabled?: boolean
  hasSelection: boolean
  isSubmittingGuess: boolean
  pointLabel?: string | null
  lockedLabel?: string
  lockedActionLabel?: string
  submitLabel?: string
  submittingLabel?: string
  resetLabel?: string
  onConfirmGuess: () => void
  onResetGuess: () => void
  onLockedAction?: (() => void) | null
}

/**
 * The pin readout and guess buttons for a map step. It lives beside the map
 * (rail layout) or under it (stack layout), never on top of the map.
 */
export function ViewportActions({
  disabled,
  hasSelection,
  isSubmittingGuess,
  pointLabel,
  lockedLabel = 'Guess locked',
  lockedActionLabel,
  submitLabel = 'Lock my guess',
  submittingLabel = 'Locking...',
  resetLabel = 'Clear pin',
  onConfirmGuess,
  onResetGuess,
  onLockedAction,
}: ViewportActionsProps) {
  const { t } = useTranslation()

  return (
    <section className="play-actions" aria-label={t('Guess actions')}>
      {pointLabel && !disabled ? (
        <p className="play-actions-pin">
          <span className="play-actions-pin-dot" aria-hidden="true" />
          <span className="play-actions-pin-copy">
            <span className="detail-label">{t('Current pin')}</span>
            <strong>{pointLabel}</strong>
          </span>
        </p>
      ) : null}
      {disabled ? (
        lockedActionLabel && onLockedAction ? (
          <Button className="cta-button" onClick={onLockedAction}>
            {lockedActionLabel}
          </Button>
        ) : (
          <Button className="cta-button" disabled>
            {t(lockedLabel)}
          </Button>
        )
      ) : (
        <div className="play-actions-buttons">
          <Button
            variant="secondary"
            className="cta-button cta-button-secondary"
            onClick={onResetGuess}
            disabled={!hasSelection || isSubmittingGuess}
          >
            {t(resetLabel)}
          </Button>
          <Button
            className="cta-button"
            onClick={onConfirmGuess}
            disabled={!hasSelection || isSubmittingGuess}
          >
            {isSubmittingGuess ? t(submittingLabel) : t(submitLabel)}
          </Button>
        </div>
      )}
    </section>
  )
}
