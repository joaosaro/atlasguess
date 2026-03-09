import { createServerFn } from '@tanstack/react-start'
import { getDailyChallenge } from './getDailyChallenge'
import { submitGuess } from './submitGuess'
import type { SubmitGuessInput } from './submitGuess'

export const getDailyChallengeServerFn = createServerFn({
  method: 'GET',
})
  .inputValidator((input: { dayKey: string }) => input)
  .handler(async ({ data }) => getDailyChallenge(data.dayKey))

export const submitGuessServerFn = createServerFn({
  method: 'POST',
})
  .inputValidator((input: SubmitGuessInput) => input)
  .handler(async ({ data }) => submitGuess(data))
