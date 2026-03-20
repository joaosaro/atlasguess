import { useEffect, useState } from 'react'
import { getStoredViewMode, setStoredViewMode } from '../lib/localStorage'
import type { ViewMode } from '../types'

export function useViewPreference({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const [preferredViewMode, setPreferredViewMode] = useState<ViewMode>(() =>
    persist ? getStoredViewMode() : 'map',
  )

  useEffect(() => {
    if (!persist) {
      setPreferredViewMode('map')
      return
    }

    setPreferredViewMode(getStoredViewMode())
  }, [persist])

  useEffect(() => {
    if (!persist) {
      return
    }

    setStoredViewMode(preferredViewMode)
  }, [persist, preferredViewMode])

  return {
    viewMode: preferredViewMode,
    setViewMode: setPreferredViewMode,
  }
}
