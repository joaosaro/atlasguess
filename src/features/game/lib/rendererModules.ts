import type * as LeafletModule from 'leaflet'

let leafletModulePromise: Promise<typeof LeafletModule> | null = null

export function loadLeafletModule() {
  if (!leafletModulePromise) {
    leafletModulePromise = import('leaflet')
  }

  return leafletModulePromise
}
