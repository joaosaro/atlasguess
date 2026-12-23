type Position = [number, number]
type Ring = Position[]
type Polygon = Ring[]

interface PolygonGeometry {
  type: 'Polygon'
  coordinates: Polygon
}

interface MultiPolygonGeometry {
  type: 'MultiPolygon'
  coordinates: Polygon[]
}

interface PolygonFeature {
  geometry: PolygonGeometry | MultiPolygonGeometry
}

interface PolygonFeatureCollection {
  type: 'FeatureCollection'
  features: PolygonFeature[]
}

function crossesAntimeridian(ring: Ring) {
  return ring.some(
    (position, index) =>
      index > 0 && Math.abs(position[0] - ring[index - 1][0]) > 180,
  )
}

function unwrapRing(ring: Ring) {
  if (ring.length === 0) {
    return []
  }

  const unwrapped: Ring = [[ring[0][0], ring[0][1]]]

  for (let index = 1; index < ring.length; index += 1) {
    const [originalLng, lat] = ring[index]
    const previousLng = unwrapped[index - 1][0]
    let lng = originalLng

    while (lng - previousLng > 180) lng -= 360
    while (lng - previousLng < -180) lng += 360

    unwrapped.push([lng, lat])
  }

  if (
    unwrapped.length > 1 &&
    unwrapped[0][0] === unwrapped.at(-1)?.[0] &&
    unwrapped[0][1] === unwrapped.at(-1)?.[1]
  ) {
    unwrapped.pop()
  }

  return unwrapped
}

function clipAgainstLongitude(
  ring: Ring,
  boundary: number,
  keepGreater: boolean,
) {
  const clipped: Ring = []

  for (let index = 0; index < ring.length; index += 1) {
    const current = ring[index]
    const previous = ring[(index + ring.length - 1) % ring.length]
    const currentInside = keepGreater
      ? current[0] >= boundary
      : current[0] <= boundary
    const previousInside = keepGreater
      ? previous[0] >= boundary
      : previous[0] <= boundary

    if (currentInside !== previousInside) {
      const ratio = (boundary - previous[0]) / (current[0] - previous[0])
      clipped.push([
        boundary,
        previous[1] + ratio * (current[1] - previous[1]),
      ])
    }

    if (currentInside) {
      clipped.push(current)
    }
  }

  return clipped
}

function closeRing(ring: Ring) {
  if (ring.length < 3) {
    return null
  }

  const first = ring[0]
  const last = ring.at(-1)

  if (last?.[0] !== first[0] || last[1] !== first[1]) {
    ring.push([first[0], first[1]])
  }

  return ring
}

function clipRingAtAntimeridian(ring: Ring) {
  const unwrapped = unwrapRing(ring)
  const longitudes = unwrapped.map(([lng]) => lng)
  const minLng = Math.min(...longitudes)
  const maxLng = Math.max(...longitudes)
  const firstWorld = Math.ceil((minLng - 180) / 360)
  const lastWorld = Math.floor((maxLng + 180) / 360)
  const pieces: Ring[] = []

  for (let world = firstWorld; world <= lastWorld; world += 1) {
    const shifted = unwrapped.map(
      ([lng, lat]) => [lng - world * 360, lat] as Position,
    )
    const leftClipped = clipAgainstLongitude(shifted, -180, true)
    const worldClipped = clipAgainstLongitude(leftClipped, 180, false)
    const closed = closeRing(worldClipped)

    if (closed) {
      pieces.push(closed)
    }
  }

  return pieces
}

function clipPolygon(polygon: Polygon) {
  const [outerRing, ...holes] = polygon

  if (polygon.length === 0 || !crossesAntimeridian(outerRing)) {
    return [polygon]
  }

  // The Natural Earth 110m polygons that cross the dateline have no holes.
  // Preserve any future holes only when they do not require reassociation.
  const clippedOuters = clipRingAtAntimeridian(outerRing)
  return clippedOuters.map((ring) => [ring, ...holes])
}

export function clipFeatureCollectionAtAntimeridian<
  T extends PolygonFeatureCollection,
>(featureCollection: T): T {
  return {
    ...featureCollection,
    features: featureCollection.features.map((feature) => {
      const polygons =
        feature.geometry.type === 'Polygon'
          ? [feature.geometry.coordinates]
          : feature.geometry.coordinates
      const clippedPolygons = polygons.flatMap(clipPolygon)

      if (
        feature.geometry.type === 'Polygon' &&
        clippedPolygons.length === 1
      ) {
        return feature
      }

      return {
        ...feature,
        geometry: {
          type: 'MultiPolygon',
          coordinates: clippedPolygons,
        },
      }
    }),
  } as T
}
