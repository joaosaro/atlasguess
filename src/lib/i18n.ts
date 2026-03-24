import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import cs from '../locales/cs'
import da from '../locales/da'
import en from '../locales/en'
import es from '../locales/es'
import fr from '../locales/fr'
import pl from '../locales/pl'
import pt from '../locales/pt'

export const SUPPORTED_LOCALES = ['en', 'pt', 'fr', 'es', 'cs', 'pl', 'da'] as const

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: 'English',
  pt: 'Português',
  fr: 'Français',
  es: 'Español',
  cs: 'Čeština',
  pl: 'Polski',
  da: 'Dansk',
}

const resources = {
  en: { translation: en },
  pt: { translation: pt },
  fr: { translation: fr },
  es: { translation: es },
  cs: { translation: cs },
  pl: { translation: pl },
  da: { translation: da },
} as const

let initializationPromise: Promise<typeof i18n> | null = null

export function normalizeLocale(
  value: string | null | undefined,
): SupportedLocale | null {
  if (!value) {
    return null
  }

  const normalized = value.trim().toLowerCase()

  if (!normalized) {
    return null
  }

  const [base] = normalized.split(/[-_]/)

  return SUPPORTED_LOCALES.includes(base as SupportedLocale)
    ? (base as SupportedLocale)
    : null
}

export function detectBrowserLocale(): SupportedLocale {
  if (typeof navigator === 'undefined') {
    return 'en'
  }

  const candidates = navigator.languages.length
    ? navigator.languages
    : [navigator.language]

  for (const candidate of candidates) {
    const normalized = normalizeLocale(candidate)

    if (normalized) {
      return normalized
    }
  }

  return 'en'
}

export function ensureI18n() {
  if (!initializationPromise) {
    initializationPromise = i18n
      .use(initReactI18next)
      .init({
        resources,
        lng: 'en',
        fallbackLng: 'en',
        supportedLngs: [...SUPPORTED_LOCALES],
        interpolation: {
          escapeValue: false,
        },
        returnEmptyString: false,
      })
      .then(() => i18n)
  }

  return initializationPromise
}

export const translator = {
  gettext(key: string, vars?: Record<string, unknown>) {
    return i18n.t(key, vars)
  },
  ngettext(
    singular: string,
    plural: string,
    count: number,
    vars?: Record<string, unknown>,
  ) {
    return i18n.t(count === 1 ? singular : plural, {
      count,
      ...vars,
    })
  },
  pgettext(context: string, key: string, vars?: Record<string, unknown>) {
    return i18n.t(`${key}_${context}`, {
      defaultValue: i18n.t(key, vars),
      ...vars,
    })
  },
  async setLocale(locale: SupportedLocale) {
    await ensureI18n()
    await i18n.changeLanguage(locale)
  },
  getLocale(): SupportedLocale {
    return normalizeLocale(i18n.resolvedLanguage ?? i18n.language) ?? 'en'
  },
  has(key: string) {
    return i18n.exists(key)
  },
}

void ensureI18n()

export { i18n }
