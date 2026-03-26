import { createServerFn } from '@tanstack/react-start'
import { getStartContext } from '@tanstack/start-storage-context'
import { getIpCountryFromHeaders } from '../../../server/geo/ipCountry'
import { SUBMIT_ERROR_MESSAGES } from '../lib/submitErrors'
import { getCountryCatalog } from './countryCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getDailySession } from './getDailySession'
import { getGuessStatus } from './getGuessStatus'
import { parseGuessStatusInput, parseSubmitGuessInput } from './inputValidation'
import { skipCapitalGuess } from './skipCapitalGuess'
import { skipCapitalPlacement } from './skipCapitalPlacement'
import { skipFlag } from './skipFlag'
import { submitCapitalGuess } from './submitCapitalGuess'
import { submitCapitalPlacement } from './submitCapitalPlacement'
import { submitFlag } from './submitFlag'
import { submitGuess } from './submitGuess'

const INVALID_SUBMIT_INPUT_MESSAGES = new Set([
  'Invalid day key.',
  'Invalid client user id.',
  'Invalid lat coordinate.',
  'Invalid lng coordinate.',
  'Invalid view mode.',
  'Invalid country override.',
  'Invalid answer text.',
  'Invalid answer iso2.',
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

export const getDailySessionServerFn = createServerFn({
  method: 'GET',
})
  .inputValidator(parseGuessStatusInput)
  .handler(async ({ data }) =>
    getDailySession(data.clientUserId, data.dayKey, data.overrideIso2),
  )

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

export const submitCapitalGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (input: {
      dayKey: string
      clientUserId: string
      answerText: string
      overrideIso2?: string | null
    }) => input,
  )
  .handler(async ({ data }) => {
    try {
      return await submitCapitalGuess(data)
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })

export const skipCapitalGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseGuessStatusInput)
  .handler(async ({ data }) => {
    try {
      return await skipCapitalGuess(data)
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })

export const submitCapitalPlacementServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (input: {
      dayKey: string
      clientUserId: string
      lat: number
      lng: number
      overrideIso2?: string | null
    }) => input,
  )
  .handler(async ({ data }) => {
    try {
      return await submitCapitalPlacement(data)
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })

export const skipCapitalPlacementServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseGuessStatusInput)
  .handler(async ({ data }) => {
    try {
      return await skipCapitalPlacement(data)
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })

export const submitFlagServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(
    (input: {
      dayKey: string
      clientUserId: string
      answerIso2: string
      overrideIso2?: string | null
    }) => input,
  )
  .handler(async ({ data }) => {
    try {
      return await submitFlag(data)
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })

export const skipFlagServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseGuessStatusInput)
  .handler(async ({ data }) => {
    try {
      return await skipFlag(data)
    } catch (error) {
      throw new Error(
        error instanceof Error &&
          !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
          ? error.message
          : SUBMIT_ERROR_MESSAGES.invalidPayload,
      )
    }
  })
