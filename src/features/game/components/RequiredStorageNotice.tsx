import { useTranslation } from 'react-i18next'
import { Card } from '../../../components/ui/Card'

export function RequiredStorageNotice() {
  const { t } = useTranslation()

  return (
    <Card
      className="required-storage-card"
      aria-labelledby="required-storage-title"
    >
      <p className="panel-kicker">{t('Storage Required')}</p>
      <h2 id="required-storage-title" className="panel-heading">
        {t('AtlasGuess requires browser storage to play')}
      </h2>
      <p className="panel-copy">
        {t(
          "This game needs local browser storage to save today's progress and restore your current session after a reload. That progress stays on this device.",
        )}
      </p>
      <p className="panel-copy">
        {t(
          'If browser storage is disabled or blocked on this device, AtlasGuess cannot provide the daily game. Enable local storage and reload to continue.',
        )}
      </p>
    </Card>
  )
}
