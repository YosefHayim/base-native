import { keepBetween } from '../../device/keep-between'
import { type GlideChange, mixNumbers } from '../../hooks/use-glide'

export interface TreemapPart {
  name: string
  // A part with parts of its own may leave it out. Then it is their sum.
  amount?: number
  parts?: readonly TreemapPart[]
  // Instead of the accent of the design. The parts inside take it over.
  color?: string | undefined
}

export interface AreaBox {
  left: number
  top: number
  width: number
  height: number
}

export interface PlacedPart {
  part: TreemapPart
  amount: number
  // Of the level it stands in, from 0 to 1.
  share: number
  box: AreaBox
}

// What the picture shows: the box of the open part on the map of everything,
// and how many levels deep that is.
export interface TreemapView extends AreaBox {
  depth: number
}

interface SizedPart {
  part: TreemapPart
  amount: number
}

interface RowRoom extends AreaBox {
  // Its parts lie below each other instead of beside each other.
  runsDown: boolean
}

interface NameRequest {
  name: string
  amount: string
  box: AreaBox
}

interface TilesRequest {
  parts: readonly TreemapPart[]
  room: AreaBox
  view: TreemapView
  // For the parts without a color of their own.
  accent: string
}

interface DrawnLevel {
  parts: readonly TreemapPart[]
  box: AreaBox
  depth: number
  color: string
  path: readonly string[]
}

export interface DrawnTile {
  name: string
  path: readonly string[]
  box: AreaBox
  color: string
  // How much of its color it has, from 0 to 1.
  strength: number
  // 1 is the open level, 2 the small picture in its parts.
  depthBelowView: number
}

export type NameFit = 'none' | 'name' | 'nameAndAmount'

export const PHONE_MAP_WIDTH = 320
const WIDEST_PHONE_MAP = 440

const TILE_GAP = 3
const INNER_GAP = 0
const TILE_CORNER = 7

const NAME_SIZE = 13
const LETTER_WIDTH = 0.56
export const NAME_PADDING = 8
const NAME_LINE = 18

export function readPartAmount({ amount, parts = [] }: TreemapPart): number {
  if (amount != null && Number.isFinite(amount) == false) {
    return 0
  }

  if (amount != null) {
    return Math.max(0, amount)
  }

  let sum = 0

  for (const part of parts) {
    sum += readPartAmount(part)
  }

  return sum
}

export function hasPartsInside({ parts = [] }: TreemapPart): boolean {
  return parts.length > 0
}

// The parts of the open level, from the names on the way to it. A name that is
// gone ends the way at the level before.
export function findOpenParts(
  parts: readonly TreemapPart[],
  path: readonly string[],
): TreemapPart[] {
  const openParts: TreemapPart[] = []
  let level = parts

  for (const name of path) {
    const nextPart = level.find(function hasName(part) {
      return part.name == name
    })

    if (nextPart == null || hasPartsInside(nextPart) == false) {
      return openParts
    }

    openParts.push(nextPart)
    level = nextPart.parts ?? []
  }

  return openParts
}

// Large areas first, each row as close to squares as it can be, because the eye
// compares squares much better than strips.
export function placeParts(
  parts: readonly TreemapPart[],
  room: AreaBox,
): PlacedPart[] {
  const sizedParts = parts
    .map(function addAmount(part) {
      return { part, amount: readPartAmount(part) }
    })
    .filter(function isVisible({ amount }) {
      return amount > 0
    })
    .sort(function compareAmounts(first, second) {
      return second.amount - first.amount
    })

  const total = sumAmounts(sizedParts)
  const placedParts: PlacedPart[] = []
  const plannedWidth = readPlannedWidth(room.width)
  let waitingParts = sizedParts
  let freeRoom = { ...room, width: plannedWidth }

  while (waitingParts.length > 0) {
    const row = pickRow(waitingParts, freeRoom)
    const rowShare = sumAmounts(row) / sumAmounts(waitingParts)
    const { rowRoom, roomLeft } = cutRoomForRow(freeRoom, rowShare)

    placedParts.push(...fillRow(row, rowRoom, total))
    waitingParts = waitingParts.slice(row.length)
    freeRoom = roomLeft
  }

  const stretch = room.width / plannedWidth

  return placedParts.map(function stretchToRoom(placedPart) {
    const { left, width } = placedPart.box
    const box = {
      ...placedPart.box,
      left: room.left + (left - room.left) * stretch,
      width: width * stretch,
    }

    return { ...placedPart, box }
  })
}

