export function loadGlobeView() {
  return import('./GlobeView').then((module) => ({
    default: module.GlobeView,
  }))
}

export function loadMapView() {
  return import('./MapView').then((module) => ({
    default: module.MapView,
  }))
}

export function loadGameShell() {
  return import('./GameShell').then((module) => ({
    default: module.GameShell,
  }))
}
