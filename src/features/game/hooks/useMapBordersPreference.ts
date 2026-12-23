import { useCallback, useEffect, useMemo, useState } from 'react'
import { getStoredMapBorders, setStoredMapBorders } from '../lib/localStorage'
import type { MapBordersPreference } from '../lib/localStorage'

export function useMapBordersPreference({
  persist = true,
}: {
  persist?: boolean
} = {}) {
  const [borders, setBordersState] = useState<MapBordersPreference>('on')

  useEffect(() => {
    if (persist) {
      setBordersState(getStoredMapBorders())
    }
  }, [persist])

  const setBorders = useCallback(
    (value: MapBordersPreference) => {
      setBordersState(value)

      if (persist) {
        setStoredMapBorders(value)
      }
    },
    [persist],
  )

  return useMemo(
    () => ({
      borders,
      showBorders: borders === 'on',
      setBorders,
    }),
    [borders, setBorders],
  )
}
