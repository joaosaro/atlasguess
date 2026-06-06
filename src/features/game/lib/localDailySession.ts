import type {
  BonusRoundStatus,
  CountryGeometry,
  DailySessionState,
  MapPoint,
} from '../types'

export const DAILY_SESSION_STORAGE_KEY = 'atlasguess:dailySession:v2'

const LEGACY_STORAGE_KEYS = [
  'atlasguess:clientUserId',
  'atlasguess:dailyGuess',
  'atlasguess:bonusDrafts',
  'atlasguess:consentPreferences',
] as const

const BONUS_STATUSES = new Set<BonusRoundStatus>([
  'locked',
  'available',
  'draft',
  'submitting',
  'answered',
  'skipped',
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isNullableBoolean(value: unknown): value is boolean | null {
  return value === null || typeof value === 'boolean'
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value))
}

function isPoint(value: unknown): value is MapPoint {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.lat === 'number' &&
    Number.isFinite(value.lat) &&
    value.lat >= -90 &&
    value.lat <= 90 &&
    typeof value.lng === 'number' &&
    Number.isFinite(value.lng) &&
    value.lng >= -180 &&
    value.lng <= 180
  )
}

function isNullablePoint(value: unknown): value is MapPoint | null {
  return value === null || isPoint(value)
}

function isCoordinatePair(value: unknown): value is readonly [number, number] {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    Number.isFinite(value[0]) &&
    typeof value[1] === 'number' &&
    Number.isFinite(value[1])
  )
}

function isRing(value: unknown): boolean {
  return Array.isArray(value) && value.every(isCoordinatePair)
}

function isPolygon(value: unknown): boolean {
  return Array.isArray(value) && value.every(isRing)
}

function isGeometry(value: unknown): value is CountryGeometry {
  if (!isRecord(value) || !Array.isArray(value.coordinates)) {
    return false
  }

  if (value.type === 'Polygon') {
    return isPolygon(value.coordinates)
  }

  return value.type === 'MultiPolygon' && value.coordinates.every(isPolygon)
}

function isFeedback(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.inside === 'boolean' &&
    typeof value.distanceKm === 'number' &&
    Number.isFinite(value.distanceKm) &&
    value.distanceKm >= 0 &&
    typeof value.direction === 'string' &&
    isPoint(value.targetPoint) &&
    isGeometry(value.targetGeometry)
  )
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isTerminalStatus(status: unknown): status is 'answered' | 'skipped' {
  return status === 'answered' || status === 'skipped'
}

function hasValidMainRound(value: unknown): boolean {
  if (!isRecord(value)) {
    return false
  }

  if (
    value.status !== 'ready' &&
    value.status !== 'submitting' &&
    value.status !== 'revealed'
  ) {
    return false
  }

  if (
    !isNullablePoint(value.selectedPoint) ||
    !isNullablePoint(value.confirmedPoint) ||
    !(value.feedback === null || isFeedback(value.feedback))
  ) {
    return false
  }

  if (value.status === 'ready') {
    return value.confirmedPoint === null && value.feedback === null
  }

  if (value.status === 'submitting') {
    return isPoint(value.confirmedPoint) && value.feedback === null
  }

  return isPoint(value.confirmedPoint) && isFeedback(value.feedback)
}

function hasValidCapitalGuess(value: unknown): boolean {
  if (
    !isRecord(value) ||
    !BONUS_STATUSES.has(value.status as BonusRoundStatus) ||
    !isStringArray(value.options) ||
    !isNullableString(value.draftAnswer) ||
    !isNullableString(value.answer) ||
    !isNullableBoolean(value.isCorrect) ||
    !isNullableString(value.correctAnswer)
  ) {
    return false
  }

  if (value.status === 'draft') {
    return typeof value.draftAnswer === 'string'
  }

  if (value.status === 'submitting') {
    return true
  }

  if (value.status === 'answered') {
    return (
      typeof value.answer === 'string' &&
      typeof value.isCorrect === 'boolean' &&
      typeof value.correctAnswer === 'string'
    )
  }

  if (value.status === 'skipped') {
    return (
      value.answer === null &&
      value.isCorrect === null &&
      typeof value.correctAnswer === 'string'
    )
  }

  return value.answer === null && value.isCorrect === null
}

function hasValidCapitalPlace(value: unknown): boolean {
  if (
    !isRecord(value) ||
    !BONUS_STATUSES.has(value.status as BonusRoundStatus) ||
    !isNullablePoint(value.draftPoint) ||
    !isNullablePoint(value.guessPoint) ||
    !isNullablePoint(value.actualPoint) ||
    !isNullableNumber(value.distanceKm) ||
    !isNullableNumber(value.accuracyPercent)
  ) {
    return false
  }

  if (value.status === 'draft') {
    return isPoint(value.draftPoint)
  }

  if (value.status === 'submitting') {
    return true
  }

  if (value.status === 'answered') {
    return (
      isPoint(value.guessPoint) &&
      isPoint(value.actualPoint) &&
      typeof value.distanceKm === 'number' &&
      typeof value.accuracyPercent === 'number'
    )
  }

  if (value.status === 'skipped') {
    return (
      value.guessPoint === null &&
      isPoint(value.actualPoint) &&
      value.distanceKm === null
    )
  }

  return value.guessPoint === null && value.distanceKm === null
}

