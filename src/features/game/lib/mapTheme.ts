/**
 * Map colours come from the design tokens (`--map-*`, see src/styles/tokens.css)
 * so Leaflet layers follow the active theme. Leaflet styles are JS objects, not
 * CSS, so we read the custom properties at runtime and re-apply on theme change.
 */
export interface MapPalette {
  land: string
  border: string
  target: string
  marker: string
  markerHalo: string
  measure: string
  revealFill: string
}

/** Dark-theme values, used during SSR, in tests, or if a variable is missing. */
export const DEFAULT_MAP_PALETTE: MapPalette = {
  land: '#252E2B',
  border: '#3A423F',
  target: '#9FC7B8',
  marker: '#E3E2DA',
  markerHalo: '#9FC7B8',
  measure: '#9FC7B8',
  revealFill: '#252E2B',
}

const VARIABLES: Record<keyof MapPalette, string> = {
  land: '--map-land',
  border: '--map-border',
  target: '--map-target',
  marker: '--map-marker',
  markerHalo: '--map-marker-halo',
  measure: '--map-measure',
  revealFill: '--color-surface-raised',
}

export function readMapPalette(): MapPalette {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DEFAULT_MAP_PALETTE
  }

  const styles = window.getComputedStyle(document.documentElement)
  const palette = { ...DEFAULT_MAP_PALETTE }

  for (const key of Object.keys(VARIABLES) as Array<keyof MapPalette>) {
    const value = styles.getPropertyValue(VARIABLES[key]).trim()

    if (value) {
      palette[key] = value
    }
  }

  return palette
}

/**
 * Calls `onChange` when the theme may have changed: the `data-theme` attribute
 * on <html>, or the system colour-scheme preference. Returns an unsubscribe.
 */
export function subscribeToThemeChange(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {}
  }

  const cleanups: Array<() => void> = []

  if (typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(onChange)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'style'],
    })
    cleanups.push(() => observer.disconnect())
  }

  if (typeof window.matchMedia === 'function') {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    query.addEventListener('change', onChange)
    cleanups.push(() => query.removeEventListener('change', onChange))
  }

  return () => cleanups.forEach((cleanup) => cleanup())
}
