import { createServerFn } from '@tanstack/react-start'
import { SUBMIT_ERROR_MESSAGES } from '../lib/submitErrors'
import { getCountryCatalog } from './countryCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getDailySession } from './getDailySession'
import {
  parseDayInput,
  parseSubmitCapitalGuessInput,
  parseSubmitCapitalPlacementInput,
  parseSubmitFlagInput,
  parseSubmitGuessInput,
} from './inputValidation'
import { skipCapitalGuess } from './skipCapitalGuess'
import { skipCapitalPlacement } from './skipCapitalPlacement'
import { skipFlag } from './skipFlag'
import { submitCapitalGuess } from './submitCapitalGuess'
import { submitCapitalPlacement } from './submitCapitalPlacement'
import { submitFlag } from './submitFlag'
import { submitGuess } from './submitGuess'

const INVALID_SUBMIT_INPUT_MESSAGES = new Set([
  'Invalid day key.',
  'Invalid lat coordinate.',
  'Invalid lng coordinate.',
  'Invalid view mode.',
  'Invalid country override.',
  'Invalid answer text.',
  'Invalid answer iso2.',
])

function getSafeSubmitError(error: unknown) {
  return new Error(
    error instanceof Error && !INVALID_SUBMIT_INPUT_MESSAGES.has(error.message)
      ? error.message
      : SUBMIT_ERROR_MESSAGES.invalidPayload,
  )
}

export const getDailyChallengeServerFn = createServerFn({
  method: 'GET',
})
  .inputValidator(parseDayInput)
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

export const getDailySessionServerFn = createServerFn({
  method: 'GET',
})
  .inputValidator(parseDayInput)
  .handler(async ({ data }) => getDailySession(data.dayKey, data.overrideIso2))

export const submitGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseSubmitGuessInput)
  .handler(async ({ data }) => {
    try {
      return await submitGuess(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })

export const submitCapitalGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseSubmitCapitalGuessInput)
  .handler(async ({ data }) => {
    try {
      return await submitCapitalGuess(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })

export const skipCapitalGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseDayInput)
  .handler(async ({ data }) => {
    try {
      return await skipCapitalGuess(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })

export const submitCapitalPlacementServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseSubmitCapitalPlacementInput)
  .handler(async ({ data }) => {
    try {
      return await submitCapitalPlacement(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })

export const skipCapitalPlacementServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseDayInput)
  .handler(async ({ data }) => {
    try {
      return await skipCapitalPlacement(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })

export const submitFlagServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseSubmitFlagInput)
  .handler(async ({ data }) => {
    try {
      return await submitFlag(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })

export const skipFlagServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator(parseDayInput)
  .handler(async ({ data }) => {
    try {
      return await skipFlag(data)
    } catch (error) {
      throw getSafeSubmitError(error)
    }
  })