function hasValidFlag(value: unknown): boolean {
  if (
    !isRecord(value) ||
    !BONUS_STATUSES.has(value.status as BonusRoundStatus) ||
    !isStringArray(value.options) ||
    !isNullableString(value.draftAnswerIso2) ||
    !isNullableString(value.answerIso2) ||
    !isNullableString(value.correctAnswerIso2) ||
    !isNullableBoolean(value.isCorrect)
  ) {
    return false
  }

  if (value.status === 'draft') {
    return typeof value.draftAnswerIso2 === 'string'
  }

  if (value.status === 'submitting') {
    return true
  }

  if (value.status === 'answered') {
    return (
      typeof value.answerIso2 === 'string' &&
      typeof value.correctAnswerIso2 === 'string' &&
      typeof value.isCorrect === 'boolean'
    )
  }

  if (value.status === 'skipped') {
    return (
      value.answerIso2 === null &&
      typeof value.correctAnswerIso2 === 'string' &&
      value.isCorrect === null
    )
  }

  return value.answerIso2 === null && value.isCorrect === null
}

function hasValidProgression(state: Record<string, unknown>): boolean {
  const mainRound = state.mainRound as Record<string, unknown>
  const bonusRounds = state.bonusRounds as Record<string, unknown>
  const capitalGuess = bonusRounds.capitalGuess as Record<string, unknown>
  const capitalPlace = bonusRounds.capitalPlace as Record<string, unknown>
  const flag = bonusRounds.flag as Record<string, unknown>
  const mainRevealed = mainRound.status === 'revealed'
  const capitalGuessTerminal = isTerminalStatus(capitalGuess.status)
  const capitalPlaceTerminal = isTerminalStatus(capitalPlace.status)

  if (!mainRevealed) {
    return (
      capitalGuess.status === 'locked' &&
      capitalPlace.status === 'locked' &&
      flag.status === 'locked'
    )
  }

  if (!capitalGuessTerminal && capitalPlace.status !== 'locked') {
    return false
  }

  if (!capitalPlaceTerminal && flag.status !== 'locked') {
    return false
  }

  return true
}

function isDailySessionState(value: unknown): value is DailySessionState {
  if (!isRecord(value)) {
    return false
  }

  const challenge = value.challenge
  const bonusRounds = value.bonusRounds
  const ui = value.ui

  if (
    typeof value.dayKey !== 'string' ||
    ![
      'booting',
      'ready-main',
      'submitting-main',
      'revealed-bonus-available',
      'revealed-bonus-complete',
    ].includes(String(value.phase)) ||
    !isRecord(challenge) ||
    typeof challenge.targetCountryIso2 !== 'string' ||
    !/^[A-Z]{2}$/.test(challenge.targetCountryIso2) ||
    typeof challenge.targetCountryName !== 'string' ||
    !hasValidMainRound(value.mainRound) ||
    !isRecord(bonusRounds) ||
    !hasValidCapitalGuess(bonusRounds.capitalGuess) ||
    !hasValidCapitalPlace(bonusRounds.capitalPlace) ||
    !hasValidFlag(bonusRounds.flag) ||
    !isRecord(ui) ||
    !['daily-round', 'capital-guess', 'capital-place', 'flag'].includes(
      String(ui.activeStep),
    ) ||
    !isNullableString(ui.errorMessage)
  ) {
    return false
  }

  return hasValidProgression(value)
}

export function getStoredDailySession(
  dayKey: string,
  targetCountryIso2: string,
): DailySessionState | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const rawValue = window.localStorage.getItem(DAILY_SESSION_STORAGE_KEY)

    if (!rawValue) {
      return null
    }

    const envelope = JSON.parse(rawValue) as unknown

    if (
      !isRecord(envelope) ||
      envelope.version !== 2 ||
      !isDailySessionState(envelope.state)
    ) {
      return null
    }

    if (
      envelope.state.dayKey !== dayKey ||
      envelope.state.challenge.targetCountryIso2 !== targetCountryIso2
    ) {
      return null
    }

    return envelope.state
  } catch {
    return null
  }
}

export function setStoredDailySession(state: DailySessionState): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    window.localStorage.setItem(
      DAILY_SESSION_STORAGE_KEY,
      JSON.stringify({ version: 2, state }),
    )
    return true
  } catch {
    return false
  }
}

export function clearStoredDailySession(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.removeItem(DAILY_SESSION_STORAGE_KEY)
  } catch {
    return
  }
}

export function clearLegacyStorageKeys(): void {
  if (typeof window === 'undefined') {
    return
  }

  for (const key of LEGACY_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      return
    }
  }
}
