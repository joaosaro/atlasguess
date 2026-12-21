import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

interface InteractionViewportProps {
  mode: 'map'
  disabled?: boolean
  ariaLabel?: string
  statusLabel?: string
  controls?: ReactNode
  children: ReactNode
}

/**
 * The map frame. Guess buttons live outside it (see ViewportActions), so the
 * only things on top of the map are its own controls and an optional status.
 */
export function InteractionViewport({
  mode,
  disabled,
  ariaLabel,
  statusLabel,
  controls,
  children,
}: InteractionViewportProps) {
  const { t } = useTranslation()

  return (
    <section
      className={`interaction-area ${mode}-live ${disabled ? '' : 'is-aiming'}`}
      aria-label={ariaLabel ?? t('Map')}
    >
      {children}
      {controls || statusLabel ? (
        <div className="interaction-overlay-right">
          {statusLabel ? (
            <p className="interaction-status">{t(statusLabel)}</p>
          ) : null}
          {controls}
        </div>
      ) : null}
    </section>
  )
}
