import type { ComponentType } from 'react'
import type * as LeafletModule from 'leaflet'

let leafletModulePromise: Promise<typeof LeafletModule> | null = null
let globeModulePromise: Promise<{
  default: ComponentType<Record<string, unknown>>
}> | null = null

export function loadLeafletModule() {
  if (!leafletModulePromise) {
    leafletModulePromise = import('leaflet')
  }

  return leafletModulePromise
}

export function loadGlobeModule() {
  if (!globeModulePromise) {
    globeModulePromise = import('react-globe.gl').then((module) => ({
      default: module.default as ComponentType<Record<string, unknown>>,
    }))
  }

  return globeModulePromise
}
