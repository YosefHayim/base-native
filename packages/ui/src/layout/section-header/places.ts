import { keepBetween } from '../../device/keep-between'

interface SearchRoom {
  rowWidth: number
  rowHeight: number
  fieldHeight: number
  // The magnifier, measured from the left of the row.
  lensLeft: number
  isRightToLeft: boolean
}

export interface SearchPlace {
  left: number
  right: number
  top: number
  // On a phone the field takes the whole row, and the title steps above it.
  coversTitle: boolean
}

interface LensRow {
  rowWidth: number
  lensWidth: number
  // The button at the end and the gap before it, or nothing.
  actionRoom: number
  isRightToLeft: boolean
}

export function findLensLeft({
  rowWidth,
  lensWidth,
  actionRoom,
  isRightToLeft,
}: LensRow): number {
  if (isRightToLeft) {
    return actionRoom
  }

  return rowWidth - actionRoom - lensWidth
}

const LEAST_ROOM_BESIDE_TITLE = 640
const FIELD_WIDTH_BESIDE_TITLE = 280

export function placeOpenSearch({
  rowWidth,
  rowHeight,
  fieldHeight,
  lensLeft,
  isRightToLeft,
}: SearchRoom): SearchPlace {
  if (rowWidth < LEAST_ROOM_BESIDE_TITLE) {
    return {
      left: 0,
      right: rowWidth,
      top: rowHeight - fieldHeight,
      coversTitle: true,
    }
  }

  const top = (rowHeight - fieldHeight) / 2

  if (isRightToLeft) {
    return {
      left: lensLeft,
      right: lensLeft + FIELD_WIDTH_BESIDE_TITLE,
      top,
      coversTitle: false,
    }
  }

  const lensRight = lensLeft + fieldHeight

  return {
    left: lensRight - FIELD_WIDTH_BESIDE_TITLE,
    right: lensRight,
    top,
    coversTitle: false,
  }
}

export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

// What stands in the field waits until the field is there.
export function fadeLate(share: number): number {
  return keepBetween((share - 0.75) * 4, 0, 1)
}

// Gone long before the movement ends, so words never cross each other.
export function fadeEarly(share: number): number {
  return keepBetween(1 - share * 2.5, 0, 1)
}
