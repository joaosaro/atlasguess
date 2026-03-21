import { createHash } from 'node:crypto'
import { getCapitalCatalog, getCapitalRecordByCountryIso2 } from './capitalCatalog'

const OPTION_COUNT = 5
const DISTRACTOR_COUNT = OPTION_COUNT - 1

function getDeterministicHash(seed: string): string {
  return createHash('sha256').update(seed).digest('hex')
}

function deterministicOrder(values: string[], seed: string): string[] {
  return [...values].sort((left, right) =>
    getDeterministicHash(`${seed}:${left}`).localeCompare(
      getDeterministicHash(`${seed}:${right}`),
    ),
  )
}

export function getCapitalGuessOptions(
  countryIso2: string,
  dayKey: string,
): string[] | null {
  const capitalRecord = getCapitalRecordByCountryIso2(countryIso2)

  if (!capitalRecord) {
    return null
  }

  const distractors = deterministicOrder(
    getCapitalCatalog()
      .map((record) => record.capitalName)
      .filter((capitalName) => capitalName !== capitalRecord.capitalName),
    `${dayKey}:${countryIso2}:distractors`,
  ).slice(0, DISTRACTOR_COUNT)

  if (distractors.length !== DISTRACTOR_COUNT) {
    return null
  }

  return deterministicOrder(
    [capitalRecord.capitalName, ...distractors],
    `${dayKey}:${countryIso2}:display-order`,
  )
}