// Every phone gets the same plan, only a little narrower or wider. A page that
// was built ahead of time can then draw the map before it knows its width.
function readPlannedWidth(roomWidth: number): number {
  if (roomWidth > WIDEST_PHONE_MAP) {
    return roomWidth
  }

  return PHONE_MAP_WIDTH
}

// A row lies along the short side of the room that is still free.
function cutRoomForRow(freeRoom: AreaBox, rowShare: number) {
  if (freeRoom.width >= freeRoom.height) {
    const rowWidth = freeRoom.width * rowShare

    return {
      rowRoom: { ...freeRoom, width: rowWidth, runsDown: true },
      roomLeft: {
        ...freeRoom,
        left: freeRoom.left + rowWidth,
        width: freeRoom.width - rowWidth,
      },
    }
  }

  const rowHeight = freeRoom.height * rowShare

  return {
    rowRoom: { ...freeRoom, height: rowHeight, runsDown: false },
    roomLeft: {
      ...freeRoom,
      top: freeRoom.top + rowHeight,
      height: freeRoom.height - rowHeight,
    },
  }
}

function sumAmounts(parts: readonly SizedPart[]): number {
  let sum = 0

  for (const { amount } of parts) {
    sum += amount
  }

  return sum
}

// A row takes the next part as long as that brings it closer to squares.
function pickRow(parts: readonly SizedPart[], room: AreaBox): SizedPart[] {
  const areaPerAmount = (room.width * room.height) / sumAmounts(parts)
  const shortSide = Math.min(room.width, room.height)
  let row: SizedPart[] = []
  let worstShape = Number.POSITIVE_INFINITY

  for (const part of parts) {
    const longerRow = [...row, part]
    const longerShape = readWorstShape(longerRow, areaPerAmount, shortSide)

    if (longerShape > worstShape) {
      return row
    }

    row = longerRow
    worstShape = longerShape
  }

  return row
}

// How far the longest strip of a row is from a square, which is 1.
function readWorstShape(
  row: readonly SizedPart[],
  areaPerAmount: number,
  shortSide: number,
): number {
  const rowDepth = (sumAmounts(row) * areaPerAmount) / shortSide
  let worstShape = 1

  for (const { amount } of row) {
    const length = (amount * areaPerAmount) / rowDepth

    worstShape = Math.max(worstShape, length / rowDepth, rowDepth / length)
  }

  return worstShape
}

function fillRow(
  row: readonly SizedPart[],
  { runsDown, ...room }: RowRoom,
  total: number,
): PlacedPart[] {
  const rowAmount = sumAmounts(row)
  let passedShare = 0

  return row.map(function placePart({ part, amount }) {
    const lengthShare = amount / rowAmount
    const start = passedShare
    let box = {
      ...room,
      left: room.left + room.width * start,
      width: room.width * lengthShare,
    }

    if (runsDown) {
      box = {
        ...room,
        top: room.top + room.height * start,
        height: room.height * lengthShare,
      }
    }

    passedShare += lengthShare

    return { part, amount, share: amount / total, box }
  })
}

// A box on the whole map, seen through the open part.
export function seeThroughView(
  box: AreaBox,
  view: AreaBox,
  room: AreaBox,
): AreaBox {
  const acrossScale = room.width / view.width
  const downScale = room.height / view.height

  return {
    left: (box.left - view.left) * acrossScale,
    top: (box.top - view.top) * downScale,
    width: box.width * acrossScale,
    height: box.height * downScale,
  }
}

// Every level has the shape of the whole map, so a part already shows a small
// picture of what is inside, and opening it only brings that picture closer.
export function placeInside(inner: AreaBox, outer: AreaBox, room: AreaBox) {
  return {
    left: outer.left + (inner.left / room.width) * outer.width,
    top: outer.top + (inner.top / room.height) * outer.height,
    width: (inner.width / room.width) * outer.width,
    height: (inner.height / room.height) * outer.height,
  }
}

export function mixViews({
  from,
  to,
  share,
}: GlideChange<TreemapView>): TreemapView {
  function mixSide(side: keyof TreemapView) {
    return mixNumbers({ from: from[side], to: to[side], share })
  }

  return {
    left: mixSide('left'),
    top: mixSide('top'),
    width: mixSide('width'),
    height: mixSide('height'),
    depth: mixSide('depth'),
  }
}

