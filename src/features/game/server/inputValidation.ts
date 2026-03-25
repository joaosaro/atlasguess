import type { SubmitGuessInput } from './submitGuess'
import type {
  SubmitCapitalGuessInput,
  SubmitCapitalPlacementInput,
} from './submitCapitalGuess'

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const ISO2_PATTERN = /^[A-Z]{2}$/
const DAY_KEY_MS = 24 * 60 * 60 * 1000
const MAX_DAY_KEY_SKEW_DAYS = 2

function parseUtcDate(dayKey: string): Date | null {
  const parsed = new Date(`${dayKey}T00:00:00.000Z`)

  if (Number.isNaN(parsed.getTime())) {
    return null
  }

  return parsed
}

function isWithinAllowedDayKeyWindow(dayKey: string): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return true
  }

  const parsed = parseUtcDate(dayKey)

  if (!parsed) {
    return false
  }

  const now = new Date()
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  )
  const targetUtc = Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  )
  const diffDays = Math.abs(Math.round((targetUtc - todayUtc) / DAY_KEY_MS))

  return diffDays <= MAX_DAY_KEY_SKEW_DAYS
}

export interface GuessStatusInput {
  clientUserId: string
  dayKey: string
  overrideIso2?: string | null
}

export interface SkipBonusRoundInput extends GuessStatusInput {}

function parseDayKey(dayKey: unknown): string {
  if (typeof dayKey !== 'string' || !DAY_KEY_PATTERN.test(dayKey)) {
    throw new Error('Invalid day key.')
  }

  if (!isWithinAllowedDayKeyWindow(dayKey)) {
    throw new Error('Invalid day key.')
  }

  return dayKey
}

function parseClientUserId(clientUserId: unknown): string {
  if (
    typeof clientUserId !== 'string' ||
    !UUID_PATTERN.test(clientUserId.trim())
  ) {
    throw new Error('Invalid client user id.')
  }

  return clientUserId.trim()
}

function parseCoordinate(
  value: unknown,
  name: 'lat' | 'lng',
  min: number,
  max: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Invalid ${name} coordinate.`)
  }

  if (value < min || value > max) {
    throw new Error(`Invalid ${name} coordinate.`)
  }

  return value
}

function parseViewMode(value: unknown): 'globe' | 'map' {
  if (value !== 'globe' && value !== 'map') {
    throw new Error('Invalid view mode.')
  }

  return value
}

function parseAnswerText(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error('Invalid answer text.')
  }

  const normalized = value.trim()

  if (normalized.length === 0 || normalized.length > 120) {
    throw new Error('Invalid answer text.')
  }

  return normalized
}

function parseOverrideIso2(value: unknown): string | null | undefined {
  if (value === undefined) {
    return undefined
  }

  if (value === null) {
    return null
  }

  if (typeof value !== 'string') {
    throw new Error('Invalid country override.')
  }

  const normalized = value.trim().toUpperCase()

  if (normalized.length === 0) {
    return null
  }

  if (!ISO2_PATTERN.test(normalized)) {
    throw new Error('Invalid country override.')
  }

  return normalized
}

export function parseGuessStatusInput(input: GuessStatusInput): GuessStatusInput {
  return {
    clientUserId: parseClientUserId(input.clientUserId),
    dayKey: parseDayKey(input.dayKey),
    overrideIso2: parseOverrideIso2(input.overrideIso2),
  }
}

export function parseSubmitGuessInput(input: SubmitGuessInput): SubmitGuessInput {
  const base = parseGuessStatusInput(input)

  return {
    ...base,
    lat: parseCoordinate(input.lat, 'lat', -90, 90),
    lng: parseCoordinate(input.lng, 'lng', -180, 180),
    viewMode: parseViewMode(input.viewMode),
  }
}

export function parseSubmitCapitalGuessInput(
  input: SubmitCapitalGuessInput,
): SubmitCapitalGuessInput {
  const base = parseGuessStatusInput(input)

  return {
    ...base,
    answerText: parseAnswerText(input.answerText),
  }
}

export function parseSubmitCapitalPlacementInput(
  input: SubmitCapitalPlacementInput,
): SubmitCapitalPlacementInput {
  const base = parseGuessStatusInput(input)

  return {
    ...base,
    lat: parseCoordinate(input.lat, 'lat', -90, 90),
    lng: parseCoordinate(input.lng, 'lng', -180, 180),
  }
}
