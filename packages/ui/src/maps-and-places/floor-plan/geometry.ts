import { keepBetween } from '../../device/keep-between'

// Left and top, in the plan's own units: meters, feet or anything else.
export type FloorPoint = readonly [number, number]

export type FloorState = 'free' | 'busy' | 'closed'

export interface FloorRoom {
  id: string
  label: string
  points: readonly FloorPoint[]
  description?: string
  state?: FloorState
  lamp?: FloorPoint
}

export interface FloorOpening {
  from: FloorPoint
  to: FloorPoint
}

export type DoorSwing = 'left' | 'right' | 'none'

export interface FloorDoor extends FloorOpening {
  // The door hangs at `from`. Its side is seen by looking from there at `to`.
  swing?: DoorSwing
}

export interface FloorItem {
  id: string
  label: string
  shape: 'round' | 'long'
  center: FloorPoint
  width: number
  height: number
  seats?: number
  state?: FloorState
}

export interface Area {
  left: number
  top: number
  width: number
  height: number
}

export interface PlacedRoom {
  room: FloorRoom
  nameArea: Area
  otherAreas: Area[]
  lamp: FloorPoint
  lampPlace: LampPlace
}

export type LampPlace = 'above-name' | 'beside-name'

export interface LightFan {
  points: FloorPoint[]
  start: FloorPoint
  end: FloorPoint
  intoRoom: FloorRoom | undefined
}

interface FanRequest {
  opening: FloorOpening
  room: FloorRoom
  rooms: readonly FloorRoom[]
  lamp: FloorPoint
  reach: number
  outsideReach: number
}

interface PassedLight {
  corner: FloorPoint
  lamp: FloorPoint
  outward: FloorPoint
  reach: number
}

const MARGIN_SHARE = 0.06

export function measurePlan(rooms: readonly FloorRoom[]): Area {
  const allPoints = rooms.flatMap(function listPoints(room) {
    return room.points
  })

  if (allPoints.length == 0) {
    return { left: 0, top: 0, width: 1, height: 1 }
  }

  const bounds = measureBounds(allPoints)
  const margin = Math.max(bounds.width, bounds.height) * MARGIN_SHARE

  return {
    left: bounds.left - margin,
    top: bounds.top - margin,
    width: bounds.width + margin * 2,
    height: bounds.height + margin * 2,
  }
}

export function placeRoom(room: FloorRoom): PlacedRoom {
  const insideAreas = listInsideAreas(room.points)
  const nameArea = pickLargestArea(insideAreas)
  const lampPlace = pickLampPlace(nameArea)

  const otherAreas = listSmallestAreas(room.points).filter(
    function isOutsideNameArea(area) {
      return isAreaInside(area, nameArea) == false
    },
  )

  const lamp = room.lamp ?? placeLamp(nameArea, lampPlace)

  return { room, nameArea, otherAreas, lamp, lampPlace }
}

// Top to bottom, and from left to right where two rooms start at the same height.
export function sortForReading(rooms: readonly PlacedRoom[]): PlacedRoom[] {
  return [...rooms].sort(function compareRooms(first, second) {
    const isSameRow = first.nameArea.top == second.nameArea.top

    if (isSameRow) {
      return first.nameArea.left - second.nameArea.left
    }

    return first.nameArea.top - second.nameArea.top
  })
}

// A line from the point to the far right crosses the outline an odd number of
// times when the point is inside.
export function isPointInside(
  points: readonly FloorPoint[],
  [left, top]: FloorPoint,
): boolean {
  let isInside = false

  for (const { from, to } of listEdges(points)) {
    const isBesideEdge = from[1] > top != to[1] > top

    if (isBesideEdge) {
      const shareAlong = (top - from[1]) / (to[1] - from[1])
      const crossingLeft = from[0] + (to[0] - from[0]) * shareAlong

      if (left < crossingLeft) {
        isInside = isInside == false
      }
    }
  }

  return isInside
}

export function listEdges(points: readonly FloorPoint[]): FloorOpening[] {
  const edges: FloorOpening[] = []
  let from = points.at(-1)

  for (const to of points) {
    if (from != null) {
      edges.push({ from, to })
    }

    from = to
  }

  return edges
}

// Light leaves the lamp in straight lines, so what passes an opening gets wider
// behind it.
export function describeLightFan({
  opening,
  room,
  rooms,
  lamp,
  reach,
  outsideReach,
}: FanRequest): LightFan | undefined {
  const middle = readMiddle(opening)
  const across = readAcross(opening)
  const isRoomAhead = isPointInside(room.points, move(middle, across, 0.01))
  const isRoomBehind = isPointInside(room.points, move(middle, across, -0.01))

  if (isRoomAhead == isRoomBehind) {
    return undefined
  }

  let outward = across

  if (isRoomAhead) {
    outward = [-across[0], -across[1]]
  }

  const nearestOutside = move(middle, outward, 0.01)

  const intoRoom = rooms.find(function isBehindOpening(otherRoom) {
    return isPointInside(otherRoom.points, nearestOutside)
  })

  let fanReach = reach

  if (intoRoom == null) {
    fanReach = Math.min(reach, outsideReach)
  }

  const passing = { lamp, outward, reach: fanReach }
  const farFrom = passLight({ ...passing, corner: opening.from })
  const farTo = passLight({ ...passing, corner: opening.to })

  return {
    points: [opening.from, opening.to, farTo, farFrom],
    start: middle,
    end: move(middle, outward, fanReach),
    intoRoom,
  }
}

