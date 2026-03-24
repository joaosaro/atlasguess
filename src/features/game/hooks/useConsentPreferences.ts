import { useEffect, useState } from 'react'
import type {
  ConsentCategory,
  StoredConsentPreferences,
} from '../lib/localStorage'
import {
  getStoredConsentPreferences,
  setStoredConsentPreferences,
} from '../lib/localStorage'

const EMPTY_CONSENT_STATE: StoredConsentPreferences = {
  preferences: null,
  analytics: null,
  marketing: null,
  updatedAt: new Date(0).toISOString(),
}

export function useConsentPreferences({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const [consent, setConsent] = useState<StoredConsentPreferences>(() =>
    persist ? getStoredConsentPreferences() : EMPTY_CONSENT_STATE,
  )

  useEffect(() => {
    if (!persist) {
      setConsent(EMPTY_CONSENT_STATE)
      return
    }

    setConsent(getStoredConsentPreferences())
  }, [persist])

  function setCategoryConsent(category: ConsentCategory, value: boolean) {
    setConsent((current) => {
      const next: StoredConsentPreferences = {
        ...current,
        [category]: value,
        updatedAt: new Date().toISOString(),
      }

      if (persist) {
        setStoredConsentPreferences({
          preferences: next.preferences,
          analytics: next.analytics,
          marketing: next.marketing,
        })
      }

      return next
    })
  }

  return {
    consent,
    canStorePreferences: consent.preferences === true,
    needsPreferenceConsent: consent.preferences === null,
    setCategoryConsent,
  }
}
