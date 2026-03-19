import type { GuessFeedback, MapPoint, ViewMode } from '../types'

export const STORAGE_KEYS = {
  clientUserId: 'atlasguess:clientUserId',
  dailyGuess: 'atlasguess:dailyGuess',
  viewMode: 'atlasguess:viewMode',
} as const

interface StoredDailyGuess {
  clientUserId: string
  dayKey: string
  confirmedPoint: MapPoint
  feedback: GuessFeedback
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
    const parsed = JSON.parse(rawValue) as Partial<StoredDailyGuess>

    if (
      parsed.dayKey !== dayKey ||
      parsed.clientUserId !== clientUserId ||
      !parsed.confirmedPoint ||
      !parsed.feedback
    ) {
      return null
    }

    return parsed as StoredDailyGuess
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
