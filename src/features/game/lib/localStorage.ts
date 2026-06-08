export const STORAGE_KEYS = {
  locale: 'atlasguess:locale',
  mapBorders: 'atlasguess:mapBorders',
} as const

export type MapBordersPreference = 'on' | 'off'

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

export function getStoredLocale(): string | null {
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

export function getStoredMapBorders(): MapBordersPreference {
  const value = readLocalStorage(STORAGE_KEYS.mapBorders)
  return value === 'off' ? 'off' : 'on'
}

export function setStoredMapBorders(value: MapBordersPreference): void {
  writeLocalStorage(STORAGE_KEYS.mapBorders, value)
}
