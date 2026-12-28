import type { RowColumn } from './row-part'

export interface PartPlace {
  // Where the part stands in the row before anything moved.
  start: number
  width: number
}

interface RowPlace {
  shift: number
  rowLength: number
}

// Where the row stands before it moves.
export const FIRST_SHIFT = -150

// In a row that is 500 pixels high.
export const COLUMN_GAP = 64

// A part may leave the window on the start side by this much before it is
// brought to the other end, so nobody sees it go.
export const HIDDEN_LENGTH = 900

// A part wakes up this far outside the window. The faster row needs two seconds
// for it.
const WAKING_LENGTH = 70

// The page is built for a laptop before anybody opened it. What a wider window
// shows comes with the code, so the first download stays small.
export const BUILT_WINDOW_WIDTH = 1300
const BUILT_ZOOM = 0.88

// How often the whole row has passed since this part was first in its place.
export function countLaps(part: PartPlace, row: RowPlace): number {
  return Math.floor((part.start + row.shift + HIDDEN_LENGTH) / row.rowLength)
}

// How often the parts stand one after another, so that a wide window has no
// empty end.
export function countRounds(roundLength: number, windowWidth: number): number {
  return Math.ceil((windowWidth + HIDDEN_LENGTH) / roundLength)
}

export function findPartLeft(part: PartPlace, row: RowPlace): number {
  const laps = countLaps(part, row)

  return part.start + row.shift - laps * row.rowLength
}

// The shift that brings a part to the middle of the window, on the shortest way.
export function findMiddleShift(
  part: PartPlace,
  row: RowPlace,
  windowWidth: number,
): number {
  const partMiddle = findPartLeft(part, row) + part.width / 2

  return row.shift + windowWidth / 2 - partMiddle
}

// The columns that can be seen or are about to come into view. Only these hold
// live parts.
export function listNearColumns(
  places: readonly PartPlace[],
  row: RowPlace,
  windowWidth: number,
): number[] {
  const positions = [...places.keys()]

  return positions.filter(function isNear(position) {
    const place = places[position]

    if (place == null) {
      return false
    }

    const left = findPartLeft(place, row)
    const right = left + place.width

    return right > -WAKING_LENGTH && left < windowWidth + WAKING_LENGTH
  })
}

// The columns that a page shows when it opens.
export function listFirstColumns(
  columns: readonly RowColumn[],
  windowWidth: number,
): number[] {
  const places: PartPlace[] = []
  let rowLength = 0

  for (const column of columns) {
    const width = measureColumn(column) * BUILT_ZOOM

    places.push({ start: rowLength, width })
    rowLength += width + COLUMN_GAP * BUILT_ZOOM
  }

  return listNearColumns(places, { shift: FIRST_SHIFT, rowLength }, windowWidth)
}

function measureColumn(column: RowColumn): number {
  const widths = column.map(function readWidth({ width, scale = 1 }) {
    return width * scale
  })

  return Math.max(...widths)
}
