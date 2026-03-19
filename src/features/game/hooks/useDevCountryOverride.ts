import { useEffect, useState } from 'react'
import { getDevCountryCatalogServerFn } from '../server/functions'
import type { CountryOption } from '../types'

const DEV_OVERRIDE_STORAGE_KEY = 'atlasguess:devOverrideCountryIso2'

function getStoredDevOverride(): string {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return ''
  }

  return window.localStorage.getItem(DEV_OVERRIDE_STORAGE_KEY) ?? ''
}

export function useDevCountryOverride() {
  const isDev = import.meta.env.DEV
  const [overrideIso2, setOverrideIso2] = useState(() => getStoredDevOverride())
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([])

  useEffect(() => {
    if (!isDev) {
      return
    }

    void (async () => {
      const options = await getDevCountryCatalogServerFn()
      setCountryOptions(options)
    })()
  }, [isDev])

  useEffect(() => {
    if (!isDev || typeof window === 'undefined') {
      return
    }

    if (overrideIso2) {
      window.localStorage.setItem(DEV_OVERRIDE_STORAGE_KEY, overrideIso2)
      return
    }

    window.localStorage.removeItem(DEV_OVERRIDE_STORAGE_KEY)
  }, [isDev, overrideIso2])

  return {
    isDev,
    overrideIso2,
    setOverrideIso2,
    countryOptions,
  }
}
