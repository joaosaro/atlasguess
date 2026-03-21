import { useEffect, useRef, useState } from 'react'
import { clearStoredGameState } from '../lib/localStorage'
import { getDevCountryCatalogServerFn } from '../server/functions'
import type { CountryOption } from '../types'

const DEV_OVERRIDE_STORAGE_KEY = 'atlasguess:devOverrideCountryIso2'

function getStoredDevOverride(persist: boolean): string {
  if (!persist || !import.meta.env.DEV || typeof window === 'undefined') {
    return ''
  }

  return window.localStorage.getItem(DEV_OVERRIDE_STORAGE_KEY) ?? ''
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
      setCountryOptions(options)
    })()
  }, [isDev])

  useEffect(() => {
    if (!persist || !isDev || typeof window === 'undefined') {
      return
    }

    if (didMountRef.current) {
      clearStoredGameState()
    } else {
      didMountRef.current = true
    }

    if (overrideIso2) {
      window.localStorage.setItem(DEV_OVERRIDE_STORAGE_KEY, overrideIso2)
      return
    }

    window.localStorage.removeItem(DEV_OVERRIDE_STORAGE_KEY)
  }, [isDev, overrideIso2, persist])

  function handleResetLocalGuess() {
    if (!isDev) {
      return
    }

    clearStoredGameState()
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
