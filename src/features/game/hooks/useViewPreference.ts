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
    if (persist) {
      setStoredViewMode(preferredViewMode)
    }
  }, [persist, preferredViewMode])

  return {
    viewMode: preferredViewMode,
    setViewMode: setPreferredViewMode,
  }
}
