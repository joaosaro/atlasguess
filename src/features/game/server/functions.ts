import { createServerFn } from '@tanstack/react-start'
import { getStartContext } from '@tanstack/start-storage-context'
import { getIpCountryFromHeaders } from '../../../server/geo/ipCountry'
import { getCountryCatalog } from './countryCatalog'
import { getDailyChallenge } from './getDailyChallenge'
import { getGuessStatus } from './getGuessStatus'
import type { SubmitGuessInput } from './submitGuess'
import { submitGuess } from './submitGuess'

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
  .inputValidator(
    (input: {
      clientUserId: string
      dayKey: string
      overrideIso2?: string | null
    }) => input,
  )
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
  .inputValidator((input: SubmitGuessInput) => input)
  .handler(async ({ data }) =>
    submitGuess(data, {
      ipCountry: getIpCountryFromHeaders(getStartContext().request.headers),
    }),
  )

export const submitEphemeralGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator((input: SubmitGuessInput) => input)
  .handler(async ({ data }) =>
    submitGuess(data, {
      persistGuess: false,
    }),
  )
