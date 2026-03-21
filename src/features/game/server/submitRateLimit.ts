import { SUBMIT_ERROR_MESSAGES } from '../lib/submitErrors'

const MAX_SUBMISSIONS_PER_WINDOW = 6
const WINDOW_MS = 30_000

const submissionWindowByKey = new Map<string, number[]>()

function getWindowKey(clientUserId: string, dayKey: string): string {
  return `${dayKey}:${clientUserId}`
}

export function assertGuessSubmissionAllowed(
  clientUserId: string,
  dayKey: string,
  now = Date.now(),
): void {
  const windowKey = getWindowKey(clientUserId, dayKey)
  const threshold = now - WINDOW_MS
  const attempts =
    submissionWindowByKey
      .get(windowKey)
      ?.filter((timestamp) => timestamp > threshold) ?? []

  if (attempts.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    submissionWindowByKey.set(windowKey, attempts)
    throw new Error(SUBMIT_ERROR_MESSAGES.rateLimited)
  }

  attempts.push(now)
  submissionWindowByKey.set(windowKey, attempts)
}

export function resetGuessSubmissionRateLimit(): void {
  submissionWindowByKey.clear()
}
