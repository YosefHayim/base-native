import type { MapPoint } from './location-picker-points'
import {
  findNearestCopy,
  type MapCamera,
  type MapSize,
  measureWorld,
  projectPoint,
  type WorldPoint,
} from './places-map-camera'

export interface MapPlace extends MapPoint {
  id: string
  title: string
  description?: string
}

export interface ProjectedPlace extends WorldPoint {
  place: MapPlace
}

// Places that stand too close together to be seen one by one. A place on its
// own is a group of one.
export interface PlacesGroup extends WorldPoint {
  id: string
  places: readonly MapPlace[]
}

interface MapWindow {
  camera: MapCamera
  size: MapSize
  // How far beyond the edges is still drawn.
  margin: number
}

interface MarkOnMap {
  key: string
  left: number
  top: number
  group: PlacesGroup
  // Others wait beyond the edge for the next drag.
  isInView: boolean
}

// Two pins never stand closer than this on the screen, so a finger always
// meets the right one.
const GROUP_DISTANCE = 48

// A chosen place is in good view this far around the middle, as a share of the
// map. Nothing covers it there.
const CLEAR_SHARE = 0.18

export function projectPlaces(places: readonly MapPlace[]): ProjectedPlace[] {
  return places.map(function project(place) {
    return { ...projectPoint(place), place }
  })
}

// A group stands on its first place, so it is never out at sea between two of
// them. Every place is in exactly one group.
export function groupPlaces(
  projectedPlaces: readonly ProjectedPlace[],
  zoom: number,
): PlacesGroup[] {
  const groupDistance = GROUP_DISTANCE / measureWorld(zoom)
  const groups: PlacesGroup[] = []
  let waiting = projectedPlaces

  while (waiting.length > 0) {
    const [first] = waiting

    if (first == null) {
      break
    }

    const members: MapPlace[] = []
    const others: ProjectedPlace[] = []

    for (const projected of waiting) {
      if (measureDistance(first, projected) < groupDistance) {
        members.push(projected.place)
      } else {
        others.push(projected)
      }
    }

    groups.push({
      id: first.place.id,
      x: first.x,
      y: first.y,
      places: members,
    })
    waiting = others
  }

  return groups
}

// Across the date line two places can be neighbors.
function measureDistance(from: WorldPoint, to: WorldPoint): number {
  const nearestX = findNearestCopy(to.x, from.x)

  return Math.hypot(nearestX - from.x, to.y - from.y)
}

// Places at the same address stay together, however close you go.
export function canGroupOpen(group: PlacesGroup, largestZoom: number): boolean {
  const projectedPlaces = projectPlaces(group.places)

  return groupPlaces(projectedPlaces, largestZoom).length > 1
}

export function findPlacesInView(
  projectedPlaces: readonly ProjectedPlace[],
  camera: MapCamera,
  size: MapSize,
): MapPlace[] {
  const world = measureWorld(camera.zoom)

  return projectedPlaces
    .filter(function isInView({ x, y }) {
      const right = (findNearestCopy(x, camera.x) - camera.x) * world
      const down = (y - camera.y) * world

      return (
        Math.abs(right) <= size.width / 2 && Math.abs(down) <= size.height / 2
      )
    })
    .map(function readPlace({ place }) {
      return place
    })
}

// Out of view, at an edge, or where the card is about to cover it.
export function isPlaceBeside(
  { x, y }: WorldPoint,
  camera: MapCamera,
  size: MapSize,
): boolean {
  const world = measureWorld(camera.zoom)
  const right = (findNearestCopy(x, camera.x) - camera.x) * world
  const down = (y - camera.y) * world
  const isFarAcross = Math.abs(right) > size.width * CLEAR_SHARE
  const isFarDown = Math.abs(down) > size.height * CLEAR_SHARE

  return isFarAcross || isFarDown
}

// Where the pins stand. A wide map goes on past the date line, and there the
// same group is drawn a second time.
export function placeMarks(
  groups: readonly PlacesGroup[],
  { camera, size, margin }: MapWindow,
): MarkOnMap[] {
  const world = measureWorld(camera.zoom)
  const marks: MarkOnMap[] = []

  for (const group of groups) {
    const nearestX = findNearestCopy(group.x, camera.x)
    const top = size.height / 2 + (group.y - camera.y) * world
    const isInHeight = top >= -margin && top <= size.height + margin

    for (const turn of [-1, 0, 1]) {
      const left = size.width / 2 + (nearestX + turn - camera.x) * world
      const isInWidth = left >= -margin && left <= size.width + margin

      if (isInWidth && isInHeight) {
        const worldNumber = Math.round(nearestX + turn - group.x)

        marks.push({
          key: `${group.id} ${worldNumber}`,
          left,
          top,
          group,
          isInView:
            left >= 0 && left <= size.width && top >= 0 && top <= size.height,
        })
      }
    }
  }

  return marks
}
