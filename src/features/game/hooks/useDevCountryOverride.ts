import { useEffect, useRef, useState } from 'react'
import { clearStoredDailySession } from '../lib/localDailySession'
import { isRequiredStorageAvailable } from '../lib/localStorage'
import { getDevCountryCatalogServerFn } from '../server/functions'
import type { CountryOption } from '../types'

const DEV_OVERRIDE_STORAGE_KEY = 'atlasguess:devOverrideCountryIso2'

function getStoredDevOverride(persist: boolean): string {
  if (!persist || !import.meta.env.DEV || typeof window === 'undefined') {
    return ''
  }

  try {
    return window.localStorage.getItem(DEV_OVERRIDE_STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

export function useDevCountryOverride({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const isDev = import.meta.env.DEV
  const [overrideIso2, setOverrideIso2] = useState(() =>
    getStoredDevOverride(persist),
  )
  const [resetNonce, setResetNonce] = useState(0)
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([])
  const didMountRef = useRef(false)

  useEffect(() => {
    if (!isDev) {
      return
    }

    void (async () => {
      const options = await getDevCountryCatalogServerFn()
      setCountryOptions(options ?? [])
    })()
  }, [isDev])

  useEffect(() => {
    if (
      !persist ||
      !isDev ||
      typeof window === 'undefined' ||
      !isRequiredStorageAvailable()
    ) {
      return
    }

    if (didMountRef.current) {
      clearStoredDailySession()
    } else {
      didMountRef.current = true
    }

    if (overrideIso2) {
      try {
        window.localStorage.setItem(DEV_OVERRIDE_STORAGE_KEY, overrideIso2)
      } catch {
        return
      }
      return
    }

    try {
      window.localStorage.removeItem(DEV_OVERRIDE_STORAGE_KEY)
    } catch {
      return
    }
  }, [isDev, overrideIso2, persist])

  function handleResetLocalGuess() {
    if (!isDev) {
      return
    }

    clearStoredDailySession()
    setOverrideIso2('')
    setResetNonce((current) => current + 1)
  }

  return {
    isDev,
    overrideIso2,
    setOverrideIso2,
    countryOptions,
    resetNonce,
    resetLocalGuess: handleResetLocalGuess,
  }
}
