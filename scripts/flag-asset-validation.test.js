import { describe, expect, it } from 'vitest'
import {
  collectFlagAssetIso2s,
  getMissingFlagAssetIso2s,
  validateFlagAssetCoverage,
} from './flag-asset-validation.mjs'

describe('flag asset validation', () => {
  it('derives asset iso2 codes from svg file names', () => {
    expect(
      [...collectFlagAssetIso2s(['pt.svg', 'ES.svg', 'readme.txt'])].sort(),
    ).toEqual(['ES', 'PT'])
  })

  it('reports missing playable country assets', () => {
    expect(
      getMissingFlagAssetIso2s(['PT', 'ES', 'FR'], new Set(['PT', 'FR'])),
    ).toEqual(['ES'])
  })

  it('throws when a playable country has no flag asset', () => {
    expect(() =>
      validateFlagAssetCoverage(['PT', 'ES'], new Set(['PT'])),
    ).toThrow('Missing flag assets')
  })
})
