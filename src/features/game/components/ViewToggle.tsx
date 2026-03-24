import type { ViewMode } from '../types'
import { useTranslation } from 'react-i18next'
import { ToggleGroup } from '../../../components/ui/ToggleGroup'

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
    <ToggleGroup
      className="toggle"
      size="sm"
      label={t('Map view selection')}
      value={mode}
      onChange={onModeChange}
      options={[
        {
          value: 'globe',
          label: t('Globe'),
          onPointerEnter: () => onPrepareMode?.('globe'),
          onFocus: () => onPrepareMode?.('globe'),
        },
        {
          value: 'map',
          label: t('Map'),
          onPointerEnter: () => onPrepareMode?.('map'),
          onFocus: () => onPrepareMode?.('map'),
        },
      ]}
    />
  )
}
