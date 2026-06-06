import type { ViewMode } from '../types'

export const STORAGE_KEYS = {
  viewMode: 'atlasguess:viewMode',
  locale: 'atlasguess:locale',
} as const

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
  const value = readLocalStorage(STORAGE_KEYS.viewMode)
  return value === 'globe' || value === 'map' ? value : 'map'
}

export function setStoredViewMode(viewMode: ViewMode): void {
  writeLocalStorage(STORAGE_KEYS.viewMode, viewMode)
}

export function clearStoredViewMode(): void {
  removeLocalStorage(STORAGE_KEYS.viewMode)
}

export function getStoredLocale(): string | null {
  const value = readLocalStorage(STORAGE_KEYS.locale)
  return typeof value === 'string' && value.length > 0 ? value : null
}

export function setStoredLocale(locale: string): void {
  writeLocalStorage(STORAGE_KEYS.locale, locale)
}

export function clearStoredLocale(): void {
  removeLocalStorage(STORAGE_KEYS.locale)
}
