export const SUBMIT_ERROR_MESSAGES = {
  invalidPayload: 'That guess request was invalid. Reload and try again.',
  rateLimited: 'Too many guess attempts. Wait a moment and try again.',
  schemaOutOfDate:
    'The database schema is out of date. Apply the latest Supabase migrations.',
  unavailable: 'Unable to lock your guess right now.',
} as const

const USER_SAFE_MESSAGES = new Set(Object.values(SUBMIT_ERROR_MESSAGES))

export function getUserSafeSubmitErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)

  return USER_SAFE_MESSAGES.has(
    message as (typeof SUBMIT_ERROR_MESSAGES)[keyof typeof SUBMIT_ERROR_MESSAGES],
  )
    ? message
    : SUBMIT_ERROR_MESSAGES.unavailable
}
