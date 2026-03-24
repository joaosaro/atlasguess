import { useEffect, useState } from 'react'
import {
  clearStoredViewMode,
  getStoredViewMode,
  setStoredViewMode,
} from '../lib/localStorage'
import type { ViewMode } from '../types'
import { useConsentPreferences } from './useConsentPreferences'

export function useViewPreference({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const { canStorePreferences, needsPreferenceConsent, setCategoryConsent } =
    useConsentPreferences({ persist })
  const [preferredViewMode, setPreferredViewMode] = useState<ViewMode>('map')

  useEffect(() => {
    if (!persist) {
      setPreferredViewMode('map')
      return
    }

    if (canStorePreferences) {
      setPreferredViewMode(getStoredViewMode())
      return
    }

    clearStoredViewMode()
    setPreferredViewMode('map')
  }, [canStorePreferences, persist])

  useEffect(() => {
    if (!persist || !canStorePreferences) {
      return
    }

    setStoredViewMode(preferredViewMode)
  }, [canStorePreferences, persist, preferredViewMode])

  return {
    viewMode: preferredViewMode,
    setViewMode: setPreferredViewMode,
    canStorePreferences,
    needsPreferenceConsent,
    acceptPreferenceStorage: () => {
      if (persist) {
        setStoredViewMode(preferredViewMode)
      }

      setCategoryConsent('preferences', true)
    },
    declinePreferenceStorage: () => {
      clearStoredViewMode()
      setCategoryConsent('preferences', false)
    },
  }
}
