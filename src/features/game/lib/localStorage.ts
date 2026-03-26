import type { GuessFeedback, MapPoint, ViewMode } from '../types'

export const STORAGE_KEYS = {
  clientUserId: 'atlasguess:clientUserId',
  dailyGuess: 'atlasguess:dailyGuess',
  bonusDrafts: 'atlasguess:bonusDrafts',
  viewMode: 'atlasguess:viewMode',
  consentPreferences: 'atlasguess:consentPreferences',
  locale: 'atlasguess:locale',
} as const

export type ConsentCategory = 'preferences' | 'analytics' | 'marketing'

export interface StoredConsentPreferences {
  preferences: boolean | null
  analytics: boolean | null
  marketing: boolean | null
  updatedAt: string
}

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
  flagDraft: string | null
}

type ParsedStoredDailyGuess =
  | Partial<StoredDailyGuess>
  | Partial<LegacyStoredDailyGuess>

function createDefaultConsentPreferences(): StoredConsentPreferences {
  return {
    preferences: null,
    analytics: null,
    marketing: null,
    updatedAt: new Date(0).toISOString(),
  }
}

function isStoredConsentPreferences(
  value: unknown,
): value is StoredConsentPreferences {
  const consent = value as Partial<StoredConsentPreferences>

  return (
    typeof value === 'object' &&
    value !== null &&
    (consent.preferences === null || typeof consent.preferences === 'boolean') &&
    (consent.analytics === null || typeof consent.analytics === 'boolean') &&
    (consent.marketing === null || typeof consent.marketing === 'boolean') &&
    typeof consent.updatedAt === 'string'
  )
}

function isStoredBonusDrafts(value: unknown): value is StoredBonusDrafts {
  const drafts = value as Partial<StoredBonusDrafts>

  return (
    typeof value === 'object' &&
    value !== null &&
    typeof drafts.clientUserId === 'string' &&
    typeof drafts.dayKey === 'string' &&
    (drafts.capitalGuessDraft === null ||
      typeof drafts.capitalGuessDraft === 'string') &&
    (drafts.flagDraft === null || typeof drafts.flagDraft === 'string') &&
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

function readLocalStorage(key: string): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeLocalStorage(key: string, value: string): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function removeLocalStorage(key: string): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.removeItem(key)
  } catch {
    return
  }
}

export function isRequiredStorageAvailable(): boolean {
  if (typeof window === 'undefined') {
    return true
  }

  try {
    const probeKey = 'atlasguess:storageProbe'
    window.localStorage.setItem(probeKey, '1')
    window.localStorage.removeItem(probeKey)
    return true
  } catch {
    return false
  }
}

export function getStoredViewMode(): ViewMode {
  if (typeof window === 'undefined') {
    return 'map'
  }

  const value = readLocalStorage(STORAGE_KEYS.viewMode)
  return value === 'globe' || value === 'map' ? value : 'map'
}

export function setStoredViewMode(viewMode: ViewMode): void {
  writeLocalStorage(STORAGE_KEYS.viewMode, viewMode)
}

export function clearStoredViewMode(): void {
  removeLocalStorage(STORAGE_KEYS.viewMode)
}

export function getStoredLocale() {
  if (typeof window === 'undefined') {
    return null
  }

  const value = readLocalStorage(STORAGE_KEYS.locale)

  return typeof value === 'string' && value.length > 0 ? value : null
}

export function setStoredLocale(locale: string): void {
  writeLocalStorage(STORAGE_KEYS.locale, locale)
}

export function clearStoredLocale(): void {
  removeLocalStorage(STORAGE_KEYS.locale)
}

export function getOrCreateClientUserId(): string {
  if (typeof window === 'undefined') {
    return 'server-render'
  }

  const existing = readLocalStorage(STORAGE_KEYS.clientUserId)

  if (existing) {
    return existing
  }

  const generated = window.crypto.randomUUID()
  writeLocalStorage(STORAGE_KEYS.clientUserId, generated)
  return generated
}

export function getStoredDailyGuess(
  dayKey: string,
  clientUserId: string,
): StoredDailyGuess | null {
  if (typeof window === 'undefined' || !clientUserId) {
    return null
  }

  const rawValue = readLocalStorage(STORAGE_KEYS.dailyGuess)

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

  writeLocalStorage(STORAGE_KEYS.dailyGuess, JSON.stringify(dailyGuess))
}

export function clearStoredDailyGuess(): void {
  removeLocalStorage(STORAGE_KEYS.dailyGuess)
}

export function getStoredBonusDrafts(
  dayKey: string,
  clientUserId: string,
): StoredBonusDrafts | null {
  if (typeof window === 'undefined' || !clientUserId) {
    return null
  }

  const rawValue = readLocalStorage(STORAGE_KEYS.bonusDrafts)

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

  writeLocalStorage(STORAGE_KEYS.bonusDrafts, JSON.stringify(drafts))
}

export function clearStoredBonusDrafts(): void {
  removeLocalStorage(STORAGE_KEYS.bonusDrafts)
}

export function getStoredConsentPreferences(): StoredConsentPreferences {
  if (typeof window === 'undefined') {
    return createDefaultConsentPreferences()
  }

  const rawValue = readLocalStorage(STORAGE_KEYS.consentPreferences)

  if (!rawValue) {
    return createDefaultConsentPreferences()
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown

    if (!isStoredConsentPreferences(parsed)) {
      return createDefaultConsentPreferences()
    }

    return parsed
  } catch {
    return createDefaultConsentPreferences()
  }
}

export function setStoredConsentPreferences(
  consent: Omit<StoredConsentPreferences, 'updatedAt'>,
): void {
  if (typeof window === 'undefined') {
    return
  }

  writeLocalStorage(
    STORAGE_KEYS.consentPreferences,
    JSON.stringify({
      ...consent,
      updatedAt: new Date().toISOString(),
    } satisfies StoredConsentPreferences),
  )
}

export function clearStoredGameState(): void {
  removeLocalStorage(STORAGE_KEYS.clientUserId)
  removeLocalStorage(STORAGE_KEYS.dailyGuess)
  removeLocalStorage(STORAGE_KEYS.bonusDrafts)
  removeLocalStorage(STORAGE_KEYS.viewMode)
  removeLocalStorage(STORAGE_KEYS.locale)
  removeLocalStorage(STORAGE_KEYS.consentPreferences)
  removeLocalStorage('atlasguess:devOverrideCountryIso2')
}
