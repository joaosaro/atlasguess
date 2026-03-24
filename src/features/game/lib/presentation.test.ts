import { afterEach, describe, expect, it } from 'vitest'
import { translator } from '../../../lib/i18n'
import { formatGeoPointLabel } from './presentation'

describe('formatGeoPointLabel', () => {
  afterEach(async () => {
    await translator.setLocale('en')
  })

  it('translates the empty-state label', async () => {
    await translator.setLocale('pl')

    expect(formatGeoPointLabel(null)).toBe('Nie umieszczono jeszcze znacznika')
  })

  it('formats coordinates when a point exists', () => {
    expect(formatGeoPointLabel({ lat: 12.3456, lng: -78.9012 })).toBe(
      '12.35°, -78.90°',
    )
  })
})
