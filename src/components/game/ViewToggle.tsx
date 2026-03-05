import type { ViewMode } from '../../types/game'

interface ViewToggleProps {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
}

export function ViewToggle({ mode, onModeChange }: ViewToggleProps) {
  return (
    <div className="toggle" role="group" aria-label="Map view selection">
      <button
        type="button"
        className={mode === 'globe' ? 'toggle-btn is-active' : 'toggle-btn'}
        onClick={() => onModeChange('globe')}
        aria-pressed={mode === 'globe'}
      >
        Globe
      </button>
      <button
        type="button"
        className={mode === 'map' ? 'toggle-btn is-active' : 'toggle-btn'}
        onClick={() => onModeChange('map')}
        aria-pressed={mode === 'map'}
      >
        Map
      </button>
    </div>
  )
}