// Where the free end of an open door stands.
export function placeDoorEnd({ from, to, swing }: FloorDoor): FloorPoint {
  const acrossLeft = to[1] - from[1]
  const acrossTop = to[0] - from[0]

  if (swing == 'left') {
    return [from[0] + acrossLeft, from[1] - acrossTop]
  }

  return [from[0] - acrossLeft, from[1] + acrossTop]
}

// A lamp is wider than a point, so the edge of its light is soft.
export function listLampSpots(
  lamp: FloorPoint,
  opening: FloorOpening,
): FloorPoint[] {
  const [acrossLeft, acrossTop] = readAcross(opening)
  const along: FloorPoint = [acrossTop, -acrossLeft]
  const spread = measureLength(opening) * 0.4

  return [move(lamp, along, -spread), lamp, move(lamp, along, spread)]
}

export function measureLength({ from, to }: FloorOpening): number {
  return Math.hypot(to[0] - from[0], to[1] - from[1])
}

// One long step, always sideways to the opening.
export function readAcross(opening: FloorOpening): FloorPoint {
  const { from, to } = opening
  const length = measureLength(opening)

  if (length == 0) {
    return [0, 0]
  }

  return [(from[1] - to[1]) / length, (to[0] - from[0]) / length]
}

export function readMiddle({ from, to }: FloorOpening): FloorPoint {
  return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
}

export function move(
  point: FloorPoint,
  direction: FloorPoint,
  distance: number,
): FloorPoint {
  return [
    point[0] + direction[0] * distance,
    point[1] + direction[1] * distance,
  ]
}

export function readLightLevel(level: number | undefined): number {
  if (level == null || Number.isNaN(level)) {
    return 0
  }

  return keepBetween(level, 0, 1)
}

function passLight({ corner, lamp, outward, reach }: PassedLight): FloorPoint {
  const lineLeft = corner[0] - lamp[0]
  const lineTop = corner[1] - lamp[1]
  const distanceOut = lineLeft * outward[0] + lineTop * outward[1]

  // A lamp close to the wall would throw its light sideways without an end.
  const calmDistance = Math.max(distanceOut, reach)
  const sidewaysLeft = lineLeft - outward[0] * distanceOut
  const sidewaysTop = lineTop - outward[1] * distanceOut
  const widening = reach / calmDistance

  return [
    corner[0] + outward[0] * reach + sidewaysLeft * widening,
    corner[1] + outward[1] * reach + sidewaysTop * widening,
  ]
}

function placeLamp(area: Area, lampPlace: LampPlace): FloorPoint {
  if (lampPlace == 'beside-name') {
    return [area.left + area.width * 0.16, area.top + area.height / 2]
  }

  return [area.left + area.width / 2, area.top + area.height * 0.3]
}

function pickLampPlace(area: Area): LampPlace {
  if (area.width > area.height * 2) {
    return 'beside-name'
  }

  return 'above-name'
}

function measureBounds(points: readonly FloorPoint[]): Area {
  const lefts = points.map(readLeft)
  const tops = points.map(readTop)
  const left = Math.min(...lefts)
  const top = Math.min(...tops)

  return {
    left,
    top,
    width: Math.max(...lefts) - left,
    height: Math.max(...tops) - top,
  }
}

function readLeft(point: FloorPoint): number {
  return point[0]
}

function readTop(point: FloorPoint): number {
  return point[1]
}

function listGridLines(numbers: readonly number[]): number[] {
  const uniqueNumbers = new Set(numbers)

  return [...uniqueNumbers].sort(function compare(first, second) {
    return first - second
  })
}

// The corners cut the room into a grid. Its cells are the smallest areas.
function listSmallestAreas(points: readonly FloorPoint[]): Area[] {
  const lefts = listGridLines(points.map(readLeft))
  const tops = listGridLines(points.map(readTop))
  const areas: Area[] = []

  for (const [column, left] of lefts.slice(0, -1).entries()) {
    for (const [row, top] of tops.slice(0, -1).entries()) {
      const right = lefts[column + 1] ?? left
      const bottom = tops[row + 1] ?? top
      const area = { left, top, width: right - left, height: bottom - top }

      if (isPointInside(points, readCenter(area))) {
        areas.push(area)
      }
    }
  }

  return areas
}

// Every rectangle between grid lines that holds only cells of the room.
function listInsideAreas(points: readonly FloorPoint[]): Area[] {
  const cells = listSmallestAreas(points)
  const areas: Area[] = []

  for (const first of cells) {
    for (const last of cells) {
      const area = {
        left: first.left,
        top: first.top,
        width: last.left + last.width - first.left,
        height: last.top + last.height - first.top,
      }

      if (isFilledByCells(area, cells)) {
        areas.push(area)
      }
    }
  }

  return areas
}

function isFilledByCells(area: Area, cells: readonly Area[]): boolean {
  if (area.width <= 0 || area.height <= 0) {
    return false
  }

  let filledSize = 0

  for (const cell of cells) {
    if (isAreaInside(cell, area)) {
      filledSize += cell.width * cell.height
    }
  }

  return filledSize > area.width * area.height * 0.999
}

function isAreaInside(area: Area, outerArea: Area): boolean {
  const [left, top] = readCenter(area)

  return (
    left > outerArea.left &&
    left < outerArea.left + outerArea.width &&
    top > outerArea.top &&
    top < outerArea.top + outerArea.height
  )
}

function readCenter(area: Area): FloorPoint {
  return [area.left + area.width / 2, area.top + area.height / 2]
}

function pickLargestArea(areas: readonly Area[]): Area {
  let largest: Area = { left: 0, top: 0, width: 0, height: 0 }

  for (const area of areas) {
    if (area.width * area.height > largest.width * largest.height) {
      largest = area
    }
  }

  return largest
}
