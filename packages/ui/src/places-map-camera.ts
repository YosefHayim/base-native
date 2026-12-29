import type { MapPoint } from './location-picker-points'

// The whole world is one square, from 0 to 1 in both directions. This is Web
// Mercator, the drawing that nearly all map pictures use.
export interface WorldPoint {
  x: number
  y: number
}

// What stands in the middle of the map, and how close it is. East of the date
// line x goes on above 1, so a long way around the world never jumps back.
export interface MapCamera extends WorldPoint {
  zoom: number
}

export interface MapSize {
  width: number
  height: number
}

// In points on the screen, from the middle of the map.
export interface MapSpot {
  right: number
  down: number
}

interface CameraLimits {
  size: MapSize
  largestZoom: number
}

// The square ends here. The poles themselves would be endlessly far away.
export const NORTHERNMOST = 85.0511287798066

// At zoom 0 the world is one picture of this side.
export const TILE_SIDE = 256

// Between the outermost places and the edge of the map.
const FIT_PADDING = 56

// Most land lies north of the equator.
const MIDDLE_OF_THE_LAND = 0.4

// Below this, two views are equally close.
const SAME_ZOOM = 0.001

export function projectPoint({ latitude, longitude }: MapPoint): WorldPoint {
  const shownLatitude = limit(latitude, -NORTHERNMOST, NORTHERNMOST)
  const sine = Math.sin((shownLatitude * Math.PI) / 180)

  return {
    x: (longitude + 180) / 360,
    y: 0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI),
  }
}

export function findPoint({ x, y }: WorldPoint): MapPoint {
  const angle = Math.atan(Math.sinh(Math.PI * (1 - 2 * y)))

  return {
    latitude: (angle * 180) / Math.PI,
    longitude: keepInWorld(x) * 360 - 180,
  }
}

// Around the world once, and you are where you were.
export function keepInWorld(x: number): number {
  return x - Math.floor(x)
}

// The same place, but on the side of the date line that is closer.
export function findNearestCopy(x: number, target: number): number {
  return x + Math.round(target - x)
}

export function measureWorld(zoom: number): number {
  return TILE_SIDE * 2 ** zoom
}

// The whole world from side to side, once.
export function findLeastZoom({ width }: MapSize): number {
  return Math.log2(Math.max(width, TILE_SIDE) / TILE_SIDE)
}

export function limitCamera(
  { x, y, zoom }: MapCamera,
  { size, largestZoom }: CameraLimits,
): MapCamera {
  const leastZoom = findLeastZoom(size)
  const shownZoom = limit(zoom, leastZoom, Math.max(leastZoom, largestZoom))
  const halfHeight = size.height / 2 / measureWorld(shownZoom)

  // A close map stays inside the world, and on a tall map the whole world stays
  // inside the map.
  const northernmost = Math.min(halfHeight, 1 - halfHeight)
  const southernmost = Math.max(halfHeight, 1 - halfHeight)

  return { x, y: limit(y, northernmost, southernmost), zoom: shownZoom }
}

export function isSameView(first: MapCamera, second: MapCamera): boolean {
  return first.x == second.x && first.y == second.y && first.zoom == second.zoom
}

// The map follows the finger, so what the camera looks at goes the other way.
export function dragCamera(camera: MapCamera, way: MapSpot): MapCamera {
  const world = measureWorld(camera.zoom)

  return {
    x: camera.x - way.right / world,
    y: camera.y - way.down / world,
    zoom: camera.zoom,
  }
}

// What lies under the finger stays under it.
export function zoomCamera(
  camera: MapCamera,
  spot: MapSpot,
  zoom: number,
): MapCamera {
  const world = measureWorld(camera.zoom)
  const nextWorld = measureWorld(zoom)

  return {
    x: camera.x + spot.right / world - spot.right / nextWorld,
    y: camera.y + spot.down / world - spot.down / nextWorld,
    zoom,
  }
}

// The view at this share of the way. It holds one spot of the map still all the
// way, so zooming around a finger doesn't sway.
export function mixCameras(
  from: MapCamera,
  to: MapCamera,
  share: number,
): MapCamera {
  const zoom = from.zoom + (to.zoom - from.zoom) * share
  let middleShare = share

  if (Math.abs(to.zoom - from.zoom) > SAME_ZOOM) {
    const shrinkNow = 2 ** (from.zoom - zoom)
    const shrinkAtEnd = 2 ** (from.zoom - to.zoom)

    middleShare = (1 - shrinkNow) / (1 - shrinkAtEnd)
  }

  return {
    x: from.x + (to.x - from.x) * middleShare,
    y: from.y + (to.y - from.y) * middleShare,
    zoom,
  }
}

// The closest view that has all these places in it, on the shorter way around
// the world: Fiji and Samoa are neighbors, not a world apart.
export function fitCamera(
  points: readonly WorldPoint[],
  { size, largestZoom }: CameraLimits,
): MapCamera {
  const leastZoom = findLeastZoom(size)

  if (points.length == 0) {
    return limitCamera(
      { x: 0.5, y: MIDDLE_OF_THE_LAND, zoom: leastZoom },
      { size, largestZoom },
    )
  }

  const { west, width } = findShortestWidth(points)
  const heights = points.map(function readHeight(point) {
    return point.y
  })
  const north = Math.min(...heights)
  const south = Math.max(...heights)
  const height = south - north

  const freeWidth = Math.max(size.width - FIT_PADDING * 2, 1)
  const freeHeight = Math.max(size.height - FIT_PADDING * 2, 1)
  const zoomForWidth = Math.log2(freeWidth / (width * TILE_SIDE))
  const zoomForHeight = Math.log2(freeHeight / (height * TILE_SIDE))
  const zoom = Math.min(zoomForWidth, zoomForHeight, largestZoom)

  return limitCamera(
    { x: west + width / 2, y: north + height / 2, zoom },
    { size, largestZoom },
  )
}

// The widest empty stretch around the world is the one to leave out.
function findShortestWidth(points: readonly WorldPoint[]) {
  const fromWest = points
    .map(function readPlaceInWorld(point) {
      return keepInWorld(point.x)
    })
    .toSorted(function compare(first, second) {
      return first - second
    })

  const westernmost = fromWest[0] ?? 0
  const easternmost = fromWest.at(-1) ?? 0
  let west = westernmost
  let widestGap = westernmost + 1 - easternmost
  let previous = westernmost

  for (const x of fromWest) {
    if (x - previous > widestGap) {
      widestGap = x - previous
      west = x
    }

    previous = x
  }

  return { west, width: 1 - widestGap }
}

function limit(amount: number, least: number, most: number): number {
  return Math.max(least, Math.min(amount, most))
}
