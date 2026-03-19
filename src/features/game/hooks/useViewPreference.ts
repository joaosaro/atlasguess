import { useEffect, useState } from 'react'
import { getStoredViewMode, setStoredViewMode } from '../lib/localStorage'
import type { ViewMode } from '../types'

export function useViewPreference() {
  const [viewMode, setViewMode] = useState<ViewMode>(() => getStoredViewMode())

  useEffect(() => {
    setViewMode(getStoredViewMode())
  }, [])

  useEffect(() => {
    setStoredViewMode(viewMode)
  }, [viewMode])

  return {
    viewMode,
    setViewMode,
  }
}
