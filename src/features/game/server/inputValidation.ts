import type { SubmitCapitalGuessInput } from './submitCapitalGuess'
import type { SubmitCapitalPlacementInput } from './submitCapitalPlacement'
import type { SubmitFlagInput } from './submitFlag'
import type { SubmitGuessInput } from './submitGuess'

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const ISO2_PATTERN = /^[A-Z]{2}$/

export interface DayKeyInput {
  dayKey: string
  overrideIso2?: string | null
}

export type SkipBonusRoundInput = DayKeyInput

function parseDayKey(dayKey: unknown): string {
  if (typeof dayKey !== 'string' || !DAY_KEY_PATTERN.test(dayKey)) {
    throw new Error('Invalid day key.')
  }

  return dayKey
}

function parseCoordinate(
  value: unknown,
  name: 'lat' | 'lng',
  min: number,
  max: number,
): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  ) {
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

function parseAnswerIso2(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error('Invalid answer iso2.')
  }

  const normalized = value.trim().toUpperCase()

  if (!ISO2_PATTERN.test(normalized)) {
    throw new Error('Invalid answer iso2.')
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

export function parseDayInput(input: DayKeyInput): DayKeyInput {
  return {
    dayKey: parseDayKey(input.dayKey),
    overrideIso2: parseOverrideIso2(input.overrideIso2),
  }
}

export function parseSubmitGuessInput(
  input: SubmitGuessInput,
): SubmitGuessInput {
  const base = parseDayInput(input)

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
  return {
    ...parseDayInput(input),
    answerText: parseAnswerText(input.answerText),
  }
}

export function parseSubmitCapitalPlacementInput(
  input: SubmitCapitalPlacementInput,
): SubmitCapitalPlacementInput {
  return {
    ...parseDayInput(input),
    lat: parseCoordinate(input.lat, 'lat', -90, 90),
    lng: parseCoordinate(input.lng, 'lng', -180, 180),
  }
}

export function parseSubmitFlagInput(input: SubmitFlagInput): SubmitFlagInput {
  return {
    ...parseDayInput(input),
    answerIso2: parseAnswerIso2(input.answerIso2),
  }
}
