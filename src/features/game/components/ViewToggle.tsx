import type { ViewMode } from '../types'
import { useTranslation } from 'react-i18next'

interface ViewToggleProps {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
  onPrepareMode?: (mode: ViewMode) => void
}

export function ViewToggle({
  mode,
  onModeChange,
  onPrepareMode,
}: ViewToggleProps) {
  const { t } = useTranslation()

  return (
    <div className="toggle" role="group" aria-label={t('Map view selection')}>
      <button
        type="button"
        className={mode === 'globe' ? 'toggle-btn is-active' : 'toggle-btn'}
        onClick={() => onModeChange('globe')}
        onPointerEnter={() => onPrepareMode?.('globe')}
        onFocus={() => onPrepareMode?.('globe')}
        aria-pressed={mode === 'globe'}
      >
        {t('Globe')}
      </button>
      <button
        type="button"
        className={mode === 'map' ? 'toggle-btn is-active' : 'toggle-btn'}
        onClick={() => onModeChange('map')}
        onPointerEnter={() => onPrepareMode?.('map')}
        onFocus={() => onPrepareMode?.('map')}
        aria-pressed={mode === 'map'}
      >
        {t('Map')}
      </button>
    </div>
  )
}
