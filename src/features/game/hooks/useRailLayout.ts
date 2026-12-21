import { useEffect, useState } from 'react'

/**
 * Keep in sync with the rail media query in features/game/styles.css.
 * Wide landscape screens put the map on the left and the steps in a side rail.
 */
export const RAIL_LAYOUT_QUERY =
  '(min-width: 1024px) and (min-aspect-ratio: 6/5)'

export function useRailLayout(): boolean {
  const [isRail, setIsRail] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !('matchMedia' in window)) {
      return
    }

    const query = window.matchMedia(RAIL_LAYOUT_QUERY)
    const update = () => setIsRail(query.matches)

    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return isRail
}
