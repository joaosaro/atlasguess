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
import { getStoredLocale, setStoredLocale } from '../lib/localStorage'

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

  const storedLocale = getStoredLocale()

  if (storedLocale) {
    return normalizeLocale(storedLocale) ?? 'en'
  }

  return detectBrowserLocale()
}

export function useLocalePreference({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const [locale, setLocaleState] = useState<SupportedLocale>(() =>
    getInitialLocale(persist),
  )

  useEffect(() => {
    if (!persist || typeof window === 'undefined') {
      return
    }

    setStoredLocale(locale)
  }, [locale, persist])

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
      canPersistLocale: persist,
      setLocale: (nextLocale: SupportedLocale) => {
        const normalized = normalizeLocale(nextLocale)

        if (!normalized) {
          return
        }

        setLocaleState(normalized)
      },
    }),
    [locale, persist],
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
