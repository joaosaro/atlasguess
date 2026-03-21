import type { ViewMode } from '../types'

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
  return (
    <div className="toggle" role="group" aria-label="Map view selection">
      <button
        type="button"
        className={mode === 'globe' ? 'toggle-btn is-active' : 'toggle-btn'}
        onClick={() => onModeChange('globe')}
        onPointerEnter={() => onPrepareMode?.('globe')}
        onFocus={() => onPrepareMode?.('globe')}
        aria-pressed={mode === 'globe'}
      >
        Globe
      </button>
      <button
        type="button"
        className={mode === 'map' ? 'toggle-btn is-active' : 'toggle-btn'}
        onClick={() => onModeChange('map')}
        onPointerEnter={() => onPrepareMode?.('map')}
        onFocus={() => onPrepareMode?.('map')}
        aria-pressed={mode === 'map'}
      >
        Map
      </button>
    </div>
  )
}
