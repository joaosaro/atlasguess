import type { ViewMode } from '../types/game'

export const STORAGE_KEYS = {
  clientUserId: 'atlasguess:clientUserId',
  viewMode: 'atlasguess:viewMode',
} as const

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
