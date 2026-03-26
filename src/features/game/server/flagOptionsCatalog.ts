import { createHash } from 'node:crypto'
import { getCountryCatalog } from './countryCatalog'
import {
  getCountryFeatureByIso2,
  getLandBorderNeighborIso2s,
} from './countryFeatureStore'
import { getCountryReferencePoint } from './countryGeometry'
import { getDistanceKm } from './geoMath'

const OPTION_COUNT = 8
const DISTRACTOR_COUNT = OPTION_COUNT - 1
const NEAR_DUPLICATE_GROUPS = [
  ['RO', 'TD'],
  ['ID', 'MC'],
  ['NL', 'LU'],
  ['IE', 'CI'],
  ['ML', 'GN'],
  ['AU', 'NZ'],
] as const

function getDeterministicHash(seed: string): string {
  return createHash('sha256').update(seed).digest('hex')
}

function deterministicOrder<T extends string>(values: T[], seed: string): T[] {
  return [...values].sort((left, right) =>
    getDeterministicHash(`${seed}:${left}`).localeCompare(
      getDeterministicHash(`${seed}:${right}`),
    ),
  )
}

function getNearDuplicateSignature(iso2: string): string {
  const duplicateGroup = NEAR_DUPLICATE_GROUPS.find((group) =>
    (group as readonly string[]).includes(iso2),
  )
  return duplicateGroup ? duplicateGroup.join(':') : iso2
}

async function getDistanceFromCountry(
  targetIso2: string,
  candidateIso2: string,
): Promise<number> {
  const [targetFeature, candidateFeature] = await Promise.all([
    getCountryFeatureByIso2(targetIso2),
    getCountryFeatureByIso2(candidateIso2),
  ])

  if (!targetFeature || !candidateFeature) {
    return Number.POSITIVE_INFINITY
  }

  const targetPoint = getCountryReferencePoint(targetFeature)
  const candidatePoint = getCountryReferencePoint(candidateFeature)

  return getDistanceKm(
    targetPoint.lat,
    targetPoint.lng,
    candidatePoint.lat,
    candidatePoint.lng,
  )
}

async function sortCandidatesByDistance(
  targetIso2: string,
  candidates: string[],
  seed: string,
): Promise<string[]> {
  const rankedCandidates = await Promise.all(
    candidates.map(async (iso2) => ({
      iso2,
      distanceKm: await getDistanceFromCountry(targetIso2, iso2),
    })),
  )

  return rankedCandidates
    .sort((left, right) => {
      const leftFinite = Number.isFinite(left.distanceKm)
      const rightFinite = Number.isFinite(right.distanceKm)

      if (leftFinite && rightFinite && left.distanceKm !== right.distanceKm) {
        return left.distanceKm - right.distanceKm
      }

      if (leftFinite !== rightFinite) {
        return leftFinite ? -1 : 1
      }

      return getDeterministicHash(`${seed}:${left.iso2}`).localeCompare(
        getDeterministicHash(`${seed}:${right.iso2}`),
      )
    })
    .map((candidate) => candidate.iso2)
}

function pushUniqueCandidate(
  selected: string[],
  candidateIso2: string,
  availableCandidates: string[],
) {
  if (selected.includes(candidateIso2)) {
    return
  }

  const candidateSignature = getNearDuplicateSignature(candidateIso2)
  const alreadyHasSimilarFlag = selected.some(
    (selectedIso2) =>
      getNearDuplicateSignature(selectedIso2) === candidateSignature,
  )

  if (alreadyHasSimilarFlag) {
    const remainingDistinctCandidates = availableCandidates.some(
      (availableIso2) =>
        !selected.includes(availableIso2) &&
        getNearDuplicateSignature(availableIso2) !== candidateSignature,
    )

    if (remainingDistinctCandidates) {
      return
    }
  }

  selected.push(candidateIso2)
}

export async function getFlagOptions(
  countryIso2: string,
  dayKey: string,
): Promise<string[] | null> {
  const catalog = await getCountryCatalog()
  const targetCountry = catalog.find((entry) => entry.iso2 === countryIso2)

  if (!targetCountry) {
    return null
  }

  const borderNeighborSet = new Set(
    await getLandBorderNeighborIso2s(countryIso2),
  )
  const sameContinentCandidates = catalog
    .filter(
      (entry) =>
        entry.iso2 !== countryIso2 &&
        entry.continent === targetCountry.continent &&
        !borderNeighborSet.has(entry.iso2),
    )
    .map((entry) => entry.iso2)
  const globalCandidates = catalog
    .filter(
      (entry) =>
        entry.iso2 !== countryIso2 &&
        entry.continent !== targetCountry.continent &&
        !borderNeighborSet.has(entry.iso2),
    )
    .map((entry) => entry.iso2)

  const borderNeighbors = await sortCandidatesByDistance(
    countryIso2,
    [...borderNeighborSet],
    `${dayKey}:${countryIso2}:flag:border`,
  )
  const sameContinentOrdered = await sortCandidatesByDistance(
    countryIso2,
    sameContinentCandidates,
    `${dayKey}:${countryIso2}:flag:continent`,
  )
  const globalOrdered = await sortCandidatesByDistance(
    countryIso2,
    globalCandidates,
    `${dayKey}:${countryIso2}:flag:global`,
  )

  const distractors: string[] = []
  const candidatePools = [borderNeighbors, sameContinentOrdered, globalOrdered]

  for (const pool of candidatePools) {
    for (const iso2 of pool) {
      pushUniqueCandidate(distractors, iso2, pool)

      if (distractors.length === DISTRACTOR_COUNT) {
        return deterministicOrder(
          [countryIso2, ...distractors],
          `${dayKey}:${countryIso2}:flag:display`,
        )
      }
    }
  }

  return null
}
