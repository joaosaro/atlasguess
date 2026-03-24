import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { I18nextProvider } from 'react-i18next'
import type { SupportedLocale } from '../../../lib/i18n'
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  detectBrowserLocale,
  i18n,
  normalizeLocale,
  translator,
} from '../../../lib/i18n'
import {
  clearStoredLocale,
  getStoredConsentPreferences,
  getStoredLocale,
  setStoredLocale,
} from '../lib/localStorage'
import { useConsentPreferences } from './useConsentPreferences'

interface LocalePreferenceController {
  locale: SupportedLocale
  supportedLocales: readonly SupportedLocale[]
  localeLabels: Readonly<Record<SupportedLocale, string>>
  canPersistLocale: boolean
  setLocale: (locale: SupportedLocale) => void
}

const LocalePreferenceContext = createContext<LocalePreferenceController>({
  locale: 'en',
  supportedLocales: SUPPORTED_LOCALES,
  localeLabels: LOCALE_LABELS,
  canPersistLocale: false,
  setLocale: () => {},
})

function getInitialLocale(persist: boolean): SupportedLocale {
  if (!persist || typeof window === 'undefined') {
    return 'en'
  }

  const canUseStoredLocale =
    getStoredConsentPreferences().preferences === true &&
    Boolean(getStoredLocale())

  if (canUseStoredLocale) {
    return normalizeLocale(getStoredLocale()) ?? 'en'
  }

  return detectBrowserLocale()
}

export function useLocalePreference({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const { canStorePreferences } = useConsentPreferences({ persist })
  const [locale, setLocaleState] = useState<SupportedLocale>(() =>
    getInitialLocale(persist),
  )

  useEffect(() => {
    if (!persist || typeof window === 'undefined') {
      return
    }

    if (canStorePreferences) {
      setStoredLocale(locale)
      return
    }

    clearStoredLocale()
  }, [canStorePreferences, locale, persist])

  useEffect(() => {
    void translator.setLocale(locale)

    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale
    }
  }, [locale])

  return useMemo(
    () => ({
      locale,
      supportedLocales: SUPPORTED_LOCALES,
      localeLabels: LOCALE_LABELS,
      canPersistLocale: canStorePreferences,
      setLocale: (nextLocale: SupportedLocale) => {
        const normalized = normalizeLocale(nextLocale)

        if (!normalized) {
          return
        }

        setLocaleState(normalized)
      },
    }),
    [canStorePreferences, locale],
  )
}

export function LocalePreferenceProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const controller = useLocalePreference()

  return (
    <I18nextProvider i18n={i18n}>
      <LocalePreferenceContext.Provider value={controller}>
        {children}
      </LocalePreferenceContext.Provider>
    </I18nextProvider>
  )
}

export function useLocalePreferenceController() {
  return useContext(LocalePreferenceContext)
}
