import { useEffect, useState } from 'react'
import { getStoredViewMode, setStoredViewMode } from '../lib/localStorage'
import type { ViewMode } from '../types'

export function useViewPreference() {
  const [preferredViewMode, setPreferredViewMode] = useState<ViewMode>(() =>
    getStoredViewMode(),
  )

  useEffect(() => {
    setPreferredViewMode(getStoredViewMode())
  }, [])

  useEffect(() => {
    setStoredViewMode(preferredViewMode)
  }, [preferredViewMode])

  return {
    viewMode: preferredViewMode,
    setViewMode: setPreferredViewMode,
  }
}