// The place of the open part on the map of everything.
export function describeOpenView(
  parts: readonly TreemapPart[],
  openParts: readonly TreemapPart[],
  room: AreaBox,
): TreemapView {
  let view = room
  let level = parts

  for (const openPart of openParts) {
    const placedPart = placeParts(level, room).find(function isOpen({ part }) {
      return part == openPart
    })

    if (placedPart != null) {
      view = placeInside(placedPart.box, view, room)
    }

    level = openPart.parts ?? []
  }

  return { ...view, depth: openParts.length }
}

// Everything the picture shows at one moment: the parts of the open level, and
// in each of them, quietly, the parts of the next one.
export function listDrawnTiles({
  parts,
  room,
  view,
  accent,
}: TilesRequest): DrawnTile[] {
  const tiles: DrawnTile[] = []

  function drawLevel(level: DrawnLevel) {
    const depthBelowView = level.depth - view.depth
    const gap = pickTileGap(depthBelowView)

    for (const { part, box } of placeParts(level.parts, room)) {
      const wholeTile = placeInside(box, level.box, room)
      const tile = {
        left: wholeTile.left + gap / 2,
        top: wholeTile.top + gap / 2,
        width: Math.max(0, wholeTile.width - gap),
        height: Math.max(0, wholeTile.height - gap),
      }
      const color = part.color ?? level.color
      const hasDeeperTiles = hasPartsInside(part) && depthBelowView < 2
      let strength = keepShare(2 - depthBelowView)

      // While it opens, what is inside takes over its place.
      if (hasDeeperTiles) {
        strength = Math.min(strength, keepShare(depthBelowView))
      }

      if (isInRoom(tile, room)) {
        tiles.push({
          name: part.name,
          path: [...level.path, part.name],
          box: tile,
          color,
          strength,
          depthBelowView,
        })

        if (hasDeeperTiles) {
          drawLevel({
            parts: part.parts ?? [],
            box: tile,
            depth: level.depth + 1,
            color,
            path: [...level.path, part.name],
          })
        }
      }
    }
  }

  drawLevel({
    parts,
    box: seeThroughView(room, view, room),
    depth: 1,
    color: accent,
    path: [],
  })

  return tiles
}

// The open level has clear gaps, the small picture in a part only fine lines.
function pickTileGap(depthBelowView: number): number {
  if (depthBelowView <= 1) {
    return TILE_GAP * keepShare(depthBelowView)
  }

  return mixNumbers({
    from: TILE_GAP,
    to: INNER_GAP,
    share: keepShare(depthBelowView - 1),
  })
}

function keepShare(share: number): number {
  return keepBetween(share, 0, 1)
}

function isInRoom(box: AreaBox, room: AreaBox): boolean {
  return (
    box.left < room.width &&
    box.top < room.height &&
    box.left + box.width > 0 &&
    box.top + box.height > 0
  )
}

export function writeTilePath({ left, top, width, height }: AreaBox): string {
  const corner = Math.min(TILE_CORNER, width / 4, height / 4)
  const right = left + width
  const bottom = top + height

  return [
    `M ${left + corner} ${top}`,
    `H ${right - corner} Q ${right} ${top} ${right} ${top + corner}`,
    `V ${bottom - corner} Q ${right} ${bottom} ${right - corner} ${bottom}`,
    `H ${left + corner} Q ${left} ${bottom} ${left} ${bottom - corner}`,
    `V ${top + corner} Q ${left} ${top} ${left + corner} ${top} Z`,
  ].join(' ')
}

// A name is written only where all of it fits.
export function fitName({ name, amount, box }: NameRequest): NameFit {
  const roomAcross = box.width - NAME_PADDING * 2
  const roomDown = box.height - NAME_PADDING * 2

  if (readWrittenWidth(name) > roomAcross || roomDown < NAME_LINE) {
    return 'none'
  }

  if (readWrittenWidth(amount) > roomAcross || roomDown < NAME_LINE * 2) {
    return 'name'
  }

  return 'nameAndAmount'
}

function readWrittenWidth(words: string): number {
  return words.length * NAME_SIZE * LETTER_WIDTH
}
