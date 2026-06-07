import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../../components/ui/Button'

interface InteractionViewportProps {
  mode: 'map' | 'globe'
  disabled?: boolean
  hideActions?: boolean
  hasSelection: boolean
  isSubmittingGuess: boolean
  ariaLabel?: string
  lockedLabel?: string
  lockedActionLabel?: string
  submitLabel?: string
  submittingLabel?: string
  resetLabel?: string
  statusLabelOverride?: string
  surfaceLabelOverride?: string
  onConfirmGuess: () => void
  onResetGuess: () => void
  onLockedAction?: (() => void) | null
  children: ReactNode
}

export function InteractionViewport({
  mode,
  disabled,
  hideActions = false,
  hasSelection,
  isSubmittingGuess,
  ariaLabel,
  lockedLabel = 'Guess locked',
  lockedActionLabel,
  submitLabel = 'Lock my guess',
  submittingLabel = 'Locking...',
  resetLabel = 'Clear pin',
  statusLabelOverride,
  surfaceLabelOverride,
  onConfirmGuess,
  onResetGuess,
  onLockedAction,
  children,
}: InteractionViewportProps) {
  const { t } = useTranslation()
  const surfaceLabel =
    surfaceLabelOverride ?? (mode === 'globe' ? t('Globe') : t('Map'))
  const statusLabel =
    statusLabelOverride ??
    (disabled
      ? t('Guess locked')
      : hasSelection
        ? t('Current pin')
        : t(
            'Place one pin on the map, then lock in your only guess for today.',
          ))

  return (
    <section
      className={`interaction-area ${mode}-live ${disabled ? '' : 'is-aiming'}`}
      aria-label={ariaLabel ?? (mode === 'globe' ? t('Globe') : t('Map'))}
    >
      <div className="interaction-overlay-left">
        <span className="placeholder-chip">{surfaceLabel}</span>
      </div>
      <p className="interaction-overlay-right">{statusLabel}</p>
      {children}
      {hideActions ? null : (
        <section
          className="viewport-action-shell"
          aria-label={t('Guess actions')}
        >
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
            <div className="viewport-action-buttons">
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
      )}
    </section>
  )
}
