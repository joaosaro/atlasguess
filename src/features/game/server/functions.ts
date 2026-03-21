import { createServerFn } from '@tanstack/react-start'
import { getStartContext } from '@tanstack/start-storage-context'
import { getIpCountryFromHeaders } from '../../../server/geo/ipCountry'
import { SUBMIT_ERROR_MESSAGES } from '../lib/submitErrors'
import { getCountryCatalog } from './countryCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import { parseGuessStatusInput, parseSubmitGuessInput } from './inputValidation'
import { submitGuess } from './submitGuess'

const INVALID_SUBMIT_INPUT_MESSAGES = new Set([
  'Invalid day key.',
  'Invalid client user id.',
  'Invalid lat coordinate.',
  'Invalid lng coordinate.',
  'Invalid view mode.',
  'Invalid country override.',
])

export const getDailyChallengeServerFn = createServerFn({
  method: 'GET',
})
  .inputValidator(
    (input: { dayKey: string; overrideIso2?: string | null }) => input,
  )
  .handler(async ({ data }) =>
    getDailyChallenge(data.dayKey, data.overrideIso2),
  )

export const getDevCountryCatalogServerFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  if (process.env.NODE_ENV === 'production') {
    return []
  }

  return getCountryCatalog()
})

export const getGuessStatusServerFn = createServerFn({
  method: 'GET',
})
  .inputValidator(parseGuessStatusInput)
  .handler(async ({ data }) =>
    getGuessStatus(data.clientUserId, data.dayKey, data.overrideIso2),
  )

export const getEphemeralGuessStatusServerFn = createServerFn({
  method: 'GET',
}).handler(async () => ({
  hasGuessed: false,
  confirmedPoint: null,
  feedback: null,
}))

export const submitGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseSubmitGuessInput)
  .handler(async ({ data }) => {
    try {
      return await submitGuess(data, {
        ipCountry: getIpCountryFromHeaders(getStartContext().request.headers),
      })
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })

export const submitEphemeralGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseSubmitGuessInput)
  .handler(async ({ data }) => {
    try {
      return await submitGuess(data, {
        persistGuess: false,
      })
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })
