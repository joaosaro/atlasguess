export function resolveCountryIso2(properties = {}) {
  const isoA2 = properties.ISO_A2?.trim().toUpperCase()

  if (/^[A-Z]{2}$/.test(isoA2 ?? '')) {
    return isoA2
  }

  const wbA2 = properties.WB_A2?.trim().toUpperCase()

  if (/^[A-Z]{2}$/.test(wbA2 ?? '')) {
    return wbA2
  }

  const adm0A3 = properties.ADM0_A3?.trim().toUpperCase()

  if (adm0A3 === 'NOR') {
    return 'NO'
  }

  return null
}

export function collectPlayableCountryIso2s(featureCollection) {
  const playableIso2s = new Set()

  for (const feature of featureCollection.features ?? []) {
    const iso2 = resolveCountryIso2(feature.properties)

    if (iso2) {
      playableIso2s.add(iso2)
    }
  }

  return [...playableIso2s].sort((left, right) => left.localeCompare(right))
}

export function collectFlagAssetIso2s(fileNames) {
  return new Set(
    fileNames
      .map((fileName) => fileName.match(/^([a-z]{2})\.svg$/i)?.[1]?.toUpperCase())
      .filter(Boolean),
  )
}

export function getMissingFlagAssetIso2s(playableIso2s, assetIso2s) {
  return playableIso2s.filter((iso2) => !assetIso2s.has(iso2))
}

export function validateFlagAssetCoverage(playableIso2s, assetIso2s) {
  const missingIso2s = getMissingFlagAssetIso2s(playableIso2s, assetIso2s)

  if (missingIso2s.length > 0) {
    throw new Error(
      `Missing flag assets for ${missingIso2s.length} playable countries: ${missingIso2s.join(', ')}`,
    )
  }
}
