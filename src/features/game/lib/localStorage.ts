import type { GuessFeedback, MapPoint, ViewMode } from '../types'

export const STORAGE_KEYS = {
  clientUserId: 'atlasguess:clientUserId',
  dailyGuess: 'atlasguess:dailyGuess',
  bonusDrafts: 'atlasguess:bonusDrafts',
  viewMode: 'atlasguess:viewMode',
} as const

export type StoredDailyGuess =
  | {
      status: 'pending'
      clientUserId: string
      dayKey: string
      confirmedPoint: MapPoint
    }
  | {
      status: 'resolved'
      clientUserId: string
      dayKey: string
      confirmedPoint: MapPoint
      feedback: GuessFeedback
    }

interface LegacyStoredDailyGuess {
  clientUserId: string
  dayKey: string
  confirmedPoint: MapPoint
  feedback: GuessFeedback | null
}

export interface StoredBonusDrafts {
  clientUserId: string
  dayKey: string
  capitalGuessDraft: string | null
  capitalPlacementDraft: MapPoint | null
}

type ParsedStoredDailyGuess =
  | Partial<StoredDailyGuess>
  | Partial<LegacyStoredDailyGuess>

function isStoredBonusDrafts(value: unknown): value is StoredBonusDrafts {
  const drafts = value as Partial<StoredBonusDrafts>

  return (
    typeof value === 'object' &&
    value !== null &&
    typeof drafts.clientUserId === 'string' &&
    typeof drafts.dayKey === 'string' &&
    (drafts.capitalGuessDraft === null ||
      typeof drafts.capitalGuessDraft === 'string') &&
    (drafts.capitalPlacementDraft === null ||
      isStoredPoint(drafts.capitalPlacementDraft))
  )
}

function isStoredPoint(value: unknown): value is MapPoint {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as MapPoint).lat === 'number' &&
    typeof (value as MapPoint).lng === 'number'
  )
}

function isStoredGuessFeedback(value: unknown): value is GuessFeedback {
  const feedback = value as Partial<GuessFeedback>

  return (
    typeof value === 'object' &&
    value !== null &&
    typeof feedback.inside === 'boolean' &&
    typeof feedback.distanceKm === 'number' &&
    typeof feedback.direction === 'string' &&
    isStoredPoint(feedback.targetPoint) &&
    typeof feedback.targetGeometry === 'object'
  )
}

export function getStoredViewMode(): ViewMode {
  if (typeof window === 'undefined') {
    return 'map'
  }

  const value = window.localStorage.getItem(STORAGE_KEYS.viewMode)
  return value === 'globe' || value === 'map' ? value : 'map'
}

export function setStoredViewMode(viewMode: ViewMode): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEYS.viewMode, viewMode)
}

export function getOrCreateClientUserId(): string {
  if (typeof window === 'undefined') {
    return 'server-render'
  }

  const existing = window.localStorage.getItem(STORAGE_KEYS.clientUserId)

  if (existing) {
    return existing
  }

  const generated = window.crypto.randomUUID()
  window.localStorage.setItem(STORAGE_KEYS.clientUserId, generated)
  return generated
}

export function getStoredDailyGuess(
  dayKey: string,
  clientUserId: string,
): StoredDailyGuess | null {
  if (typeof window === 'undefined' || !clientUserId) {
    return null
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEYS.dailyGuess)

  if (!rawValue) {
    return null
  }

  try {
    const parsed = JSON.parse(rawValue) as ParsedStoredDailyGuess

    if (
      parsed.dayKey !== dayKey ||
      parsed.clientUserId !== clientUserId ||
      !isStoredPoint(parsed.confirmedPoint)
    ) {
      return null
    }

    if ('status' in parsed && parsed.status === 'pending') {
      return {
        status: 'pending',
        clientUserId: parsed.clientUserId,
        dayKey: parsed.dayKey,
        confirmedPoint: parsed.confirmedPoint,
      }
    }

    if (
      'status' in parsed &&
      parsed.status === 'resolved' &&
      'feedback' in parsed &&
      isStoredGuessFeedback(parsed.feedback)
    ) {
      return {
        status: 'resolved',
        clientUserId: parsed.clientUserId,
        dayKey: parsed.dayKey,
        confirmedPoint: parsed.confirmedPoint,
        feedback: parsed.feedback,
      }
    }

    if (
      'feedback' in parsed &&
      (parsed.feedback === null || isStoredGuessFeedback(parsed.feedback))
    ) {
      if (parsed.feedback === null) {
        return {
          status: 'pending',
          clientUserId: parsed.clientUserId,
          dayKey: parsed.dayKey,
          confirmedPoint: parsed.confirmedPoint,
        }
      }

      return {
        status: 'resolved',
        clientUserId: parsed.clientUserId,
        dayKey: parsed.dayKey,
        confirmedPoint: parsed.confirmedPoint,
        feedback: parsed.feedback,
      }
    }

    return null
  } catch {
    return null
  }
}

export function setStoredDailyGuess(dailyGuess: StoredDailyGuess): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(
    STORAGE_KEYS.dailyGuess,
    JSON.stringify(dailyGuess),
  )
}

export function clearStoredDailyGuess(): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(STORAGE_KEYS.dailyGuess)
}

export function getStoredBonusDrafts(
  dayKey: string,
  clientUserId: string,
): StoredBonusDrafts | null {
  if (typeof window === 'undefined' || !clientUserId) {
    return null
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEYS.bonusDrafts)

  if (!rawValue) {
    return null
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown

    if (!isStoredBonusDrafts(parsed)) {
      return null
    }

    if (parsed.dayKey !== dayKey || parsed.clientUserId !== clientUserId) {
      return null
    }

    return parsed
  } catch {
    return null
  }
}

export function setStoredBonusDrafts(drafts: StoredBonusDrafts): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(STORAGE_KEYS.bonusDrafts, JSON.stringify(drafts))
}

export function clearStoredBonusDrafts(): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(STORAGE_KEYS.bonusDrafts)
}

export function clearStoredGameState(): void {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(STORAGE_KEYS.clientUserId)
  window.localStorage.removeItem(STORAGE_KEYS.dailyGuess)
  window.localStorage.removeItem(STORAGE_KEYS.bonusDrafts)
  window.localStorage.removeItem(STORAGE_KEYS.viewMode)
  window.localStorage.removeItem('atlasguess:devOverrideCountryIso2')
}
